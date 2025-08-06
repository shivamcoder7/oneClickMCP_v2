import React, { useState } from 'react';

interface ConnectionInstructionsProps {
  deploymentUrl: string;
  projectName: string;
  onBack: () => void;
}

export function ConnectionInstructions({ deploymentUrl, projectName, onBack }: ConnectionInstructionsProps) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  const mcpConfig = {
    mcpServers: {
      [projectName]: {
        command: "node",
        args: ["-e", `
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

async function main() {
  const transport = new StdioClientTransport({
    command: 'curl',
    args: ['-N', '-H', 'Accept: text/plain', '${deploymentUrl}/mcp']
  });
  
  const client = new Client({
    name: '${projectName}-client',
    version: '1.0.0'
  }, {
    capabilities: {}
  });

  await client.connect(transport);
  
  // Keep connection alive
  process.stdin.resume();
}

main().catch(console.error);
        `]
      }
    }
  };

  const copyToClipboard = (text: string, step: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  const configJson = JSON.stringify(mcpConfig, null, 2);

  return (
    <div className="card">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">🎉 Deployment Successful!</h2>
        <p className="text-gray-600">
          Your MCP server is now running on Cloudflare. Follow these steps to connect it to Claude Desktop.
        </p>
      </div>

      {/* Deployment Info */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
        <div className="flex items-center mb-3">
          <span className="text-green-500 text-xl mr-2">✅</span>
          <h3 className="text-green-800 font-semibold">Your MCP Server is Live</h3>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <span className="text-green-700 font-medium w-20">URL:</span>
            <code className="bg-green-100 px-2 py-1 rounded text-green-800 flex-1 mr-2">
              {deploymentUrl}
            </code>
            <button
              onClick={() => copyToClipboard(deploymentUrl, 0)}
              className="text-green-600 hover:text-green-800 text-xs font-medium"
            >
              {copiedStep === 0 ? 'Copied!' : 'Copy'}
            </button>
          </div>
          
          <div className="flex items-center">
            <span className="text-green-700 font-medium w-20">Name:</span>
            <span className="text-green-800">{projectName}</span>
          </div>
        </div>
      </div>

      {/* Connection Steps */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-900">Connect to Claude Desktop</h3>

        {/* Step 1 */}
        <div className="bg-white border-2 border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4">
              1
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Open Claude Desktop Configuration</h4>
              <p className="text-gray-600 mb-4">
                Locate your Claude Desktop configuration file:
              </p>
              
              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <div className="text-sm font-medium text-gray-700 mb-2">Configuration file locations:</div>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li><strong>macOS:</strong> <code>~/Library/Application Support/Claude/claude_desktop_config.json</code></li>
                  <li><strong>Windows:</strong> <code>%APPDATA%\Claude\claude_desktop_config.json</code></li>
                  <li><strong>Linux:</strong> <code>~/.config/Claude/claude_desktop_config.json</code></li>
                </ul>
              </div>
              
              <p className="text-sm text-gray-500">
                Create the file if it doesn't exist.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white border-2 border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4">
              2
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Add MCP Server Configuration</h4>
              <p className="text-gray-600 mb-4">
                Copy and paste this configuration into your claude_desktop_config.json file:
              </p>
              
              <div className="relative">
                <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
                  <code>{configJson}</code>
                </pre>
                <button
                  onClick={() => copyToClipboard(configJson, 2)}
                  className="absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs"
                >
                  {copiedStep === 2 ? 'Copied!' : 'Copy Config'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white border-2 border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4">
              3
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Restart Claude Desktop</h4>
              <p className="text-gray-600 mb-4">
                Close and restart Claude Desktop to load the new MCP server configuration.
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="text-blue-800 text-sm">
                  💡 <strong>Tip:</strong> After restart, you should see your MCP server listed in the 
                  Claude Desktop interface, and you can start using the tools you created.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Testing */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3">🧪 Test Your Connection</h4>
          <p className="text-gray-600 mb-4">
            Once Claude Desktop is restarted, try asking Claude to use one of your tools:
          </p>
          
          <div className="bg-white border-l-4 border-blue-500 p-4 rounded-r-lg">
            <p className="text-gray-800 italic">
              "Can you use the <strong>{projectData.tools[0]?.name || 'tool'}</strong> tool to help me with..."
            </p>
          </div>
          
          {projectData.tools.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Available tools in your server:</p>
              <div className="flex flex-wrap gap-2">
                {projectData.tools.map((tool, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                    {tool.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Additional Resources */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3">📚 Additional Resources</h4>
          <ul className="space-y-2">
            <li>
              <a
                href="https://modelcontextprotocol.io/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Model Context Protocol Documentation
              </a>
            </li>
            <li>
              <a
                href="https://github.com/cloudflare/ai/tree/main/demos/remote-mcp-authless"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Cloudflare MCP Template Source
              </a>
            </li>
            <li>
              <a
                href={`${deploymentUrl}/mcp`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Test your MCP server endpoint
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="btn-secondary"
        >
          ← Back to Deployment
        </button>
        
        <button
          onClick={() => window.location.reload()}
          className="btn-primary"
        >
          🎉 Create Another Server
        </button>
      </div>
    </div>
  );
}