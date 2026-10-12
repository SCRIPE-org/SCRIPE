[CmdletBinding()]
param(
    [string] $BaseUrl = 'http://127.0.0.1:5179',
    [string] $FixturePath = '',
    [switch] $PreflightOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if ([string]::IsNullOrWhiteSpace($FixturePath)) {
    $FixturePath = Join-Path (Join-Path $env:TEMP 'SCRIPE-PartyKernel') 'party-browser-admin-auth.dpapi.json'
}

$baseUri = [Uri]$BaseUrl
if ($baseUri.Scheme -ne 'http' -or $baseUri.Host -ne '127.0.0.1' -or $baseUri.Port -ne 5179) {
    throw 'Refusing to send credentials or create tenants outside http://127.0.0.1:5179.'
}

function Get-PropertyValue($Object, [string] $Name) {
    if ($null -eq $Object) { return $null }
    $property = $Object.PSObject.Properties | Where-Object { $_.Name -ieq $Name } | Select-Object -First 1
    if ($property) { return $property.Value }
    return $null
}

function Get-ResponseItems($Response) {
    $items = Get-PropertyValue $Response 'items'
    if ($null -eq $items) {
        $data = Get-PropertyValue $Response 'data'
        $items = Get-PropertyValue $data 'items'
    }
    if ($null -ne $items) { return @($items) }
    if ($Response -is [System.Array]) { return @($Response) }
    throw 'The local API returned an unexpected list shape; response content was suppressed.'
}

function Invoke-LocalApi {
    param(
        [Parameter(Mandatory = $true)][ValidateSet('GET', 'POST')][string] $Method,
        [Parameter(Mandatory = $true)][string] $Path,
        [string] $Token,
        $Body
    )

    $headers = @{
        'X-Request-Timestamp' = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
        'X-Request-Nonce' = [Guid]::NewGuid().ToString()
    }
    if (-not [string]::IsNullOrWhiteSpace($Token)) { $headers.Authorization = "Bearer $Token" }
    $uri = "$BaseUrl$Path"
    try {
        if ($Method -eq 'GET') {
            return Invoke-RestMethod -Method Get -Uri $uri -Headers $headers -TimeoutSec 30
        }
        $json = $Body | ConvertTo-Json -Depth 12 -Compress
        return Invoke-RestMethod -Method Post -Uri $uri -Headers $headers `
            -ContentType 'application/json' -Body $json -TimeoutSec 45
    }
    catch {
        $status = 0
        if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
        throw "Local API request failed: $Method $Path (HTTP $status). Response bodies and credentials were suppressed."
    }
}

function Convert-SecureStringToPlain([SecureString] $Value) {
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}

function Protect-LocalValue([string] $Value) {
    $secure = ConvertTo-SecureString -String $Value -AsPlainText -Force
    ConvertFrom-SecureString -SecureString $secure
}

function New-E2EPassword {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#$%+-_'
    $bytes = [byte[]]::new(28)
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) }
    finally { $rng.Dispose() }
    $characters = foreach ($byte in $bytes) { $alphabet[$byte % $alphabet.Length] }
    $password = -join $characters
    if ($password -notmatch '[A-Z]' -or $password -notmatch '[a-z]' -or
        $password -notmatch '\d' -or $password -notmatch '[!#$%+_-]') {
        return New-E2EPassword
    }
    return $password
}

function Get-CanonicalId($Response, [string] $PropertyName) {
    $value = Get-PropertyValue $Response $PropertyName
    if ($value) { return [string]$value }
    $data = Get-PropertyValue $Response 'data'
    $value = Get-PropertyValue $data $PropertyName
    if ($value) { return [string]$value }
    return ''
}

function Assert-Run2Target {
    $backend = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend'
    $dotenvPath = Join-Path $backend 'src\Host\API\.env.local'
    $psqlPath = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
    foreach ($requiredPath in @($dotenvPath, $psqlPath)) {
        if (-not (Test-Path -LiteralPath $requiredPath -PathType Leaf)) {
            throw 'RUN2 read-only preflight dependencies are missing; no tenant changes were attempted.'
        }
    }

    $connectionLine = Get-Content -LiteralPath $dotenvPath |
        Where-Object { $_ -match '^\s*Database__ConnectionString\s*=' } | Select-Object -First 1
    if (-not $connectionLine) { throw 'Local database settings are missing; no tenant changes were attempted.' }
    $connectionString = ($connectionLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
    $parts = @{}
    foreach ($part in ($connectionString -split ';')) {
        if ($part -match '^\s*([^=]+)\s*=\s*(.*)$') {
            $parts[$Matches[1].Trim().ToLowerInvariant()] = $Matches[2].Trim().Trim('"').Trim("'")
        }
    }
    $username = $parts['username']
    if (-not $username) { $username = $parts['user id'] }
    if (-not $username) { $username = $parts['user'] }
    $password = $parts['password']
    if (-not $password) { $password = $parts['pwd'] }
    if (-not $username -or -not $password) { throw 'Local database credentials are unavailable; no tenant changes were attempted.' }

    $previousPassword = [Environment]::GetEnvironmentVariable('PGPASSWORD', 'Process')
    $previousTimeout = [Environment]::GetEnvironmentVariable('PGCONNECT_TIMEOUT', 'Process')
    try {
        [Environment]::SetEnvironmentVariable('PGPASSWORD', $password, 'Process')
        [Environment]::SetEnvironmentVariable('PGCONNECT_TIMEOUT', '5', 'Process')
        $sql = "SELECT current_database() || '|' || (SELECT count(*) FROM pg_stat_activity WHERE datname='SCRIPE_PARTY_E2E_20261011_RUN2' AND application_name='') || '|' || (SELECT count(*) FROM pg_stat_activity WHERE datname='SCRIPE_SHARED');"
        $result = & $psqlPath -X -w -h 127.0.0.1 -p 5432 -U $username `
            -d SCRIPE_PARTY_E2E_20261011_RUN2 -Atc $sql 2>$null
        if ($LASTEXITCODE -ne 0) { throw 'RUN2 target check failed.' }
        $columns = ([string]$result).Trim() -split '\|'
        if ($columns.Count -ne 3 -or $columns[0] -ne 'SCRIPE_PARTY_E2E_20261011_RUN2' -or
            [int]$columns[1] -lt 1 -or [int]$columns[2] -ne 0) {
            throw 'The API is not demonstrably connected to RUN2 with zero SCRIPE_SHARED connections; no tenant changes were attempted.'
        }
        Write-Host 'Read-only runtime preflight: API has RUN2 PostgreSQL sessions; SCRIPE_SHARED has none.'
    }
    finally {
        [Environment]::SetEnvironmentVariable('PGPASSWORD', $previousPassword, 'Process')
        [Environment]::SetEnvironmentVariable('PGCONNECT_TIMEOUT', $previousTimeout, 'Process')
    }
}

function Find-AdminByEmail([string] $TenantId, [string] $Email, [string] $Token) {
    $query = [Uri]::EscapeDataString($Email)
    $response = Invoke-LocalApi -Method GET -Path "/api/v1/Admins/byTenantId/$([Uri]::EscapeDataString($TenantId))?page=1&pageSize=100&search=$query" -Token $Token
    $adminMatches = @(Get-ResponseItems $response | Where-Object { (Get-PropertyValue $_ 'email') -ieq $Email })
    if ($adminMatches.Count -gt 1) { throw 'More than one matching tenant admin was returned; refusing to change accounts.' }
    if ($adminMatches.Count -eq 1) { return $adminMatches[0] }
    return $null
}

function Get-OrCreateTenantAdmin($TenantProfile, [string] $EditionId, [string] $Token) {
    $codeSearch = [Uri]::EscapeDataString($TenantProfile.Code)
    $tenantsResponse = Invoke-LocalApi -Method GET -Path "/api/v1/Tenants?page=1&pageSize=100&search=$codeSearch" -Token $Token
    $tenantMatches = @(Get-ResponseItems $tenantsResponse | Where-Object { (Get-PropertyValue $_ 'code') -ieq $TenantProfile.Code })
    if ($tenantMatches.Count -gt 1) { throw "Tenant code $($TenantProfile.Code) is not unique; no data was changed." }

    if ($tenantMatches.Count -eq 1) {
        $tenant = $tenantMatches[0]
        $tenantId = [string](Get-PropertyValue $tenant 'id')
        $admin = Find-AdminByEmail $tenantId $TenantProfile.Email $Token
        if ($null -eq $admin) { throw "Existing tenant $($TenantProfile.Code) has no admin matching the requested email; no account was changed." }
        $adminId = [string](Get-PropertyValue $admin 'id')
        Write-Host "Found existing requested tenant: $($TenantProfile.Code)."
        return [pscustomobject]@{ TenantId = $tenantId; AdminId = $adminId }
    }

    $emailSearch = [Uri]::EscapeDataString($TenantProfile.Email)
    $adminsResponse = Invoke-LocalApi -Method GET -Path "/api/v1/Admins?page=1&pageSize=100&search=$emailSearch" -Token $Token
    $existingAdmins = @(Get-ResponseItems $adminsResponse | Where-Object { (Get-PropertyValue $_ 'email') -ieq $TenantProfile.Email })
    if ($existingAdmins.Count -gt 0) { throw "The requested email already belongs to an admin but not this test tenant; refusing to reassign it." }

    $request = @{
        Name = $TenantProfile.Name
        Code = $TenantProfile.Code
        ParentTenantId = $null
        Description = 'Local PartyKernel browser integration tenant'
        Address = $null
        AvailablePermissionIds = $null
        AdminEmail = $TenantProfile.Email
        AdminUsername = $TenantProfile.Username
        EditionId = $EditionId
        SubscriptionType = 'Monthly'
        Currency = 'USD'
        PromotionId = $null
        PromoCode = $null
        SkipPayment = $true
        CountryCode = 'EG'
        TimeZone = 'Africa/Cairo'
        OrganizationType = $null
        AdminFirstName = $TenantProfile.FirstName
        AdminLastName = $TenantProfile.LastName
        AdminPhoneNumber = $null
        AdminPhone = $null
        AdminCustomFieldValues = $null
    }
    $created = Invoke-LocalApi -Method POST -Path '/api/v1/Tenants' -Token $Token -Body $request
    $tenantId = [string](Get-PropertyValue $created 'tenantId')
    $adminId = [string](Get-PropertyValue $created 'adminId')
    $subscriptionId = [string](Get-PropertyValue $created 'subscriptionId')
    if ([string]::IsNullOrWhiteSpace($tenantId) -or [string]::IsNullOrWhiteSpace($adminId) -or
        [string]::IsNullOrWhiteSpace($subscriptionId)) {
        throw "Tenant provisioning returned incomplete identifiers for $($TenantProfile.Code); response content was suppressed."
    }
    Write-Host "Created tenant and assigned sports-ultra: $($TenantProfile.Code)."
    return [pscustomobject]@{ TenantId = $tenantId; AdminId = $adminId }
}

foreach ($healthPath in @('/health/live', '/health/startup', '/health/ready')) {
    try {
        $health = Invoke-WebRequest -Uri "$BaseUrl$healthPath" -TimeoutSec 10 -UseBasicParsing
        if ($health.StatusCode -ne 200) { throw 'non-200 status' }
    }
    catch { throw "The existing local API failed $healthPath; no tenant changes were attempted." }
}
Assert-Run2Target
if ($PreflightOnly) {
    Write-Output 'Read-only preflight passed; no tenant data was changed.'
    exit 0
}
if (Test-Path -LiteralPath $FixturePath) {
    throw 'The DPAPI fixture already exists at the selected path. Refusing to overwrite it.'
}

$profiles = @(
    [pscustomobject]@{ Alias = 'TenantA'; Name = 'Seif Moustafa E2E'; Code = 'SEIF516E2E'; Email = 'seif.moustafa516@gamil.com'; Username = 'seif.moustafa516'; FirstName = 'Seif'; LastName = 'Moustafa' },
    [pscustomobject]@{ Alias = 'TenantB'; Name = 'AppVanguard E2E'; Code = 'APPVANGUARDE2E'; Email = 'appvanguard@gmail.com'; Username = 'appvanguard'; FirstName = 'App'; LastName = 'Vanguard' }
)

$adminSecret = Read-Host 'Enter the local platform super-admin password' -AsSecureString
$adminPassword = Convert-SecureStringToPlain $adminSecret
$loginRequest = @{
    Identifier = 'superadmin'
    Password = $adminPassword
    TenantId = $null
    DeviceInfo = 'Local PartyKernel E2E tenant provisioning'
    IsPlatformAdmin = $true
}
$loginResponse = Invoke-LocalApi -Method POST -Path '/api/v1/auth/admin/login' -Body $loginRequest
$adminToken = [string](Get-PropertyValue $loginResponse 'accessToken')
if ([string]::IsNullOrWhiteSpace($adminToken)) {
    throw 'Platform admin login returned no access token; token content was suppressed.'
}
$adminPassword = $null
$loginRequest = $null
$adminSecret.Dispose()

# The highest tier is the contact-sales-only sports-enterprise edition and has no
# self-service subscription type. sports-ultra is the highest assignable edition.
$editionResponse = Invoke-LocalApi -Method GET -Path '/api/v1/Editions?page=1&pageSize=100&search=sports-ultra' -Token $adminToken
$editions = @(Get-ResponseItems $editionResponse | Where-Object { (Get-PropertyValue $_ 'name') -ieq 'sports-ultra' })
if ($editions.Count -ne 1) { throw 'The highest assignable edition sports-ultra could not be uniquely resolved.' }
$editionId = [string](Get-PropertyValue $editions[0] 'id')
if ([string]::IsNullOrWhiteSpace($editionId)) { throw 'The assignable edition did not include its encrypted ID.' }

$provisioned = @{}
$passwords = @{}
foreach ($tenantProfile in $profiles) {
    $tenantAdmin = Get-OrCreateTenantAdmin $tenantProfile $editionId $adminToken
    $newPassword = New-E2EPassword
    $setupRequest = @{
        NewPassword = $newPassword
        ConfirmPassword = $newPassword
        MustChangePassword = $false
    }
    $null = Invoke-LocalApi -Method POST `
        -Path "/api/v1/Admins/$([Uri]::EscapeDataString($tenantAdmin.AdminId))/manual-setup" `
        -Token $adminToken -Body $setupRequest
    $provisioned[$tenantProfile.Alias] = $tenantAdmin
    $passwords[$tenantProfile.Alias] = $newPassword
    Write-Output "Manually activated admin for $($tenantProfile.Code); generated password withheld."
}

$fixture = [ordered]@{
    Version = 1
    Protection = 'Windows DPAPI CurrentUser'
    TenantA = [ordered]@{
        Identifier = Protect-LocalValue $profiles[0].Email
        TenantId = Protect-LocalValue $provisioned.TenantA.TenantId
        Password = Protect-LocalValue $passwords.TenantA
    }
    TenantB = [ordered]@{
        Identifier = Protect-LocalValue $profiles[1].Email
        TenantId = Protect-LocalValue $provisioned.TenantB.TenantId
        Password = Protect-LocalValue $passwords.TenantB
    }
}
$fixtureDirectory = Split-Path -Parent $FixturePath
New-Item -ItemType Directory -Path $fixtureDirectory -Force | Out-Null
$temporaryPath = "$FixturePath.tmp"
$fixture | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $temporaryPath -Encoding utf8
$currentAccount = [Security.Principal.WindowsIdentity]::GetCurrent().Name
& icacls.exe $temporaryPath /inheritance:r /grant:r "${currentAccount}:(F)" | Out-Null
if ($LASTEXITCODE -ne 0) {
    Remove-Item -LiteralPath $temporaryPath -Force -ErrorAction SilentlyContinue
    throw 'Could not restrict the encrypted fixture file ACL.'
}
if (Test-Path -LiteralPath $FixturePath) {
    Remove-Item -LiteralPath $temporaryPath -Force -ErrorAction SilentlyContinue
    throw 'A fixture appeared during provisioning; refused to overwrite it.'
}
Move-Item -LiteralPath $temporaryPath -Destination $FixturePath

function Invoke-TenantLogin($Account) {
    $login = @{
        Identifier = $Account.Email
        TenantId = $Account.TenantId
        Password = $Account.Password
        DeviceInfo = 'Local PartyKernel browser E2E verification'
        IsPlatformAdmin = $false
    }
    $response = Invoke-LocalApi -Method POST -Path '/api/v1/auth/admin/login' -Body $login
    $token = [string](Get-PropertyValue $response 'accessToken')
    if ([string]::IsNullOrWhiteSpace($token)) { throw "Tenant login failed for $($Account.Alias); token content was suppressed." }
    return $token
}

$tenantA = @{
    Alias = 'Tenant A'
    Email = $profiles[0].Email
    TenantId = $provisioned.TenantA.TenantId
    Password = $passwords.TenantA
}
$tenantB = @{
    Alias = 'Tenant B'
    Email = $profiles[1].Email
    TenantId = $provisioned.TenantB.TenantId
    Password = $passwords.TenantB
}
$tokenA = Invoke-TenantLogin $tenantA
$tokenB = Invoke-TenantLogin $tenantB
Write-Output 'Real local Tenant A admin login: PASS (token withheld).'
Write-Output 'Real local Tenant B admin login: PASS (token withheld).'

$key = [Guid]::NewGuid().ToString()
$suffix = $key.Substring(0, 8)
$orgBody = @{ legalName = "Party Browser E2E $suffix LLC"; displayName = "Party Browser E2E $suffix" }
$headers = @{
    Authorization = "Bearer $tokenA"
    'Idempotency-Key' = $key
    'X-Request-Timestamp' = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
    'X-Request-Nonce' = [Guid]::NewGuid().ToString()
}
$orgJson = $orgBody | ConvertTo-Json -Compress
try {
    $first = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/v1/Parties/organizations" `
        -Headers $headers -ContentType 'application/json' -Body $orgJson -TimeoutSec 30
    Start-Sleep -Milliseconds 250
    $headers['X-Request-Timestamp'] = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
    $headers['X-Request-Nonce'] = [Guid]::NewGuid().ToString()
    $second = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/v1/Parties/organizations" `
        -Headers $headers -ContentType 'application/json' -Body $orgJson -TimeoutSec 30
}
catch {
    $status = 0
    if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
    throw "Organization create/replay failed (HTTP $status). Credentials, tokens, and response body were suppressed. Fixture retained for diagnosis."
}
$firstId = Get-CanonicalId $first 'id'
$secondId = Get-CanonicalId $second 'id'
if ([string]::IsNullOrWhiteSpace($firstId) -or $firstId -ne $secondId) {
    throw 'Organization replay did not return the same canonical encrypted Party ID. Fixture retained for diagnosis.'
}

$adminToken = $null
$tokenA = $null
$tokenB = $null
$passwords = $null
$tenantA = $null
$tenantB = $null
$orgBody = $null
$orgJson = $null
$headers = $null
Write-Output 'Organization idempotency replay on RUN2: PASS (same encrypted Party ID; tokens and ID withheld).'
Write-Output 'Fixture stored under Windows DPAPI CurrentUser at the ignored local runtime path.'
Write-Output 'Edition assigned: sports-ultra (highest self-service edition; sports-enterprise requires contact-sales pricing).'


