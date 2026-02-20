$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
Write-Host "Deploying create-course function..."
npx -y supabase@2.64.2 functions deploy create-course --project-ref bzxzsidcifkhedydujqb
