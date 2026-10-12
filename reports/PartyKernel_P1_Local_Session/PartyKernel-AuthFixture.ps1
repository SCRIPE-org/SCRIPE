[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Store', 'Verify', 'ReplayOrganization')]
    [string] $Mode,

    [string] $BaseUrl = 'http://127.0.0.1:5179',

    [string] $FixturePath = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\.tmp-party-runtime\party-e2e-auth.dpapi.json'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$baseUri = [Uri]$BaseUrl
if ($baseUri.Scheme -ne 'http' -or $baseUri.Host -ne '127.0.0.1' -or $baseUri.Port -ne 5179) {
    throw 'Refusing to send local test credentials anywhere except http://127.0.0.1:5179.'
}

function Protect-Value([SecureString] $Value) {
    if ($null -eq $Value -or $Value.Length -eq 0) { throw 'A required value was empty.' }
    ConvertFrom-SecureString -SecureString $Value
}

function Unprotect-Value([string] $CipherText) {
    if ([string]::IsNullOrWhiteSpace($CipherText)) { throw 'The local fixture is incomplete.' }
    ConvertTo-SecureString -String $CipherText
}

function Convert-SecureStringToPlain([SecureString] $Value) {
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

function Read-Account([string] $Label) {
    [pscustomobject]@{
        Identifier = Protect-Value (Read-Host "$Label login identifier" -AsSecureString)
        TenantId = Protect-Value (Read-Host "$Label encrypted tenant ID" -AsSecureString)
        Password = Protect-Value (Read-Host "$Label password" -AsSecureString)
    }
}

function Read-Fixture {
    if (-not (Test-Path -LiteralPath $FixturePath -PathType Leaf)) {
        throw 'The local DPAPI fixture is not present. Run this script with -Mode Store first.'
    }
    try { Get-Content -LiteralPath $FixturePath -Raw | ConvertFrom-Json }
    catch { throw 'The local DPAPI fixture could not be read.' }
}

function Get-PlainAccount($Account) {
    [pscustomobject]@{
        Identifier = Convert-SecureStringToPlain (Unprotect-Value $Account.Identifier)
        TenantId = Convert-SecureStringToPlain (Unprotect-Value $Account.TenantId)
        Password = Convert-SecureStringToPlain (Unprotect-Value $Account.Password)
    }
}

function Invoke-AdminLogin($Account) {
    $login = Get-PlainAccount $Account
    $body = @{
        Identifier = $login.Identifier
        Password = $login.Password
        TenantId = $login.TenantId
        DeviceInfo = 'PartyKernel local browser E2E'
        IsPlatformAdmin = $false
    } | ConvertTo-Json -Compress

    try {
        $response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/v1/auth/admin/login" `
            -ContentType 'application/json' -Body $body -TimeoutSec 20
    }
    catch {
        $statusCode = 0
        if ($_.Exception.Response) { $statusCode = [int]$_.Exception.Response.StatusCode }
        throw "Admin login failed (HTTP $statusCode). Credentials and response body were not written to output."
    }

    $token = $null
    $tokenProperty = $response.PSObject.Properties['accessToken']
    if ($tokenProperty) { $token = $tokenProperty.Value }
    $dataProperty = $response.PSObject.Properties['data']
    if (-not $token -and $dataProperty -and $dataProperty.Value) {
        $nestedToken = $dataProperty.Value.PSObject.Properties['accessToken']
        if ($nestedToken) { $token = $nestedToken.Value }
    }
    if ([string]::IsNullOrWhiteSpace([string]$token)) {
        throw 'Admin login returned no access token; token content was not written to output.'
    }
    [pscustomobject]@{ Token = [string]$token }
}

function Invoke-PartyMutation([string] $AccessToken, [string] $Key, [string] $LegalName, [string] $DisplayName) {
    $headers = @{
        Authorization = "Bearer $AccessToken"
        'Idempotency-Key' = $Key
        'X-Request-Timestamp' = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
        'X-Request-Nonce' = [Guid]::NewGuid().ToString()
    }
    $body = @{ legalName = $LegalName; displayName = $DisplayName } | ConvertTo-Json -Compress
    try {
        Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/v1/Parties/organizations" `
            -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 30
    }
    catch {
        $statusCode = 0
        if ($_.Exception.Response) { $statusCode = [int]$_.Exception.Response.StatusCode }
        throw "Organization create failed (HTTP $statusCode). Request body and credentials were not written to output."
    }
}

function Get-CanonicalPartyId($Response) {
    $idProperty = $Response.PSObject.Properties['id']
    if ($idProperty -and $idProperty.Value) { return [string]$idProperty.Value }
    $dataProperty = $Response.PSObject.Properties['data']
    if ($dataProperty -and $dataProperty.Value) {
        $nestedId = $dataProperty.Value.PSObject.Properties['id']
        if ($nestedId -and $nestedId.Value) { return [string]$nestedId.Value }
    }
    return ''
}

if ($Mode -eq 'Store') {
    $directory = Split-Path -Parent $FixturePath
    New-Item -ItemType Directory -Path $directory -Force | Out-Null
    $fixture = [ordered]@{
        Version = 1
        Protection = 'Windows DPAPI CurrentUser'
        TenantA = Read-Account 'Tenant A'
        TenantB = Read-Account 'Tenant B'
    }
    $temporaryPath = "$FixturePath.tmp"
    $fixture | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $temporaryPath -Encoding utf8
    Move-Item -LiteralPath $temporaryPath -Destination $FixturePath -Force
    $account = "$env:USERDOMAIN\$env:USERNAME"
    & icacls.exe $FixturePath /inheritance:r /grant:r "${account}:(F)" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not restrict the local fixture file ACL.' }
    Write-Output 'Stored the Tenant A/B fixture encrypted for this Windows user. No values were displayed.'
    exit 0
}

$fixture = Read-Fixture
foreach ($healthPath in @('/health/live', '/health/startup', '/health/ready')) {
    try {
        $health = Invoke-WebRequest -Uri "$BaseUrl$healthPath" -TimeoutSec 10 -UseBasicParsing
        if ($health.StatusCode -ne 200) { throw "Health check failed (HTTP $($health.StatusCode))." }
    }
    catch { throw "API health check failed for $healthPath. No credentials were sent." }
}

$loginA = Invoke-AdminLogin $fixture.TenantA
Write-Output 'Tenant A real admin login: PASS (HTTP 200; token withheld).'
$loginB = Invoke-AdminLogin $fixture.TenantB
Write-Output 'Tenant B real admin login: PASS (HTTP 200; token withheld).'

if ($Mode -eq 'ReplayOrganization') {
    $key = [Guid]::NewGuid().ToString()
    $suffix = $key.Substring(0, 8)
    $legal = "Party Browser E2E Replay $suffix LLC"
    $display = "Party Browser E2E Replay $suffix"
    $first = Invoke-PartyMutation $loginA.Token $key $legal $display
    Start-Sleep -Milliseconds 250
    $second = Invoke-PartyMutation $loginA.Token $key $legal $display
    $firstId = Get-CanonicalPartyId $first
    $secondId = Get-CanonicalPartyId $second
    if (-not $firstId -or $firstId -ne $secondId) { throw 'Organization retry did not return the same canonical Party ID.' }
    Write-Output 'RUN2 Organization idempotency replay: PASS (same encrypted Party ID; payload and tokens withheld).'
}
