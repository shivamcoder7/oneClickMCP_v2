import JSZip from 'jszip';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { promisify } from 'util';
import os from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate MCP server code based on project configuration
 */
export async function generateMCPServer(projectData) {
  const { name, description, version, tools } = projectData;

  // Generate the main TypeScript file
  const indexTs = generateIndexTs(projectData);
  const packageJson = generatePackageJson(projectData);
  const wranglerJsonc = generateWranglerConfig(projectData);
  const readme = generateReadme(projectData);

  const files = {
    'src/index.ts': indexTs,
    'package.json': packageJson,
    'wrangler.jsonc': wranglerJsonc,
    'README.md': readme,
    'tsconfig.json': generateTsConfig(),
    '.gitignore': generateGitignore()
  };

  const instructions = generateInstructions(projectData);

  return {
    files,
    instructions
  };
}

/**
 * Generate the main TypeScript implementation
 */
function generateIndexTs(projectData) {
  const { name, description, tools } = projectData;
  
  const toolImplementations = tools.map(tool => {
    const paramSchema = generateParameterSchema(tool.parameters);
    
    return `    // ${tool.description}
    this.server.tool("${tool.name}", {
      description: "${tool.description}",
      inputSchema: {
        type: "object",
        properties: ${paramSchema}
      }
    }, ${tool.implementation});`;
  }).join('\n\n');

  return `import { McpAgent } from "agents";
import { z } from "zod";

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    
    // Handle CORS preflight requests
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: getCorsHeaders(request.headers.get("Origin"))
      });
    }
    
    let response: Response;
    
    if (url.pathname === "/mcp") {
      response = await mcpAgent.serve(request);
    } else if (url.pathname === "/sse" || url.pathname === "/sse/message") {
      response = await mcpAgent.serveSSE(request);
    } else {
      response = new Response("Not found", { status: 404 });
    }
    
    // Add CORS headers to all responses
    const corsHeaders = getCorsHeaders(request.headers.get("Origin"));
    const newResponse = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...Object.fromEntries(response.headers.entries()),
        ...corsHeaders
      }
    });
    
    return newResponse;
  },
};

// CORS configuration
function getCorsHeaders(origin?: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, HEAD',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, Origin, X-Requested-With, Cache-Control',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

class ${toPascalCase(name)} extends McpAgent {
  constructor() {
    super("${name}", "${description}");
  }

  async init() {
${toolImplementations}
  }
}

const mcpAgent = new ${toPascalCase(name)}();
await mcpAgent.init();`;
}

/**
 * Generate parameter schema for Zod validation
 */
function generateParameterSchema(parameters) {
  if (!parameters || parameters.length === 0) {
    return '{}';
  }

  const schemaProps = parameters.map(param => {
    let jsonSchema = {
      type: param.type || 'string'
    };
    
    if (param.description) {
      jsonSchema.description = param.description;
    }
    
    if (param.required === false) {
      jsonSchema.optional = true;
    }

    return `          "${param.name}": ${JSON.stringify(jsonSchema)}`;
  }).join(',\\n');

  return `{
${schemaProps}
        }`;
}

/**
 * Generate package.json
 */
function generatePackageJson(projectData) {
  const { name, description, version } = projectData;
  
  return JSON.stringify({
    name: name.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    description,
    version,
    private: true,
    type: "module",
    scripts: {
      "deploy": "wrangler deploy",
      "dev": "wrangler dev",
      "start": "wrangler dev",
      "format": "biome format --write .",
      "lint:fix": "biome check --write .",
      "cf-typegen": "wrangler types",
      "type-check": "tsc --noEmit"
    },
    dependencies: {
      "@modelcontextprotocol/sdk": "^1.17.1",
      "agents": "^0.0.109",
      "zod": "^3.25.67"
    },
    devDependencies: {
      "@biomejs/biome": "^2.1.3",
      "typescript": "^5.8.3",
      "wrangler": "^4.27.0"
    }
  }, null, 2);
}

/**
 * Generate wrangler.jsonc configuration
 */
function generateWranglerConfig(projectData) {
  const { name } = projectData;
  
  return JSON.stringify({
    name: name.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    main: "src/index.ts",
    compatibility_date: "2025-03-10",
    compatibility_flags: ["nodejs_compat"],
    durable_objects: {
      bindings: [
        {
          name: "MCP_OBJECT",
          class_name: toPascalCase(name)
        }
      ]
    },
    migrations: [
      {
        tag: "v1",
        new_sqlite_classes: [toPascalCase(name)]
      }
    ],
    observability: {
      enabled: true
    }
  }, null, 2);
}

/**
 * Generate README.md
 */
function generateReadme(projectData) {
  const { name, description, tools } = projectData;
  
  const toolsList = tools.map(tool => 
    `- **${tool.name}**: ${tool.description}`
  ).join('\\n');

  return `# ${name}

${description}

## Tools

This MCP server provides the following tools:

${toolsList}

## Deployment

This server is deployed on Cloudflare Workers and can be connected to any MCP client.

### Connecting to Claude Desktop

Add this configuration to your \`claude_desktop_config.json\`:

\\\`\\\`\\\`json
{
  "mcpServers": {
    "${name}": {
      "command": "node",
      "args": ["-e", "/* Connection configuration will be provided after deployment */"]
    }
  }
}
\\\`\\\`\\\`

## Development

To run this server locally:

1. Install dependencies: \`npm install\`
2. Start development server: \`npm run dev\`
3. Deploy to Cloudflare: \`npm run deploy\`

## Generated with OneClick MCP Builder

This MCP server was generated using OneClick MCP Builder - a tool for creating and deploying MCP servers with a visual interface.
`;
}

/**
 * Generate TypeScript configuration
 */
function generateTsConfig() {
  return JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      lib: ["ES2022"],
      module: "ESNext",
      moduleResolution: "bundler",
      allowSyntheticDefaultImports: true,
      esModuleInterop: true,
      allowJs: true,
      checkJs: false,
      strict: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      types: ["@cloudflare/workers-types"]
    },
    include: ["src/**/*"],
    exclude: ["node_modules"]
  }, null, 2);
}

/**
 * Generate .gitignore
 */
function generateGitignore() {
  return `node_modules/
dist/
.wrangler/
.dev.vars
.env
*.log
.DS_Store
`;
}

/**
 * Generate deployment instructions
 */
function generateInstructions(projectData) {
  const { name } = projectData;
  
  return {
    deployment: [
      "1. Extract the generated files to a new directory",
      "2. Run 'npm install' to install dependencies",
      "3. Configure your Cloudflare API token: 'wrangler auth token'",
      "4. Deploy to Cloudflare: 'npm run deploy'",
      "5. Copy the deployment URL for MCP client configuration"
    ],
    testing: [
      "1. Test locally with 'npm run dev'",
      "2. Visit the local URL to verify the server is running",
      "3. Use MCP client tools to test the deployed functions"
    ],
    connecting: [
      "1. Add the server configuration to your MCP client",
      "2. Restart the MCP client to load the new server",
      "3. Test the tools through your MCP client interface"
    ]
  };
}

/**
 * Deploy MCP server to Cloudflare Workers using Wrangler CLI
 */
export async function deployToCloudflare({ projectName, serverCode, config }) {
  const buildLog = [];
  const addLog = (message) => {
    buildLog.push(message);
    console.log(message);
  };

  try {
    // Check if real deployment is enabled
    if (process.env.ENABLE_REAL_DEPLOYMENT !== 'true') {
      return await simulateDeployment(projectName, buildLog);
    }

    // Validate Cloudflare credentials
    if (!process.env.CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID) {
      throw new Error('Cloudflare API Token and Account ID are required for deployment. Please set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in your environment.');
    }

    addLog('🔨 Setting up deployment environment...');
    
    // Create temporary directory for deployment
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mcp-deploy-'));
    const projectDir = path.join(tempDir, projectName);
    await fs.mkdir(projectDir, { recursive: true });

    addLog('📁 Writing project files...');
    
    // Write all project files to temp directory
    for (const [filePath, content] of Object.entries(serverCode.files)) {
      const fullPath = path.join(projectDir, filePath);
      const dir = path.dirname(fullPath);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(fullPath, content, 'utf8');
    }

    addLog('📦 Installing dependencies...');
    
    // Install dependencies
    await runCommand('npm', ['install'], projectDir, addLog);

    addLog('🔍 Running type check...');
    
    // Run type check if TypeScript is configured
    try {
      await runCommand('npm', ['run', 'type-check'], projectDir, addLog);
    } catch (error) {
      // Type check is optional, continue if it fails
      addLog('⚠️ Type check failed, continuing with deployment...');
    }

    addLog('🚀 Deploying to Cloudflare Workers...');
    
    // Set up Wrangler environment
    const env = {
      ...process.env,
      CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
      CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    };

    // Deploy with Wrangler
    const deployOutput = await runCommand('npx', ['wrangler', 'deploy'], projectDir, addLog, env);
    
    // Extract deployment URL from Wrangler output
    const deploymentUrl = extractDeploymentUrl(deployOutput) || 
      `https://${projectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.${process.env.CLOUDFLARE_ACCOUNT_ID}.workers.dev`;

    addLog('✅ Deployment successful!');
    addLog(`🌐 Your MCP server is live at: ${deploymentUrl}`);

    // Clean up temporary directory
    await fs.rm(tempDir, { recursive: true, force: true });

    return {
      url: deploymentUrl,
      buildLog
    };

  } catch (error) {
    addLog(`❌ Deployment failed: ${error.message}`);
    
    // Return error with build log
    const deployError = new Error(error.message);
    deployError.buildLog = buildLog;
    throw deployError;
  }
}

/**
 * Fallback to simulated deployment when real deployment is disabled
 */
async function simulateDeployment(projectName, buildLog) {
  const addLog = (message) => buildLog.push(message);
  
  addLog('🔨 Building MCP server... (simulated)');
  addLog('📦 Installing dependencies... (simulated)');
  addLog('🔍 Type checking... (simulated)');
  addLog('✅ Build successful! (simulated)');
  addLog('🚀 Deploying to Cloudflare Workers... (simulated)');
  addLog('🌐 Configuring routes... (simulated)');
  addLog('✅ Deployment successful! (simulated)');
  addLog('⚠️ This was a simulated deployment. Enable real deployment in .env');

  // Simulate deployment delay
  await new Promise(resolve => setTimeout(resolve, 3000));

  const deploymentUrl = `https://${projectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-mcp.${generateRandomId()}.workers.dev`;

  return {
    url: deploymentUrl,
    buildLog
  };
}

/**
 * Run a command and capture its output
 */
async function runCommand(command, args, cwd, logger, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      stdio: 'pipe'
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      const output = data.toString();
      stdout += output;
      if (logger) {
        logger(output.trim());
      }
    });

    child.stderr.on('data', (data) => {
      const output = data.toString();
      stderr += output;
      if (logger) {
        logger(output.trim());
      }
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(`Command failed with code ${code}: ${stderr}`));
      }
    });

    child.on('error', (error) => {
      reject(new Error(`Failed to execute command: ${error.message}`));
    });
  });
}

/**
 * Extract deployment URL from Wrangler output
 */
function extractDeploymentUrl(output) {
  const urlMatch = output.match(/https:\/\/[^\s]+\.workers\.dev/i);
  return urlMatch ? urlMatch[0] : null;
}

/**
 * Utility functions
 */
function toPascalCase(str) {
  return str.replace(/(?:^|[-_])(\\w)/g, (_, char) => char.toUpperCase());
}

function generateRandomId() {
  return Math.random().toString(36).substring(2, 8);
}