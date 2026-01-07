# Deploy Frontend to Azure Static Web App
# This script manually deploys the frontend build to Azure Static Web App

$resourceGroup = "ai-first-insure-rg"
$staticWebAppName = "ai-first-insure-frontend"
$buildPath = ".\build"

Write-Host "Deploying frontend to Azure Static Web App..."

# Get the deployment token
Write-Host "Getting deployment token..."
$apiToken = az staticwebapp secrets list `
    --name $staticWebAppName `
    --resource-group $resourceGroup `
    --query "properties.apiKey" -o tsv

if (-not $apiToken) {
    Write-Error "Failed to get deployment token"
    exit 1
}

Write-Host "Deployment token retrieved."

# Create a temporary deployment directory
$tempDir = New-Item -ItemType Directory -Path ".\temp-deploy-$(Get-Date -Format 'yyyyMMddHHmmss')" -Force
Write-Host "Created temporary directory: $($tempDir.FullName)"

try {
    # Copy build files to temp directory
    Write-Host "Copying build files..."
    Copy-Item -Path "$buildPath\*" -Destination $tempDir.FullName -Recurse -Force
    
    # Create a zip file
    $zipPath = ".\frontend-deploy.zip"
    Write-Host "Creating deployment package..."
    Compress-Archive -Path "$($tempDir.FullName)\*" -DestinationPath $zipPath -Force
    
    Write-Host "Deployment package created: $zipPath"
    
    # Deploy using Oryx or direct upload
    # For Static Web Apps, we need to use the SWA CLI or GitHub Actions
    # Since SWA CLI has issues, let's use a direct POST to the deployment API
    
    Write-Host ""
    Write-Host "=========================================="
    Write-Host "Manual Deployment Required"
    Write-Host "=========================================="
    Write-Host ""
    Write-Host "Unfortunately, Azure Static Web Apps requires either:"
    Write-Host "1. GitHub Actions (recommended)"
    Write-Host "2. Azure Static Web Apps CLI (has local installation issues)"
    Write-Host "3. Azure DevOps Pipeline"
    Write-Host ""
    Write-Host "RECOMMENDED APPROACH:"
    Write-Host "---------------------"
    Write-Host "1. Add the deployment token as a GitHub secret:"
    Write-Host "   - Go to: https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/settings/secrets/actions"
    Write-Host "   - Click 'New repository secret'"
    Write-Host "   - Name: AZURE_STATIC_WEB_APPS_API_TOKEN"
    Write-Host "   - Value: (token is in frontend\GITHUB_SETUP.md)"
    Write-Host ""
    Write-Host "2. Trigger GitHub Actions workflow:"
    Write-Host "   - Go to: https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/actions"
    Write-Host "   - Select 'Azure Static Web Apps CI/CD'"
    Write-Host "   - Click 'Run workflow'"
    Write-Host "   - Select 'main' branch"
    Write-Host "   - Click 'Run workflow'"
    Write-Host ""
    Write-Host "ALTERNATIVE (if you have Node.js 20+):"
    Write-Host "-------------------------------------"
    Write-Host "Install SWA CLI globally and deploy:"
    Write-Host "  npm install -g @azure/static-web-apps-cli"
    Write-Host "  swa deploy ./build --deployment-token $apiToken --env production"
    Write-Host ""
    Write-Host "Your Static Web App URL:"
    Write-Host "https://victorious-dune-017626b0f.6.azurestaticapps.net"
    Write-Host ""
    
} finally {
    # Cleanup
    Write-Host "Cleaning up temporary files..."
    Remove-Item -Path $tempDir.FullName -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Cleanup complete."
}

Write-Host ""
Write-Host "For now, the backend deployment is in progress."
Write-Host "Backend URL: https://ai-first-insure-backend.azurewebsites.net"
Write-Host ""
