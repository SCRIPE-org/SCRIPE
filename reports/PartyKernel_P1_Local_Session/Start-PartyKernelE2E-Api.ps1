[CmdletBinding()]
param(
    [string] $BackendPath = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend',
    [string] $DatabaseName = 'SCRIPE_PARTY_E2E_20261011_RUN2',
    [int] $DatabasePort = 5432,
    [int] $ApiPort = 5179,
    [switch] $KeepRunning
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($DatabaseName -ne 'SCRIPE_PARTY_E2E_20261011_RUN2') {
    throw 'This local test launcher is pinned to RUN2 and will not target another database.'
}
if ($ApiPort -ne 5179 -or $DatabasePort -ne 5432) {
    throw 'This handoff is verified only for loopback API port 5179 and DB port 5432.'
}

$apiProject = Join-Path $BackendPath 'src\Host\API'
$apiAssembly = Join-Path $apiProject 'bin\Release\net10.0\API.dll'
$dotenvPath = Join-Path $apiProject '.env.local'
$settingsPath = Join-Path $apiProject 'appsettings.json'
$runtimePath = Join-Path $BackendPath '.tmp-party-runtime'
$psqlPath = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$dotnetPath = 'C:\Program Files\dotnet\dotnet.exe'

foreach ($path in @($apiAssembly, $dotenvPath, $settingsPath, $psqlPath, $dotnetPath)) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Required local file is missing: $path" }
}

$apiPortCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port $ApiPort -WarningAction SilentlyContinue
if ($apiPortCheck.TcpTestSucceeded) { throw 'Port 5179 is already in use; inspect the existing API before starting another.' }

$connectionLine = Get-Content -LiteralPath $dotenvPath | Where-Object { $_ -match '^\s*Database__ConnectionString\s*=' } | Select-Object -First 1
$providerLine = Get-Content -LiteralPath $dotenvPath | Where-Object { $_ -match '^\s*Database__Provider\s*=' } | Select-Object -First 1
if (-not $connectionLine) { throw 'Database__ConnectionString is missing from the local API dotenv file.' }
$baseConnection = ($connectionLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
$provider = if ($providerLine) { ($providerLine -split '=', 2)[1].Trim().Trim('"').Trim("'") } else { '' }
if ($provider -notmatch '^(?i)PostgreSql$') { throw 'The local API dotenv provider is not PostgreSQL.' }

$targetConnection = $baseConnection `
    -replace '(?i)\b(?:Host|Server)\s*=\s*[^;]*', 'Host=127.0.0.1' `
    -replace '(?i)\bPort\s*=\s*[^;]*', "Port=$DatabasePort" `
    -replace '(?i)\b(?:Database|Initial Catalog)\s*=\s*[^;]*', "Database=$DatabaseName"

function Get-ConnectionTarget([string] $ConnectionString) {
    $values = @{ Host = ''; Port = ''; Database = '' }
    foreach ($part in ($ConnectionString -split ';')) {
        if ($part -match '^\s*([^=]+)\s*=\s*(.*)$') {
            $key = $Matches[1].Trim()
            $value = $Matches[2].Trim().Trim('"').Trim("'")
            if ($key -match '(?i)^(Host|Server)$') { $values.Host = $value }
            elseif ($key -match '(?i)^Port$') { $values.Port = $value }
            elseif ($key -match '(?i)^(Database|Initial Catalog)$') { $values.Database = $value }
        }
    }
    [pscustomobject]$values
}

$target = Get-ConnectionTarget $targetConnection
if ($target.Host -ne '127.0.0.1' -or $target.Port -ne "$DatabasePort" -or $target.Database -ne $DatabaseName) {
    throw 'Connection rewrite did not resolve exactly to loopback RUN2; API startup refused.'
}

# Verify the server/database pair read-only using credentials held only in this process.
if ($targetConnection -notmatch '(?i)(?:Username|User ID|User)\s*=\s*([^;]+)') { throw 'Database username is missing.' }
$dbUser = $Matches[1].Trim().Trim('"').Trim("'")
if ($targetConnection -notmatch '(?i)(?:Password|Pwd)\s*=\s*([^;]+)') { throw 'Database password is missing.' }
$dbPassword = $Matches[1].Trim().Trim('"').Trim("'")
$previousPassword = [Environment]::GetEnvironmentVariable('PGPASSWORD', 'Process')
$previousTimeout = [Environment]::GetEnvironmentVariable('PGCONNECT_TIMEOUT', 'Process')
try {
    [Environment]::SetEnvironmentVariable('PGPASSWORD', $dbPassword, 'Process')
    [Environment]::SetEnvironmentVariable('PGCONNECT_TIMEOUT', '5', 'Process')
    $actualDatabase = & $psqlPath -X -w -h $target.Host -p $target.Port -U $dbUser -d $DatabaseName -Atc 'SELECT current_database()' 2>$null
    if ($LASTEXITCODE -ne 0 -or $actualDatabase.Trim() -ne $DatabaseName) {
        throw 'Read-only PostgreSQL target verification failed; API startup refused.'
    }
}
finally {
    [Environment]::SetEnvironmentVariable('PGPASSWORD', $previousPassword, 'Process')
    [Environment]::SetEnvironmentVariable('PGCONNECT_TIMEOUT', $previousTimeout, 'Process')
}

$settings = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
$overrides = @{
    'SCRIPE_Database__Provider' = $provider
    'SCRIPE_Database__ConnectionString' = $targetConnection
    'SCRIPE_SeedDatabase__Enabled' = 'false'
}
$modulesObject = $settings.Database.Modules
if ($modulesObject -is [System.Collections.IDictionary]) {
    foreach ($moduleName in $modulesObject.Keys) {
        $overrides["SCRIPE_Database__Modules__${moduleName}__Provider"] = $provider
        $overrides["SCRIPE_Database__Modules__${moduleName}__ConnectionString"] = $targetConnection
    }
}
elseif ($modulesObject) {
    foreach ($prop in $modulesObject.PSObject.Properties) {
        $moduleName = $prop.Name
        $overrides["SCRIPE_Database__Modules__${moduleName}__Provider"] = $provider
        $overrides["SCRIPE_Database__Modules__${moduleName}__ConnectionString"] = $targetConnection
    }
}

$prior = @{}
foreach ($name in $overrides.Keys + @('ASPNETCORE_ENVIRONMENT', 'DOTNET_ENVIRONMENT', 'ASPNETCORE_URLS')) {
    if (-not $prior.ContainsKey($name)) { $prior[$name] = [Environment]::GetEnvironmentVariable($name, 'Process') }
}
try {
    foreach ($name in $overrides.Keys) { [Environment]::SetEnvironmentVariable($name, $overrides[$name], 'Process') }
    [Environment]::SetEnvironmentVariable('ASPNETCORE_ENVIRONMENT', 'Development', 'Process')
    [Environment]::SetEnvironmentVariable('DOTNET_ENVIRONMENT', 'Development', 'Process')
    [Environment]::SetEnvironmentVariable('ASPNETCORE_URLS', "http://127.0.0.1:$ApiPort", 'Process')

    New-Item -ItemType Directory -Path $runtimePath -Force | Out-Null
    $process = Start-Process -FilePath $dotnetPath -ArgumentList @($apiAssembly) `
        -WorkingDirectory $apiProject -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $runtimePath 'api-run.stdout.log') `
        -RedirectStandardError (Join-Path $runtimePath 'api-run.stderr.log') -PassThru
}
finally {
    foreach ($name in $prior.Keys) { [Environment]::SetEnvironmentVariable($name, $prior[$name], 'Process') }
}

$ready = $false
for ($attempt = 0; $attempt -lt 30; $attempt++) {
    Start-Sleep -Seconds 1
    try {
        $live = Invoke-WebRequest -Uri "http://127.0.0.1:$ApiPort/health/live" -TimeoutSec 2 -UseBasicParsing
        if ($live.StatusCode -eq 200) { $ready = $true; break }
    }
    catch { }
}
if (-not $ready) { throw "API PID $($process.Id) did not pass loopback liveness; inspect local runtime logs without copying secrets." }

Write-Output "API running at http://127.0.0.1:$ApiPort (PID $($process.Id))."
Write-Output "Verified DB target: $($target.Host):$($target.Port)/$($target.Database); provider $provider."
Write-Output 'Startup data seeding is disabled. No SCRIPE_SHARED connection is configured for this process.'
if ($KeepRunning) {
    Wait-Process -Id $process.Id
    throw 'The API process exited while the keep-alive launcher was active.'
}
