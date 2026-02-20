# verify-all-objects.ps1
# Comprehensive test for all newly created database objects

$serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk3ODU4MywiZXhwIjoyMDc5NTU0NTgzfQ.th3H_3SiBj8bvWno8mJ0Vd5_-dhGtzOROwJBLw3THEA"
$baseUrl = "https://bzxzsidcifkhedydujqb.supabase.co/rest/v1"

$objects = @(
    @{ name="submission_metrics_by_priority"; type="view" },
    @{ name="submission_metrics_by_assignee"; type="view" },
    @{ name="form_type_distribution"; type="view" },
    @{ name="tag_distribution"; type="view" },
    @{ name="daily_submission_trends"; type="view" },
    @{ name="course_configurations"; type="table" },
    @{ name="content_pages"; type="table" },
    @{ name="testimonials_content"; type="table" },
    @{ name="success_stories_content"; type="table" },
    @{ name="blog_posts_content"; type="table" },
    @{ name="site_settings"; type="table" },
    @{ name="role_permissions"; type="table" },
    @{ name="response_templates"; type="table" },
    @{ name="voucher_usage"; type="table" }
)

Write-Host "=== VERIFYING DATABASE OBJECTS ===" -ForegroundColor Cyan
Write-Host ""

$successCount = 0
$failCount = 0

foreach ($obj in $objects) {
    $name = $obj.name
    try {
        # Check if table exists by selecting 1 row
        $url = "$baseUrl/$name?select=*&limit=1"
        $response = Invoke-WebRequest -Uri $url -Headers @{
            "apikey" = $serviceKey
            "Authorization" = "Bearer $serviceKey"
        } -Method Get -ErrorAction Stop
        
        Write-Host "✓ $name ($($obj.type)) - LIVE (200 OK)" -ForegroundColor Green
        $successCount++
    } catch {
        $status = if ($_.Exception.Response) { $_.Exception.Response.StatusCode.Value__ } else { "Unknown" }
        Write-Host "✗ $name ($($obj.type)) - FAILED ($status)" -ForegroundColor Red
        $failCount++
    }
}

Write-Host ""
Write-Host "=== VERIFICATION COMPLETE ===" -ForegroundColor Cyan
Write-Host "Total: $($objects.Count), Success: $successCount, Failed: $failCount"
if ($failCount -gt 0) {
    Write-Host "Please ensure all SQL scripts in task.md are applied!" -ForegroundColor Yellow
}
