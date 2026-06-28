$body = @{
    client = "antigravity"
    prompt = "Perform Victory Audit to verify the Project Orchestrator completion claims for SCRIPE Documentation Overhaul project."
    context = @{
        projectType = "dotnet-monolith + nextjs"
        branch = "main"
        scripts = @("scripe validate-locales", "scripe build frontend")
        hints = @("reviewer_victory_audit_gen3", "src/modules/docs", "validate-locales")
        rules = @("backend-architecture", "frontend-architecture", "api-conventions")
    }
} | ConvertTo-Json -Depth 5

$headers = @{
    "X-API-Key" = "dp_live_ZP2tAFYOiVNydU5q4WMlyeZWPQ2SI1ECF_9iJtab9AU"
    "Content-Type" = "application/json"
}

try {
    $response = Invoke-RestMethod -Uri "https://droprompt.com/api/coding/brief" -Method Post -Headers $headers -Body $body
    $response | ConvertTo-Json | Out-File -FilePath "d:\01_PROJECTS\SCRIPE\.agents\reviewer_victory_audit_gen3\droprompt_response.json" -Encoding utf8
} catch {
    Write-Error $_
}
