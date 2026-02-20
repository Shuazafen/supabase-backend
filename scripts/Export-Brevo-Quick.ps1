# Quick script to export Brevo contacts from lists 7, 8, 9, and 10
# This script will prompt for your Brevo API key

param(
    [Parameter(Mandatory=$false)]
    [string]$ApiKey
)

# Prompt for API key if not provided
if (-not $ApiKey) {
    Write-Host "`nTo export Brevo contacts, you need your Brevo API key." -ForegroundColor Cyan
    Write-Host "You can find it in your Brevo account: Account > SMTP & API > API Keys`n" -ForegroundColor Gray
    
    $secureApiKey = Read-Host "Enter your Brevo API Key" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureApiKey)
    $ApiKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
}

# Run the export script
& "$PSScriptRoot\Export-BrevoContacts.ps1" -ListIds 7,8,9,10 -ApiKey $ApiKey
