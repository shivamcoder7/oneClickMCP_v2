import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateMCPServer, deployToCloudflare } from './services/deployment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../dist')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Deploy endpoint
app.post('/api/deploy', async (req, res) => {
  try {
    const { projectData, cloudflareConfig } = req.body;

    if (!projectData || !projectData.name || !projectData.tools || projectData.tools.length === 0) {
      return res.status(400).json({
        error: 'Invalid project data. Name and at least one tool are required.'
      });
    }

    // Generate the MCP server code
    const serverCode = await generateMCPServer(projectData);

    // Deploy to Cloudflare (or simulate deployment)
    const deploymentResult = await deployToCloudflare({
      projectName: projectData.name,
      serverCode,
      config: cloudflareConfig
    });

    res.json({
      success: true,
      url: deploymentResult.url,
      buildLog: deploymentResult.buildLog
    });

  } catch (error) {
    console.error('Deployment error:', error);
    
    // Determine appropriate error status code
    let statusCode = 500;
    let errorMessage = error.message || 'Deployment failed';
    
    if (error.message?.includes('API Token') || error.message?.includes('Account ID')) {
      statusCode = 401; // Unauthorized - missing credentials
      errorMessage = 'Cloudflare credentials not configured. Please set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in your environment.';
    } else if (error.message?.includes('Command failed')) {
      statusCode = 422; // Unprocessable Entity - deployment command failed
    }
    
    res.status(statusCode).json({
      error: errorMessage,
      buildLog: error.buildLog || [],
      success: false
    });
  }
});

// Download generated code endpoint
app.post('/api/download', async (req, res) => {
  try {
    const { projectData } = req.body;

    if (!projectData || !projectData.name) {
      return res.status(400).json({ error: 'Invalid project data' });
    }

    const serverCode = await generateMCPServer(projectData);
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${projectData.name}-mcp-server.json"`);
    res.json({
      files: serverCode.files,
      instructions: serverCode.instructions
    });

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 OneClick MCP Builder server running on port ${PORT}`);
  console.log(`📱 Frontend: http://localhost:${PORT}`);
  console.log(`🔧 API: http://localhost:${PORT}/api`);
});