# Test submission_metrics_by_priority endpoint
# This script tests the REST API endpoint for the view

$projectRef = "bzxzsidcifkhedydujqb"
$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzE0MTU4NTQsImV4cCI6MjA0Njk5MTg1NH0.YA0yE_Md37hxJQaFLR7wrVpSJElU3uMW_H40zJHE0gE"

Write-Host "Testing submission_metrics_by_priority endpoint..." -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-WebRequest `
        -Uri "https://$projectRef.supabase.co/rest/v1/submission_metrics_by_priority?select=*" `
        -Headers @{
            "apikey" = $anonKey
            "Authorization" = "Bearer $anonKey"
        } `
        -Method GET

    Write-Host "✓ Success! Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host ""
    Write-Host "Response Data:" -ForegroundColor Yellow
    $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5 | Write-Host
    
} catch {
    Write-Host "✗ Error!" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.Value__)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Error Details:" -ForegroundColor Yellow
    $errorResponse = $_.ErrorDetails.Message
    if ($errorResponse) {
        $errorResponse | ConvertFrom-Json | ConvertTo-Json -Depth 5 | Write-Host
    } else {
        Write-Host $_.Exception.Message
    }
}

Write-Host ""
Write-Host "Test complete!" -ForegroundColor Cyan
