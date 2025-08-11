# Real Cloudflare Workers Deployment Setup

This guide explains how to enable real Cloudflare Workers deployment for OneClick MCP Builder.

## Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Node.js 18+** and **npm** installed
3. **Wrangler CLI** (automatically installed as dependency)

## Setup Steps

### 1. Get Cloudflare Credentials

#### API Token
1. Log in to Cloudflare Dashboard
2. Go to **My Profile** → **API Tokens**
3. Click **Create Token**
4. Use **Custom Token** template with these permissions:
   - `Account:Cloudflare Workers:Edit`
   - `Zone:Zone:Read` (if using custom domains)
5. Copy the generated token

#### Account ID
1. In Cloudflare Dashboard, go to any domain or the Workers overview
2. Find your **Account ID** in the right sidebar
3. Copy the Account ID

### 2. Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` file:
   ```bash
   # Enable real deployment
   ENABLE_REAL_DEPLOYMENT=true
   
   # Add your Cloudflare credentials
   CLOUDFLARE_API_TOKEN=your_actual_api_token_here
   CLOUDFLARE_ACCOUNT_ID=your_actual_account_id_here
   ```

### 3. Test Deployment

1. Start the application:
   ```bash
   npm start
   ```

2. Create a test MCP server with a simple tool

3. Click **Deploy Now** - you should see real deployment logs

4. Verify the deployment at the returned `.workers.dev` URL

## Deployment Process

When real deployment is enabled, the system:

1. ✅ Creates a temporary project directory
2. ✅ Writes all generated files (TypeScript, package.json, wrangler.jsonc)
3. ✅ Installs dependencies with `npm install`
4. ✅ Runs type checking (optional)
5. ✅ Deploys to Cloudflare Workers using `wrangler deploy`
6. ✅ Returns the live deployment URL
7. ✅ Cleans up temporary files

## Troubleshooting

### Common Issues

**"Cloudflare credentials not configured"**
- Ensure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set in `.env`
- Verify the API token has correct permissions
- Restart the server after updating `.env`

**"Command failed with code 1"**
- Check if Wrangler is properly installed: `npx wrangler --version`
- Verify your API token is valid: `npx wrangler auth token`
- Check Cloudflare Workers quotas in your dashboard

**"Type check failed"**
- This is usually non-critical and deployment continues
- Generated code follows TypeScript best practices

### Getting Help

- Check build logs in the deployment panel for detailed error messages
- Verify your Cloudflare account has Workers enabled
- Ensure your API token hasn't expired

## Security Notes

- **Never commit** your `.env` file to version control
- API tokens should be kept secure and rotated regularly
- Consider using environment variables in production deployments

## Fallback Mode

If real deployment fails or is disabled:
- The system falls back to simulated deployment
- Generated code can still be downloaded manually
- Deploy manually using the generated `wrangler.jsonc` configuration

## Manual Deployment

If you prefer manual control:

1. Download the generated MCP server code
2. Extract files to a directory
3. Run commands manually:
   ```bash
   cd your-mcp-project
   npm install
   npx wrangler auth token  # Set your API token
   npx wrangler deploy
   ```