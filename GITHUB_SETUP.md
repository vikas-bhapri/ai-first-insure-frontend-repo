# GitHub Secret Setup Instructions

## Add the Static Web App Deployment Token to GitHub Secrets

1. Go to your frontend repository on GitHub:
   https://github.com/IN010M51000_EYGS/ai-first-insure-frontend-repo

2. Navigate to Settings → Secrets and variables → Actions

3. Click "New repository secret"

4. Add the following secret:
   - Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Value: `bfb5ded2b47fce6a9504d04d976a221dd4ef4e1b0a13daa6ce99d8c61aea3ed706-dd876602-e727-4ca5-bd3d-681927fd463100f2807017626b0f`

5. Click "Add secret"

6. After adding the secret, the GitHub Actions workflow will automatically deploy the frontend when you push changes to the main branch.

## Manual Trigger

To manually trigger the deployment now:
1. Go to Actions tab in your GitHub repository
2. Select "Azure Static Web Apps CI/CD" workflow
3. Click "Run workflow" button
4. Select "main" branch
5. Click "Run workflow"

The deployment will start automatically and deploy your React frontend to Azure Static Web Apps.
