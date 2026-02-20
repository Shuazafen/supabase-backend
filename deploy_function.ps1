$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
Write-Host "Deploying academy-integration function..."
npx -y supabase functions deploy academy-integration --project-ref bzxzsidcifkhedydujqb --no-verify-jwt
