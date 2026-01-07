# Frontend Deployment Guide
# Since you don't have a pipeline setup yet

## Current Status
- Static Web App created: https://victorious-dune-017626b0f.6.azurestaticapps.net
- Frontend build completed successfully (with warnings)
- Backend deployment in progress

## Deployment Options

### Option 1: Using GitHub Actions (Recommended - No Local CLI Required)

This is the easiest method and doesn't require any local tools beyond git.

1. **Add the deployment token to GitHub secrets:**
   - Go to: https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/settings/secrets/actions
   - Click "New repository secret"
   - Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Value: `bfb5ded2b47fce6a9504d04d976a221dd4ef4e1b0a13daa6ce99d8c61aea3ed706-dd876602-e727-4ca5-bd3d-681927fd463100f2807017626b0f`
   
2. **Trigger the workflow:**
   - Go to: https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo/actions
   - Click on "Azure Static Web Apps CI/CD" workflow
   - Click "Run workflow" button
   - Select "main" branch
   - Click "Run workflow"
   
3. **Wait for deployment** (usually 2-5 minutes)
   - You can watch the progress in the Actions tab
   - Once complete, your app will be live at: https://victorious-dune-017626b0f.6.azurestaticapps.net

### Option 2: Using SWA CLI (Requires Node.js 20+)

If you have or can install Node.js 20+, this is the quickest local deployment method.

```powershell
# Install SWA CLI globally
npm install -g @azure/static-web-apps-cli

# Navigate to frontend directory
cd c:\IEG_Latest\PythonProject\ai-first-insure\frontend

# Deploy the build directory
swa deploy ./build `
    --deployment-token "bfb5ded2b47fce6a9504d04d976a221dd4ef4e1b0a13daa6ce99d8c61aea3ed706-dd876602-e727-4ca5-bd3d-681927fd463100f2807017626b0f" `
    --env production
```

### Option 3: Manual File Upload via Azure Storage Explorer (Alternative)

1. Download and install Azure Storage Explorer: https://azure.microsoft.com/features/storage-explorer/
2. Sign in with your Azure account
3. Navigate to the Static Web App's storage
4. Upload the files from the `build` directory

## Before Deploying - Important Configuration

The current build has the API URL configured for localhost. You should update it to point to the Azure backend:

1. **Create `.env.production` file in the frontend directory:**
   ```
   REACT_APP_API_URL=https://ai-first-insure-backend.azurewebsites.net/api
   ```

2. **Rebuild the frontend:**
   ```powershell
   cd c:\IEG_Latest\PythonProject\ai-first-insure\frontend
   npm run build
   ```

3. **Then deploy using one of the methods above**

## After Deployment

Once both backend and frontend are deployed:

1. **Configure CORS on the backend:**
   ```powershell
   az webapp cors add `
       --name "ai-first-insure-backend" `
       --resource-group "ai-first-insure-rg" `
       --allowed-origins "https://victorious-dune-017626b0f.6.azurestaticapps.net"
   ```

2. **Test the application:**
   - Frontend: https://victorious-dune-017626b0f.6.azurestaticapps.net
   - Backend Health: https://ai-first-insure-backend.azurewebsites.net/api/health

## Troubleshooting

### Frontend Not Updating?
- Static Web Apps can take 2-5 minutes to propagate changes
- Try hard refresh (Ctrl+Shift+R) in your browser
- Check deployment status in GitHub Actions

### Backend Not Responding?
- Check if it's running: `az webapp show --name "ai-first-insure-backend" --resource-group "ai-first-insure-rg" --query "state"`
- View logs: `az webapp log download --name "ai-first-insure-backend" --resource-group "ai-first-insure-rg" --log-file "logs.zip"`
- Restart if needed: `az webapp restart --name "ai-first-insure-backend" --resource-group "ai-first-insure-rg"`

### CORS Errors?
- Make sure CORS is configured with the correct frontend URL
- Check that the frontend is using HTTPS (not HTTP)

## Next Steps

After successful deployment:
1. Configure environment variables for Azure services (see DEPLOYMENT_SUMMARY.md)
2. Set up Application Insights for monitoring
3. Configure custom domain (optional)
4. Set up automated backups

---

**Recommended Method**: Use GitHub Actions (Option 1) - it's the most reliable and doesn't require any local CLI installations.
