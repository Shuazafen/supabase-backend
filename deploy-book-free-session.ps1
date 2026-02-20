$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
$project_ref = "bzxzsidcifkhedydujqb"

Write-Host "Deploying book-free-session function..." -ForegroundColor Cyan
npx -y supabase functions deploy book-free-session --project-ref $project_ref --no-verify-jwt

Write-Host "`nDeployment complete!" -ForegroundColor Green
