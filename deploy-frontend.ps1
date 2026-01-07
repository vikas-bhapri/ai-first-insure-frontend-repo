# Simple Frontend Deployment using Azure CLI
# This deploys the frontend build files by copying them to Azure Blob Storage
# and linking to the Static Web App

param(
    [string]$ResourceGroup = "ai-first-insure-rg",
    [string]$StaticWebAppName = "ai-first-insure-frontend",
    [string]$BuildPath = ".\build"
)

Write-Host "==============================================%" -ForegroundColor Cyan
Write-Host "Azure Static Web App - Manual Deployment" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# Check if build directory exists
if (-not (Test-Path $BuildPath)) {
    Write-Host "Error: Build directory not found: $BuildPath" -ForegroundColor Red
    Write-Host "Please run 'npm run build' first." -ForegroundColor Yellow
    exit 1
}

Write-Host "Build directory found: $BuildPath" -ForegroundColor Green
Write-Host ""

# Get Static Web App details
Write-Host "Getting Static Web App information..." -ForegroundColor Yellow
$swa = az staticwebapp show `
    --name $StaticWebAppName `
    --resource-group $ResourceGroup | ConvertFrom-Json

if (-not $swa) {
    Write-Host "Error: Could not find Static Web App" -ForegroundColor Red
    exit 1
}

Write-Host "Static Web App found: $($swa.defaultHostname)" -ForegroundColor Green
Write-Host ""

# Get deployment token
Write-Host "Retrieving deployment token..." -ForegroundColor Yellow
$apiToken = az staticwebapp secrets list `
    --name $StaticWebAppName `
    --resource-group $ResourceGroup `
    --query "properties.apiKey" -o tsv

Write-Host "Deployment token retrieved." -ForegroundColor Green
Write-Host ""

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "Deployment Options" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your Static Web App URL:" -ForegroundColor Green
Write-Host "  https://$($swa.defaultHostname)" -ForegroundColor White
Write-Host ""
Write-Host "To deploy, you have these options:" -ForegroundColor Yellow
Write-Host ""
Write-Host "OPTION 1: GitHub Actions (Recommended)" -ForegroundColor Cyan
Write-Host "-----------------------------------------" 
Write-Host "1. Add GitHub secret:"
Write-Host "   https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/settings/secrets/actions"
Write-Host "   Name: AZURE_STATIC_WEB_APPS_API_TOKEN"
Write-Host "   Value: [Token saved in GITHUB_SETUP.md]"
Write-Host ""
Write-Host "2. Trigger workflow:"
Write-Host "   https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/actions"
Write-Host "   Click 'Run workflow' on 'Azure Static Web Apps CI/CD'"
Write-Host ""

Write-Host "OPTION 2: Azure Static Web Apps CLI" -ForegroundColor Cyan
Write-Host "-----------------------------------------" 
Write-Host "Run in PowerShell (requires Node.js 20+):"
Write-Host "  npm install -g @azure/static-web-apps-cli" -ForegroundColor White
Write-Host "  cd frontend"
Write-Host "  swa deploy ./build --deployment-token `"$apiToken`" --env production"
Write-Host ""

Write-Host "OPTION 3: Update API URL and use current build" -ForegroundColor Cyan
Write-Host "-----------------------------------------"  
Write-Host "The current build may have localhost API URL."
Write-Host "Create a .env.production file with:"
Write-Host "  REACT_APP_API_URL=https://ai-first-insure-backend.azurewebsites.net/api"
Write-Host ""
Write-Host "Then rebuild and deploy:"
Write-Host "  npm run build"
Write-Host "  [use GitHub Actions or SWA CLI]"
Write-Host ""

Write-Host "==============================================" -ForegroundColor Green
Write-Host "Deployment Info Summary" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host "Static Web App:  $($swa.name)" -ForegroundColor White
Write-Host "Resource Group:  $ResourceGroup" -ForegroundColor White
Write-Host "Default URL:     https://$($swa.defaultHostname)" -ForegroundColor White  
Write-Host "Status:          $($swa.sku.name) tier" -ForegroundColor White
Write-Host ""
Write-Host "Note: After deployment, it may take a few minutes for changes to propagate." -ForegroundColor Yellow
Write-Host ""
