# Comprehensive test for submission_metrics_by_priority view
# This tests different scenarios that could cause 404 errors

$projectRef = "bzxzsidcifkhedydujqb"
$serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk3ODU4MywiZXhwIjoyMDc5NTU0NTgzfQ.th3H_3SiBj8bvWno8mJ0Vd5_-dhGtzOROwJBLw3THEA"
$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzE0MTU4NTQsImV4cCI6MjA0Njk5MTg1NH0.YA0yE_Md37hxJQaFLR7wrVpSJElU3uMW_H40zJHE0gE"

Write-Host "=== Testing submission_metrics_by_priority View ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: With Service Role Key
Write-Host "Test 1: Using Service Role Key" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest `
        -Uri "https://$projectRef.supabase.co/rest/v1/submission_metrics_by_priority?select=*" `
        -Headers @{
            "apikey" = $serviceKey
            "Authorization" = "Bearer $serviceKey"
        }
    
    Write-Host "  ✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "  ✓ Data: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Status: $($_.Exception.Response.StatusCode.Value__)" -ForegroundColor Red
    Write-Host "  ✗ Error: $($_.ErrorDetails.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: With Anon Key (might fail due to RLS)
Write-Host "Test 2: Using Anon Key" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest `
        -Uri "https://$projectRef.supabase.co/rest/v1/submission_metrics_by_priority?select=*" `
        -Headers @{
            "apikey" = $anonKey
            "Authorization" = "Bearer $anonKey"
        }
    
    Write-Host "  ✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "  ✓ Data: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Status: $($_.Exception.Response.StatusCode.Value__)" -ForegroundColor Red
    Write-Host "  ✗ Error: $($_.ErrorDetails.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 3: Check for typos in table name
Write-Host "Test 3: Common typo variations" -ForegroundColor Yellow
$variations = @(
    "submission_metrics_by_priority",
    "submission_metric_by_priority",
    "submissions_metrics_by_priority"
)

foreach ($name in $variations) {
    try {
        $response = Invoke-WebRequest `
            -Uri "https://$projectRef.supabase.co/rest/v1/$name?select=*&limit=1" `
            -Headers @{
                "apikey" = $serviceKey
                "Authorization" = "Bearer $serviceKey"
            }
        Write-Host "  ✓ '$name' exists (Status: $($response.StatusCode))" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode.Value__ -eq 404) {
            Write-Host "  ✗ '$name' not found (404)" -ForegroundColor DarkGray
        } else {
            Write-Host "  ? '$name' error: $($_.Exception.Response.StatusCode.Value__)" -ForegroundColor Yellow
        }
    }
}
Write-Host ""

# Test 4: List all available tables/views
Write-Host "Test 4: Listing all tables/views containing 'submission'" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod `
        -Uri "https://$projectRef.supabase.co/rest/v1/" `
        -Headers @{
            "apikey" = $serviceKey
            "Authorization" = "Bearer $serviceKey"
        }
    
    $tables = $response.PSObject.Properties.Name | Where-Object { $_ -like "*submission*" }
    if ($tables) {
        Write-Host "  Available tables/views with 'submission':" -ForegroundColor Green
        $tables | ForEach-Object { Write-Host "    - $_" -ForegroundColor White }
    } else {
        Write-Host "  No tables found with 'submission' in the name" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ✗ Could not list tables: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "=== Test Complete ===" -ForegroundColor Cyan
