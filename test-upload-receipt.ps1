# Production Test Script for Upload Receipt

$endpoint = "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1/upload-receipt"
$filePath = "c:\Users\User\work_projects\launch-brewery\index.html" # Use any existing file for testing
$paymentReference = "TITANS-TEST-123456" # Replace with a real pending reference for actual DB update

# Note: For this test to fully succeed in DB update, 
# you need a valid record in bank_transfer_orders with the reference above.

if (-not (Test-Path $filePath)) {
    Write-Host "Please provide a valid file path for testing." -ForegroundColor Red
    exit
}

$boundary = [System.Guid]::NewGuid().ToString()
$LF = "`r`n"
$fileBytes = [System.IO.File]::ReadAllBytes($filePath)
$fileName = [System.IO.Path]::GetFileName($filePath)
$fileContentType = "text/html"

$bodyLines = (
    "--$boundary",
    "Content-Disposition: form-data; name=`"file`"; filename=`"$fileName`"",
    "Content-Type: $fileContentType",
    "",
    [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($fileBytes),
    "--$boundary",
    "Content-Disposition: form-data; name=`"paymentReference`"",
    "",
    "$paymentReference",
    "--$boundary--"
) -join $LF

$headers = @{
    "Content-Type" = "multipart/form-data; boundary=$boundary"
}

Write-Host "Testing upload-receipt endpoint..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body $bodyLines
    Write-Host "Response received:" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        $details = $_.ErrorDetails | ConvertFrom-Json
        $details | ConvertTo-Json
    }
}
