# Test Brevo Template Integration

$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6eHpzaWRjaWZraGVkeWR1anFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5Nzg1ODMsImV4cCI6MjA3OTU1NDU4M30.L8sBFLbbtx-FbPteg1PILbUq7vOUux5_q4Ne2c_d-DE"
$baseUrl = "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1/book-free-session"

function Test-Booking($slug, $title) {
    Write-Host "`nTesting booking for: $title ($slug)" -ForegroundColor Cyan
    $body = @{
        fullName = "Test User"
        email = "antigravity.test@example.com"
        whatsappNumber = "+44 7700 900000"
        courseSlug = $slug
        courseTitle = $title
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri $baseUrl `
            -Method Post `
            -Headers @{
                "Content-Type" = "application/json"
                "Authorization" = "Bearer $anonKey"
            } `
            -Body $body
        Write-Host "✅ SUCCESS: $($response.message)" -ForegroundColor Green
    } catch {
        Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails.Message) {
            Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
        }
    }
}

# Test 1: AML/KYC (Template 133)
Test-Booking "aml-kyc" "AML/KYC Compliance"

# Test 2: Cybersecurity (No Template - Fallback)
Test-Booking "cybersecurity" "Cybersecurity Fundamentals"

# Test 3: Digital Marketing (Template 137)
Test-Booking "digital-marketing" "Digital Marketing"
