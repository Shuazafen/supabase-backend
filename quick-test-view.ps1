# Quick test for submission_metrics_by_priority view
$serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk3ODU4MywiZXhwIjoyMDc5NTU0NTgzfQ.th3H_3SiBj8bvWno8mJ0Vd5_-dhGtzOROwJBLw3THEA"

Write-Host "Testing https://bzxzsidcifkhedydujqb.supabase.co/rest/v1/submission_metrics_by_priority" -ForegroundColor Cyan

try {
    $result = Invoke-RestMethod -Uri "https://bzxzsidcifkhedydujqb.supabase.co/rest/v1/submission_metrics_by_priority?select=*" -Headers @{"apikey"=$serviceKey;"Authorization"="Bearer $serviceKey"}
    Write-Host "SUCCESS - Status: 200" -ForegroundColor Green
    Write-Host "Data returned: $($result | ConvertTo-Json -Compress)" -ForegroundColor White
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    $errorMsg = $_.ErrorDetails.Message
    Write-Host "FAILED - Status: $statusCode" -ForegroundColor Red
    Write-Host "Error: $errorMsg" -ForegroundColor Yellow
}
