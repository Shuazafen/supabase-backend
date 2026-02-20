$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
$project_ref = "bzxzsidcifkhedydujqb"

Write-Host "Deploying blog management functions..." -ForegroundColor Cyan

Write-Host "`nDeploying create-blog-post..." -ForegroundColor Gray
npx -y supabase functions deploy create-blog-post --project-ref $project_ref

Write-Host "`nDeploying update-blog..." -ForegroundColor Gray
npx -y supabase functions deploy update-blog --project-ref $project_ref

Write-Host "`nDeploying delete-blog..." -ForegroundColor Gray
npx -y supabase functions deploy delete-blog --project-ref $project_ref

Write-Host "`nDeploying get-blogs..." -ForegroundColor Gray
npx -y supabase functions deploy get-blogs --project-ref $project_ref

Write-Host "`nDeploying swagger-ui..." -ForegroundColor Gray
npx -y supabase functions deploy swagger-ui --project-ref $project_ref

Write-Host "`nDeployment complete!" -ForegroundColor Green
