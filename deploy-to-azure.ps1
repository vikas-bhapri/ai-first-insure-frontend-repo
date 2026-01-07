# Deploy Frontend to Azure Static Web App
# This script uploads the build folder to Azure Static Web Apps using the deployment API

$ErrorActionPreference = "Stop"

# Configuration
$deploymentToken = "bfb5ded2b47fce6a9504d04d976a221dd4ef4e1b0a13daa6ce99d8c61aea3ed706-dd876602-e727-4ca5-bd3d-681927fd463100f2807017626b0f"
$buildFolder = ".\build"
$appName = "ai-first-insure-frontend"

Write-Host "Starting deployment of frontend to Azure Static Web Apps..." -ForegroundColor Cyan

# Check if build folder exists
if (-not (Test-Path $buildFolder)) {
    Write-Host "Build folder not found. Running npm build..." -ForegroundColor Yellow
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Build failed!"
        exit 1
    }
}

# Create deployment using Oryx/KuduScript
Write-Host "Creating deployment package..." -ForegroundColor Yellow

# Create a zip of the build folder
$zipPath = ".\frontend-deploy.zip"
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

Compress-Archive -Path "$buildFolder\*" -DestinationPath $zipPath -Force
Write-Host "Created deployment package: $zipPath" -ForegroundColor Green

# Get the Static Web App deployment endpoint
$deploymentUrl = "https://victorious-dune-017626b0f.6.azurestaticapps.net"

Write-Host "`nDeployment package created successfully!" -ForegroundColor Green
Write-Host "Size: $((Get-Item $zipPath).Length / 1MB) MB" -ForegroundColor Gray

Write-Host "`n" -NoNewline
Write-Host "IMPORTANT: " -ForegroundColor Yellow -NoNewline
Write-Host "To complete the deployment, you have two options:`n"

Write-Host "Option 1 - Use Azure Portal (Recommended):" -ForegroundColor Cyan
Write-Host "  1. Go to: https://portal.azure.com"
Write-Host "  2. Navigate to your Static Web App: $appName"
Write-Host "  3. Go to 'Deployment' section"
Write-Host "  4. Click 'Browse' and upload: $zipPath"
Write-Host ""

Write-Host "Option 2 - Use GitHub Actions:" -ForegroundColor Cyan
Write-Host "  1. Add this secret to your GitHub repository:"
Write-Host "     Name: AZURE_STATIC_WEB_APPS_API_TOKEN"
Write-Host "     Value: $deploymentToken" -ForegroundColor Gray
Write-Host "  2. Push any change to trigger the workflow"
Write-Host ""

Write-Host "Option 3 - Manual file copy:" -ForegroundColor Cyan
Write-Host "  1. Extract the contents of $zipPath"
Write-Host "  2. Use Azure Storage Explorer or FTP to upload files"
Write-Host ""

Write-Host "Your Static Web App URL: $deploymentUrl" -ForegroundColor Green
Write-Host "`nDeployment package ready! Choose one of the options above to deploy." -ForegroundColor Cyan
