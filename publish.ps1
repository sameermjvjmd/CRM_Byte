$ErrorActionPreference = "Stop"

$apiPath = "$PSScriptRoot\CRM.Api"
$webPath = "$PSScriptRoot\CRM.Web"
$outputDir = "$PSScriptRoot\Publish"

# 1. Clean Output Directory
if (Test-Path $outputDir) {
    Write-Host "Cleaning output directory..." -ForegroundColor Yellow
    Remove-Item -Path $outputDir -Recurse -Force
}
New-Item -ItemType Directory -Path $outputDir | Out-Null
New-Item -ItemType Directory -Path "$outputDir\Api" | Out-Null
New-Item -ItemType Directory -Path "$outputDir\Web" | Out-Null

# 2. Publish .NET API
Write-Host "Publishing CRM.Api..." -ForegroundColor Cyan
Push-Location $apiPath
dotnet publish -c Release -o "$outputDir\Api"
if ($LASTEXITCODE -ne 0) { Write-Error "API Publish Failed"; exit 1 }
Pop-Location

# 3. Publish React App
Write-Host "Building CRM.Web..." -ForegroundColor Cyan
Push-Location $webPath
npm install --legacy-peer-deps
npm run build
if ($LASTEXITCODE -ne 0) { Write-Error "Web Build Failed"; exit 1 }
Copy-Item -Path "$webPath\dist\*" -Destination "$outputDir\Web" -Recurse -Force
Pop-Location

Write-Host "------------------------------------------------" -ForegroundColor Green
Write-Host "Publish Complete!" -ForegroundColor Green
Write-Host "Output locations:"
Write-Host "API: $outputDir\Api"
Write-Host "WEB: $outputDir\Web"
Write-Host "------------------------------------------------"
Write-Host "IIS Setup Instructions:"
Write-Host "1. Create a new Website or Application in IIS."
Write-Host "2. Point the physical path to ensure the correct folders are served."
Write-Host "   - API: Point to '$outputDir\Api' (Ensure .NET Core Hosting Bundle is installed)"
Write-Host "   - Web: Point to '$outputDir\Web' (Install URL Rewrite Module for SPA routing)"
Write-Host "------------------------------------------------"
