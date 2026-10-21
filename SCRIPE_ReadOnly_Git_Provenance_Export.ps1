# SCRIPE — Read-only Git provenance export. No commits, fetch, checkout, reset, or database access.
$ErrorActionPreference = 'Continue'
$env:GIT_OPTIONAL_LOCKS = '0'
$timestamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$rootOut = Join-Path $env:TEMP "SCRIPE_GIT_EVIDENCE_$timestamp"
New-Item -ItemType Directory -Path $rootOut -Force | Out-Null

$specs = @(
  @{ Name = 'Backend-active'; Candidates = @('D:\01_PROJECTS\SCRIPE\SCRIPE-Backend', 'D:\01_PROJECTS\SCRIPE-Backend'); Baseline = '' },
  @{ Name = 'Frontend-active'; Candidates = @('D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend', 'D:\01_PROJECTS\SCRIPE-Frontend'); Baseline = '' },
  @{ Name = 'Coach-active'; Candidates = @('D:\01_PROJECTS\SCRIPE\SCRIPE-Coach-App', 'D:\01_PROJECTS\SCRIPE-Coach-App'); Baseline = '' },
  @{ Name = 'Backend-isolated'; Candidates = @('C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-s1-2026-10-10\backend'); Baseline = 'd5fc2468b3393ff35d67cb2724342eb49dd89943' },
  @{ Name = 'Frontend-isolated'; Candidates = @('C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-s1-2026-10-10\frontend'); Baseline = '33007e14b9eea53ea0e358cac6fef056e37e3de5' },
  @{ Name = 'Coach-isolated'; Candidates = @('C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-coach-2026-10-11'); Baseline = '9736cc788864b4aa1cdb5a09150d5820ce74d07d' }
)

function Capture-Git($path, $label, $argsList) {
  $output = Join-Path $rootOut "$label.txt"
  "PATH: $path`r`nCOMMAND: git -C <path> $($argsList -join ' ')`r`n" | Out-File -LiteralPath $output -Encoding UTF8
  try {
    & git -C $path @argsList 2>&1 | Out-File -LiteralPath $output -Encoding UTF8 -Append
    "EXIT: $LASTEXITCODE" | Out-File -LiteralPath $output -Encoding UTF8 -Append
  } catch {
    "ERROR: $($_.Exception.Message)" | Out-File -LiteralPath $output -Encoding UTF8 -Append
  }
}

foreach ($spec in $specs) {
  $path = $spec.Candidates | Where-Object { Test-Path -LiteralPath $_ -PathType Container } | Select-Object -First 1
  if (-not $path) {
    "Not found. Tried: $($spec.Candidates -join '; ')" | Out-File (Join-Path $rootOut "$($spec.Name)_MISSING.txt") -Encoding UTF8
    continue
  }
  $n = $spec.Name
  Capture-Git $path "${n}_branch" @('branch','--show-current')
  Capture-Git $path "${n}_HEAD" @('rev-parse','HEAD')
  Capture-Git $path "${n}_root" @('rev-parse','--show-toplevel')
  Capture-Git $path "${n}_status" @('status','--porcelain=v1','--untracked-files=all')
  Capture-Git $path "${n}_working_changes" @('diff','--no-ext-diff','--name-status','HEAD')
  Capture-Git $path "${n}_staged_changes" @('diff','--no-ext-diff','--cached','--name-status')
  Capture-Git $path "${n}_latest_commits" @('log','-12','--format=%h %s')
  if ($spec.Baseline) {
    Capture-Git $path "${n}_base_to_HEAD" @('diff','--no-ext-diff','--name-status',$spec.Baseline,'HEAD')
    Capture-Git $path "${n}_base_to_working" @('diff','--no-ext-diff','--name-status',$spec.Baseline)
    Capture-Git $path "${n}_base_stats" @('diff','--no-ext-diff','--stat',$spec.Baseline)
  }
}

$zipPath = "$rootOut.zip"
Compress-Archive -Path (Join-Path $rootOut '*') -DestinationPath $zipPath -CompressionLevel Optimal
Write-Host "Read-only Git evidence ZIP: $zipPath"
Write-Host 'Only branch, SHA, filenames and change summaries were exported; no source contents, .env files or credentials.'
