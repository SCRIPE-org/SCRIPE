[CmdletBinding()]
param(
    [string] $BaseUrl = 'http://127.0.0.1:5180',
    [string] $FixturePath = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\.tmp-party-runtime\party-e2e-auth.dpapi.json'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$baseUri = [Uri]$BaseUrl
if ($baseUri.Scheme -ne 'http' -or $baseUri.Host -ne '127.0.0.1' -or $baseUri.Port -ne 5180) {
    throw 'Refusing to send test credentials anywhere except local loopback port 5180.'
}
if (-not (Test-Path -LiteralPath $FixturePath -PathType Leaf)) {
    throw 'The local DPAPI test-account fixture is unavailable.'
}

function Convert-ProtectedValue([string] $CipherText) {
    $secure = ConvertTo-SecureString -String $CipherText
    $handle = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($handle) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($handle) }
}

function Get-AccessToken($Response) {
    $token = $Response.PSObject.Properties['accessToken']
    if (-not $token -or [string]::IsNullOrWhiteSpace([string]$token.Value)) {
        $data = $Response.PSObject.Properties['data']
        if ($data -and $data.Value) { $token = $data.Value.PSObject.Properties['accessToken'] }
    }
    if (-not $token -or [string]::IsNullOrWhiteSpace([string]$token.Value)) {
        throw 'The local login response contained no access token.'
    }
    return [string]$token.Value
}

function Invoke-Api([string] $Method, [string] $Path, [string] $AccessToken,
    [object] $Body = $null, [string] $IdempotencyKey = '') {
    $headers = @{
        Authorization = "Bearer $AccessToken"
        'X-Request-Timestamp' = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString()
        'X-Request-Nonce' = [Guid]::NewGuid().ToString()
    }
    if ($IdempotencyKey) { $headers['Idempotency-Key'] = $IdempotencyKey }
    $params = @{
        Method = $Method
        Uri = "$BaseUrl$Path"
        Headers = $headers
        TimeoutSec = 30
        ErrorAction = 'Stop'
    }
    if ($null -ne $Body) {
        $params.ContentType = 'application/json; charset=utf-8'
        $params.Body = $Body | ConvertTo-Json -Compress -Depth 8
    }
    try {
        $response = Invoke-WebRequest @params -UseBasicParsing
        $json = $null
        if (-not [string]::IsNullOrWhiteSpace($response.Content)) {
            $json = $response.Content | ConvertFrom-Json
        }
        return [pscustomobject]@{ Status = [int]$response.StatusCode; Body = $json }
    }
    catch {
        $status = 0
        if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
            $status = [int]$_.Exception.Response.StatusCode
        }
        return [pscustomobject]@{ Status = $status; Body = $null }
    }
}

function Get-ResponseId($Response) {
    if ($Response -and $Response.PSObject.Properties['id']) { return [string]$Response.id }
    if ($Response -and $Response.PSObject.Properties['data'] -and $Response.data) {
        if ($Response.data.PSObject.Properties['id']) { return [string]$Response.data.id }
    }
    return ''
}

function Assert-EncryptedId([string] $Value, [string] $Label) {
    $parsed = [Guid]::Empty
    if ([string]::IsNullOrWhiteSpace($Value) -or [Guid]::TryParse($Value, [ref]$parsed)) {
        throw "$Label was empty or exposed a raw GUID."
    }
}

function Assert-Status($Response, [int] $Expected, [string] $Label) {
    if ($Response.Status -ne $Expected) {
        throw "$Label returned HTTP $($Response.Status); expected HTTP $Expected. Response body withheld."
    }
}

function Get-PsqlScalar([string] $Phone, [string] $Email, [string] $RejectedEmail) {
    $dotenv = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\src\Host\API\.env.local'
    $dbLine = Get-Content -LiteralPath $dotenv | Where-Object { $_ -match '^\s*Database__ConnectionString\s*=' } | Select-Object -First 1
    $providerLine = Get-Content -LiteralPath $dotenv | Where-Object { $_ -match '^\s*Database__Provider\s*=' } | Select-Object -First 1
    if (-not $dbLine -or -not $providerLine -or ($providerLine -split '=', 2)[1].Trim() -ne 'PostgreSql') {
        throw 'Local PostgreSQL configuration is unavailable.'
    }
    $connection = ($dbLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
    $connection = $connection -replace '(?i)\b(?:Host|Server)\s*=\s*[^;]*', 'Host=127.0.0.1' `
        -replace '(?i)\bPort\s*=\s*[^;]*', 'Port=5432' `
        -replace '(?i)\b(?:Database|Initial Catalog)\s*=\s*[^;]*', 'Database=SCRIPE_PARTY_E2E_20261011_RUN2'
    $user = [regex]::Match($connection, '(?i)(?:Username|User ID|User)\s*=\s*([^;]+)')
    $password = [regex]::Match($connection, '(?i)(?:Password|Pwd)\s*=\s*([^;]+)')
    if (-not $user.Success -or -not $password.Success) { throw 'Local database credentials could not be resolved.' }

    $quote = { param([string] $s) "'" + $s.Replace("'", "''") + "'" }
    $phoneSql = & $quote $Phone
    $emailSql = & $quote $Email
    $rejectedSql = & $quote $RejectedEmail
    $sql = "SELECT current_database() || '|' || count(*)::text || '|' || count(DISTINCT party_id)::text || '|' || count(*) FILTER (WHERE value = $rejectedSql)::text FROM contact_points WHERE is_deleted = false AND value IN ($phoneSql, $emailSql, $rejectedSql);"

    $processInfo = [Diagnostics.ProcessStartInfo]::new()
    $processInfo.FileName = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
    $processInfo.UseShellExecute = $false
    $processInfo.RedirectStandardInput = $true
    $processInfo.RedirectStandardOutput = $true
    $processInfo.RedirectStandardError = $true
    $arguments = @('-X', '-w', '-h', '127.0.0.1', '-p', '5432', '-U', $user.Groups[1].Value.Trim('"').Trim("'"),
        '-d', 'SCRIPE_PARTY_E2E_20261011_RUN2', '-At')
    $processInfo.Arguments = ($arguments | ForEach-Object { '"' + $_.Replace('"', '\"') + '"' }) -join ' '
    $processInfo.EnvironmentVariables['PGPASSWORD'] = $password.Groups[1].Value.Trim('"').Trim("'")
    $processInfo.EnvironmentVariables['PGCONNECT_TIMEOUT'] = '5'
    $processInfo.EnvironmentVariables['PGAPPNAME'] = 'PartyKernel-ContactPoint-Acceptance'

    $process = [Diagnostics.Process]::new()
    $process.StartInfo = $processInfo
    if (-not $process.Start()) { throw 'The local PostgreSQL verifier did not start.' }
    $process.StandardInput.WriteLine($sql)
    $process.StandardInput.Close()
    $output = $process.StandardOutput.ReadToEnd().Trim()
    $null = $process.StandardError.ReadToEnd()
    $process.WaitForExit()
    if ($process.ExitCode -ne 0) { throw 'Read-only PostgreSQL row verification failed; database output withheld.' }
    return $output
}

$fixture = Get-Content -LiteralPath $FixturePath -Raw | ConvertFrom-Json
if ($fixture.Protection -ne 'Windows DPAPI CurrentUser' -or -not $fixture.TenantA -or -not $fixture.TenantB) {
    throw 'The local fixture has an unexpected protection format.'
}
$tenantA = Convert-ProtectedValue $fixture.TenantA.TenantId
$tenantB = Convert-ProtectedValue $fixture.TenantB.TenantId
if ($tenantA -eq $tenantB) { throw 'The two local test accounts are not in distinct tenants.' }

foreach ($healthPath in @('/health/live', '/health/ready')) {
    $health = Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl$healthPath" -TimeoutSec 10
    if ([int]$health.StatusCode -ne 200) { throw "Local API health check failed for $healthPath." }
}

function Invoke-LocalTenantLogin($Account) {
    $identifier = Convert-ProtectedValue $Account.Identifier
    $password = Convert-ProtectedValue $Account.Password
    $body = @{
        Identifier = $identifier
        Password = $password
        TenantId = Convert-ProtectedValue $Account.TenantId
        DeviceInfo = 'PartyKernel local ContactPoint PostgreSQL acceptance'
        IsPlatformAdmin = $false
    } | ConvertTo-Json -Compress
    # Keep access tokens in process memory only; never include login failures' response body.
    try {
        $response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/v1/auth/admin/login" `
            -ContentType 'application/json; charset=utf-8' -Body $body -TimeoutSec 20 -ErrorAction Stop
    }
    catch {
        throw 'A local tenant administrator login failed; request details withheld.'
    }
    return Get-AccessToken $response
}

$tokenA = Invoke-LocalTenantLogin $fixture.TenantA
$tokenB = Invoke-LocalTenantLogin $fixture.TenantB
Write-Output 'Local Tenant A and Tenant B login: PASS (credentials and tokens withheld).'

$oneTokenArabic = [string]::Concat([char]0x0627, [char]0x062E, [char]0x062A, [char]0x0628, [char]0x0627, [char]0x0631)
$personKey = 'PartyKernel-ContactPoint-PgRun2-Person-20261012C'
$personBody = @{ fullName = $oneTokenArabic }
$personFirst = Invoke-Api 'POST' '/api/v1/Parties/people' $tokenA $personBody $personKey
Assert-Status $personFirst 201 'Atomic Person create'
$partyId = Get-ResponseId $personFirst.Body
Assert-EncryptedId $partyId 'Party ID'
$personRetry = Invoke-Api 'POST' '/api/v1/Parties/people' $tokenA $personBody $personKey
Assert-Status $personRetry 201 'Atomic Person idempotent replay'
if ((Get-ResponseId $personRetry.Body) -ne $partyId) { throw 'Person replay returned a different Party ID.' }
if ($personFirst.Body.type -ne 'Person' -or $personFirst.Body.fullName -ne $oneTokenArabic) {
    throw 'Person create response did not round-trip the one-token Arabic name; response body withheld.'
}
Write-Output 'Atomic one-token Arabic Person create and same-key retry: PASS.'

$profile = Invoke-Api 'GET' "/api/v1/Parties/$partyId/profile" $tokenA
Assert-Status $profile 200 'Tenant A safe profile read'
if ($profile.Body.type -ne 'Person' -or $profile.Body.fullName -ne $oneTokenArabic) {
    throw 'Tenant A profile did not return the safe Person projection.'
}
Write-Output 'Tenant A safe Party profile read: PASS.'

$suffix = '20261012C'
$phone = '+12025550142'
$email = "contactpoint-run2-$suffix@example.invalid"
$rejectedEmail = "raw-guid-rejected-$suffix@example.invalid"
$specs = @(
    @{ Type = 'Phone'; Value = $phone; Key = "PartyKernel-ContactPoint-PgRun2-Phone-$suffix" },
    @{ Type = 'Email'; Value = $email; Key = "PartyKernel-ContactPoint-PgRun2-Email-$suffix" }
)
$contactIds = @()
foreach ($spec in $specs) {
    $body = @{ partyId = $partyId; type = $spec.Type; value = $spec.Value; isPrimary = $false }
    $first = Invoke-Api 'POST' '/api/v1/contact-points' $tokenA $body $spec.Key
    Assert-Status $first 201 "$($spec.Type) ContactPoint create"
    $contactId = Get-ResponseId $first.Body
    Assert-EncryptedId $contactId 'ContactPoint ID'
    $retry = Invoke-Api 'POST' '/api/v1/contact-points' $tokenA $body $spec.Key
    Assert-Status $retry 201 "$($spec.Type) ContactPoint idempotent replay"
    if ((Get-ResponseId $retry.Body) -ne $contactId) { throw "$($spec.Type) replay returned a different ContactPoint ID." }
    $detail = Invoke-Api 'GET' "/api/v1/contact-points/$contactId" $tokenA
    Assert-Status $detail 200 "$($spec.Type) ContactPoint detail read"
    if ($detail.Body.partyId -ne $partyId -or $detail.Body.value -ne $spec.Value -or
        $detail.Body.type -ne $spec.Type) { throw "$($spec.Type) ContactPoint detail did not round-trip the stored projection." }
    $contactIds += $contactId
    Write-Output "$($spec.Type) create, same-key retry, encrypted IDs and detail read: PASS."
}

$rawGuidBody = @{ partyId = '00000000-0000-0000-0000-000000000001'; type = 'Email'; value = $rejectedEmail; isPrimary = $false }
$rawGuid = Invoke-Api 'POST' '/api/v1/contact-points' $tokenA $rawGuidBody 'PartyKernel-ContactPoint-PgRun2-RawGuid-Rejection-20261012'
Assert-Status $rawGuid 404 'Raw GUID Party ID rejection'
Write-Output 'Raw internal Party GUID at ContactPoint HTTP boundary: rejected (HTTP 404).'

$crossTenantProfile = Invoke-Api 'GET' "/api/v1/Parties/$partyId/profile" $tokenB
if ($crossTenantProfile.Status -eq 404) {
    Write-Output 'Cross-tenant Party profile lookup: PASS (HTTP 404).'
} elseif ($crossTenantProfile.Status -eq 403) {
    Write-Output 'Cross-tenant Party profile lookup: denied (HTTP 403; authorization blocked the NotFound probe).'
} else {
    throw "Cross-tenant Party profile lookup returned HTTP $($crossTenantProfile.Status); response body withheld."
}
$crossTenantContact = Invoke-Api 'GET' "/api/v1/contact-points/$($contactIds[0])" $tokenB
if ($crossTenantContact.Status -eq 404) {
    Write-Output 'Cross-tenant ContactPoint lookup: PASS (HTTP 404).'
} elseif ($crossTenantContact.Status -eq 403) {
    Write-Output 'Cross-tenant ContactPoint lookup: denied (HTTP 403; authorization blocked the NotFound probe).'
} else {
    throw "Cross-tenant ContactPoint lookup returned HTTP $($crossTenantContact.Status); response body withheld."
}

$databaseProof = Get-PsqlScalar $phone $email $rejectedEmail
$expected = 'SCRIPE_PARTY_E2E_20261011_RUN2|2|1|0'
if ($databaseProof -ne $expected) { throw "Unexpected sanitized PostgreSQL aggregate: $databaseProof" }
Write-Output 'PostgreSQL RUN2 persistence: PASS (2 ContactPoints, 1 Party, 0 raw-GUID rejection rows).'
Write-Output 'All response bodies, encrypted identifiers, test contact values, credentials and tokens were withheld.'
