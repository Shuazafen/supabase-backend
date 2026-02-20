# Test all analytics views to verify they exist
$serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk3ODU4MywiZXhwIjoyMDc5NTU0NTgzfQ.th3H_3SiBj8bvWno8mJ0Vd5_-dhGtzOROwJBLw3THEA"
$baseUrl = "https://bzxzsidcifkhedydujqb.supabase.co/rest/v1"

$views = @(
    "submission_metrics_by_priority",
    "submission_metrics_by_assignee",
    "form_type_distribution",
    "tag_distribution",
    "daily_submission_trends"
)

Write-Host "=== Testing All Analytics Views ===" -ForegroundColor Cyan
Write-Host ""

foreach ($view in $views) {
    try {
        $result = Invoke-RestMethod -Uri "$baseUrl/$view`?select=*&limit=1" -Headers @{
            "apikey" = $serviceKey
            "Authorization" = "Bearer $serviceKey"
        }
        Write-Host "✓ $view - SUCCESS" -ForegroundColor Green
    } catch {
        $status = $_.Exception.Response.StatusCode.Value__
        Write-Host "✗ $view - FAILED ($status)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Cyan
