# Verification Script for Create Blog Post Endpoint

$endpoint = "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1/create-blog-post"
$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    title = "Test Blog Post " + (Get-Date -Format "yyyyMMddHHmmss")
    slug = "test-blog-post-" + (Get-Date -Format "yyyyMMddHHmmss")
    content = "<h1>Test Content</h1><p>This is a test blog post.</p>"
    excerpt = "Short excerpt for the test post."
    category = "Test"
    is_published = $true
} | ConvertTo-Json

Write-Host "Testing create-blog-post endpoint..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body $body
    Write-Host "Success! Created blog post ID: $($response.id)" -ForegroundColor Green
    $response | Format-List
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}
