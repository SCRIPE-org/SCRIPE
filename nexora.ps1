#!/usr/bin/env pwsh
<#
.SYNOPSIS
    NEXORA CLI — Code Generation Tool
.DESCRIPTION
    Wrapper script for the NEXORA CLI tool.
    Runs the Node.js CLI from tools/nexora-cli.
.EXAMPLE
    .\nexora new-module Products
    .\nexora new-feature Products Invoice --properties "Title:string:required:max(200)"
    .\nexora sync-api https://localhost:5001/swagger/v1/swagger.json --module Products
#>

$ErrorActionPreference = "Stop"
$cliDir = Join-Path $PSScriptRoot "tools" "nexora-cli"

# Check if node_modules exists
if (-not (Test-Path (Join-Path $cliDir "node_modules"))) {
    Write-Host "📦 Installing NEXORA CLI dependencies..." -ForegroundColor Cyan
    Push-Location $cliDir
    npm install --silent
    Pop-Location
}

# Check if dist exists (compiled TypeScript)
$distDir = Join-Path $cliDir "dist"
if (-not (Test-Path $distDir)) {
    # Use tsx for development (no build required)
    $entryPoint = Join-Path $cliDir "bin" "nexora.ts"
    npx --yes tsx $entryPoint @args
} else {
    # Use compiled version
    $entryPoint = Join-Path $distDir "bin" "nexora.js"
    node $entryPoint @args
}
