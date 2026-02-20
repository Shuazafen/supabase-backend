# Test the Career Insights Endpoint

Write-Host "Step 1: Running database migration..." -ForegroundColor Cyan

# Instructions for the user
Write-Host "Please ensure you have run the SQL in Create-career-insights-table.sql in your Supabase SQL Editor." -ForegroundColor Yellow
Write-Host "Go to: https://supabase.com/dashboard/project/bzxzsidcifkhedydujqb/sql/new" -ForegroundColor Yellow

Write-Host "`nStep 2: Testing the endpoint..." -ForegroundColor Cyan

# Test data
$testBody = @{
    firstName = "Test"
    email = "test@example.com"
    whatsappNo = "+44 7700 900000"
    interestedCourse = "aml-kyc"
} | ConvertTo-Json

Write-Host "`nTest Request Body:" -ForegroundColor Yellow
Write-Host $testBody

# Get the anon key
$anonKey = Read-Host "`nEnter your Supabase ANON_KEY"

Write-Host "`nSending request..." -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod -Uri "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1/career-insights" `
        -Method Post `
        -Headers @{
            "Content-Type" = "application/json"
            "Authorization" = "Bearer $anonKey"
        } `
        -Body $testBody

    Write-Host "`n✅ SUCCESS!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 10 | Write-Host
} catch {
    Write-Host "`n❌ ERROR!" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    Write-Host "Error Message: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.ErrorDetails.Message) {
        Write-Host "Details:" -ForegroundColor Yellow
        Write-Host $_.ErrorDetails.Message
    }
}

Write-Host "`n" -NoNewline
