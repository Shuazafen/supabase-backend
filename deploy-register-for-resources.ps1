# Deploy register-for-resources Edge Function
$env:SUPABASE_ACCESS_TOKEN="sbp_e2a8bceaffdfaeac7805b4c09e00292535f59b18"
npx -y supabase@2.64.2 functions deploy register-for-resources --project-ref bzxzsidcifkhedydujqb --no-verify-jwt
