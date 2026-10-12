[CmdletBinding()]
param(
    [string] $BackendPath = 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend',
    [string] $DatabaseName = 'SCRIPE_PARTY_E2E_20261011_RUN2',
    [int] $DatabasePort = 5432,
    [int] $ApiPort = 5179
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$apiProject = Join-Path $BackendPath 'src\Host\API'
$apiAssembly = Join-Path $apiProject 'bin\Release\net10.0\API.dll'
$dotenvPath = Join-Path $apiProject '.env.local'
$settingsPath = Join-Path $apiProject 'appsettings.json'
$dotnetPath = 'C:\Program Files\dotnet\dotnet.exe'

$connectionLine = Get-Content -LiteralPath $dotenvPath | Where-Object { $_ -match '^\s*Database__ConnectionString\s*=' } | Select-Object -First 1
$providerLine = Get-Content -LiteralPath $dotenvPath | Where-Object { $_ -match '^\s*Database__Provider\s*=' } | Select-Object -First 1
$baseConnection = ($connectionLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
$provider = if ($providerLine) { ($providerLine -split '=', 2)[1].Trim().Trim('"').Trim("'") } else { 'PostgreSql' }

$targetConnection = $baseConnection `
    -replace '(?i)\b(?:Host|Server)\s*=\s*[^;]*', 'Host=127.0.0.1' `
    -replace '(?i)\bPort\s*=\s*[^;]*', "Port=$DatabasePort" `
    -replace '(?i)\b(?:Database|Initial Catalog)\s*=\s*[^;]*', "Database=$DatabaseName"

$settings = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
$env:SCRIPE_Database__Provider = $provider
$env:SCRIPE_Database__ConnectionString = $targetConnection
$env:SCRIPE_SeedDatabase__Enabled = 'false'
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:DOTNET_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = "http://127.0.0.1:$ApiPort"

$modulesObject = $settings.Database.Modules
if ($modulesObject -is [System.Collections.IDictionary]) {
    foreach ($moduleName in $modulesObject.Keys) {
        [Environment]::SetEnvironmentVariable("SCRIPE_Database__Modules__${moduleName}__Provider", $provider, 'Process')
        [Environment]::SetEnvironmentVariable("SCRIPE_Database__Modules__${moduleName}__ConnectionString", $targetConnection, 'Process')
    }
}
elseif ($modulesObject) {
    foreach ($prop in $modulesObject.PSObject.Properties) {
        $moduleName = $prop.Name
        [Environment]::SetEnvironmentVariable("SCRIPE_Database__Modules__${moduleName}__Provider", $provider, 'Process')
        [Environment]::SetEnvironmentVariable("SCRIPE_Database__Modules__${moduleName}__ConnectionString", $targetConnection, 'Process')
    }
}

Set-Location $apiProject
Write-Output "Starting backend daemon for $DatabaseName on port $ApiPort..."
& $dotnetPath $apiAssembly
