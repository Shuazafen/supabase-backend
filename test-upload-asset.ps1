# Production Test Script for Upload Asset

$endpoint = "https://bzxzsidcifkhedydujqb.supabase.co/functions/v1/upload-asset"
$filePath = "c:\Users\User\work_projects\launch-brewery\index.html" # Use any existing file for testing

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
    "Content-Disposition: form-data; name=`"prefix`"",
    "",
    "test-uploads",
    "--$boundary--"
) -join $LF

$headers = @{
    "Content-Type" = "multipart/form-data; boundary=$boundary"
}

Write-Host "Testing upload-asset endpoint locally..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body $bodyLines
    Write-Host "Success! Asset uploaded." -ForegroundColor Green
    $response | Format-List
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}
