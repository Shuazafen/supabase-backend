$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
Write-Host "Deploying upload-receipt function..." -ForegroundColor Cyan
npx -y supabase functions deploy upload-receipt --project-ref bzxzsidcifkhedydujqb
