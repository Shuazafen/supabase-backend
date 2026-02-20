<#
.SYNOPSIS
    Export contacts from Brevo lists to CSV files

.DESCRIPTION
    Fetches all contacts from specified Brevo lists and exports them to CSV files

.PARAMETER ListIds
    Array of Brevo list IDs to export

.PARAMETER ApiKey
    Brevo API key (if not provided, will use BREVO_API_KEY environment variable)

.EXAMPLE
    .\Export-BrevoContacts.ps1 -ListIds 7,8,9,10
#>

param(
    [Parameter(Mandatory=$true)]
    [int[]]$ListIds,
    
    [Parameter(Mandatory=$false)]
    [string]$ApiKey
)

$ErrorActionPreference = "Stop"

# Get API key from parameter or environment variable
if (-not $ApiKey) {
    $ApiKey = $env:BREVO_API_KEY
}

if (-not $ApiKey) {
    Write-Error "BREVO_API_KEY environment variable is not set and no ApiKey parameter provided"
    exit 1
}

$BrevoApiUrl = "https://api.brevo.com/v3"

function Get-BrevoContacts {
    param(
        [int]$ListId,
        [string]$ApiKey
    )
    
    $allContacts = @()
    $limit = 500
    $offset = 0
    
    Write-Host "Fetching contacts from list $ListId..." -ForegroundColor Cyan
    
    do {
        $url = "$BrevoApiUrl/contacts/lists/$ListId/contacts?limit=$limit&offset=$offset"
        
        try {
            $response = Invoke-RestMethod -Uri $url -Method Get -Headers @{
                "Accept" = "application/json"
                "api-key" = $ApiKey
            }
            
            $contacts = $response.contacts
            
            if ($contacts.Count -eq 0) {
                break
            }
            
            $allContacts += $contacts
            Write-Host "  Fetched $($allContacts.Count) contacts so far..." -ForegroundColor Gray
            
            $offset += $limit
            
            # If we got fewer contacts than the limit, we've reached the end
            if ($contacts.Count -lt $limit) {
                break
            }
        }
        catch {
            Write-Error "Failed to fetch contacts from list ${ListId}: $_"
            throw
        }
    } while ($true)
    
    Write-Host "  Total contacts fetched: $($allContacts.Count)" -ForegroundColor Green
    return $allContacts
}

function Convert-ToCsv {
    param(
        [array]$Contacts
    )
    
    if ($Contacts.Count -eq 0) {
        return $null
    }
    
    # Collect all unique attribute keys
    $attributeKeys = @{}
    foreach ($contact in $Contacts) {
        if ($contact.attributes) {
            foreach ($key in $contact.attributes.PSObject.Properties.Name) {
                $attributeKeys[$key] = $true
            }
        }
    }
    
    # Convert contacts to custom objects with flattened attributes
    $csvData = foreach ($contact in $Contacts) {
        $row = [PSCustomObject]@{
            Email = $contact.email
            Id = $contact.id
            CreatedAt = $contact.createdAt
            ModifiedAt = $contact.modifiedAt
            EmailBlacklisted = $contact.emailBlacklisted
            SmsBlacklisted = $contact.smsBlacklisted
            ListIds = ($contact.listIds -join ';')
        }
        
        # Add attributes as separate columns
        foreach ($key in ($attributeKeys.Keys | Sort-Object)) {
            $value = if ($contact.attributes.$key) { $contact.attributes.$key } else { "" }
            $row | Add-Member -MemberType NoteProperty -Name $key -Value $value
        }
        
        $row
    }
    
    return $csvData
}

# Main execution
Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "Brevo Contacts Export Tool" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Yellow

$timestamp = Get-Date -Format "yyyy-MM-dd"
$exportedFiles = @()

foreach ($listId in $ListIds) {
    try {
        # Fetch contacts
        $contacts = Get-BrevoContacts -ListId $listId -ApiKey $ApiKey
        
        if ($contacts.Count -eq 0) {
            Write-Warning "No contacts found in list $listId"
            continue
        }
        
        # Convert to CSV format
        $csvData = Convert-ToCsv -Contacts $contacts
        
        # Generate filename
        $filename = "brevo-list-$listId-contacts-$timestamp.csv"
        
        # Export to CSV
        $csvData | Export-Csv -Path $filename -NoTypeInformation -Encoding UTF8
        
        $exportedFiles += $filename
        Write-Host "✅ Successfully exported $($contacts.Count) contacts to $filename`n" -ForegroundColor Green
    }
    catch {
        Write-Error "Failed to export list ${listId}: $_"
    }
}

# Summary
Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "Export Summary" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "Exported $($exportedFiles.Count) file(s):" -ForegroundColor Cyan
foreach ($file in $exportedFiles) {
    Write-Host "  - $file" -ForegroundColor Gray
}
Write-Host ""
