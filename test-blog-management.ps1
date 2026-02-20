# Verification Script for Blog Update and Delete Endpoints

$baseUrl = "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1"
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Starting Blog Management Test..." -ForegroundColor Cyan

# 0. Minimal Create (to test schema)
$minimalBody = @{
    title = "Minimal Post"
    slug = "minimal-" + (Get-Date -UFormat "%s")
    content = "test"
} | ConvertTo-Json

Write-Host "`n0. Attempting minimal create..." -ForegroundColor Gray
try {
    $minResp = Invoke-RestMethod -Uri "$baseUrl/create-blog-post" -Method Post -Headers $headers -Body $minimalBody
    Write-Host "Minimal create success! ID: $($minResp.id)" -ForegroundColor Green
} catch {
    Write-Host "Minimal create failed: $($_.Exception.Message)" -ForegroundColor Yellow
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Red }
}

# 1. Create a Blog Post
$uniqueId = (Get-Date -UFormat "%s")
$blogSlug = "ps-test-blog-$uniqueId"

$createBody = @{
    title = "PS Test Blog Post"
    slug = $blogSlug
    content = "This is a post created via PowerShell test script."
    category = "Testing"
    is_published = $true
} | ConvertTo-Json

Write-Host "`n1. Creating blog post: $blogSlug" -ForegroundColor Gray
try {
    $createResp = Invoke-RestMethod -Uri "$baseUrl/create-blog-post" -Method Post -Headers $headers -Body $createBody
    $blogId = $createResp.id
    Write-Host "Success! Blog ID: $blogId" -ForegroundColor Green
} catch {
    Write-Host "Create failed: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# 2. Update the Blog Post
Write-Host "`n2. Updating blog post: $blogId" -ForegroundColor Gray
$updateBody = @{
    id = $blogId
    title = "PS Test Blog Post (Updated)"
    content = "This content has been updated via PowerShell."
} | ConvertTo-Json

try {
    $updateResp = Invoke-RestMethod -Uri "$baseUrl/update-blog" -Method Put -Headers $headers -Body $updateBody
    Write-Host "Success! Blog updated." -ForegroundColor Green
} catch {
    Write-Host "Update failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Delete the Blog Post
Write-Host "`n3. Deleting blog post: $blogId" -ForegroundColor Gray
try {
    # Delete uses query parameter for id
    $deleteResp = Invoke-RestMethod -Uri "$baseUrl/delete-blog?id=$blogId" -Method Delete -Headers $headers
    Write-Host "Success! Blog deleted." -ForegroundColor Green
} catch {
    Write-Host "Delete failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nAll tests completed!" -ForegroundColor Yellow
