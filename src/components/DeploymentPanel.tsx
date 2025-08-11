import React, { useState } from 'react';
import { ProjectData, DeploymentStatus } from '../types';

interface DeploymentPanelProps {
  projectData: ProjectData;
  deploymentStatus: DeploymentStatus;
  setDeploymentStatus: (status: DeploymentStatus) => void;
  onNext: () => void;
  onBack: () => void;
}

export function DeploymentPanel({ 
  projectData, 
  deploymentStatus, 
  setDeploymentStatus, 
  onNext, 
  onBack 
}: DeploymentPanelProps) {
  const [cloudflareConfig, setCloudflareConfig] = useState({
    apiToken: '',
    accountId: ''
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleDeploy = async () => {
    setDeploymentStatus({
      status: 'building',
      url: null,
      error: null,
      buildLog: ['🔨 Starting build process...']
    });

    try {
      // Call backend API to build and deploy
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectData,
          cloudflareConfig
        }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || `Deployment failed: ${response.statusText}`);
      }
      
      setDeploymentStatus({
        status: 'success',
        url: result.url,
        error: null,
        buildLog: result.buildLog || []
      });

    } catch (error) {
      // Try to parse error response for better error messages
      let errorMessage = error.message;
      let buildLog = deploymentStatus.buildLog || [];
      
      try {
        if (error.response) {
          const errorData = await error.response.json();
          errorMessage = errorData.error || errorMessage;
          buildLog = errorData.buildLog || buildLog;
        }
      } catch (parseError) {
        // If we can't parse the error response, use the original error
      }
      
      setDeploymentStatus({
        status: 'error',
        url: null,
        error: errorMessage,
        buildLog
      });
    }
  };

  const getStatusColor = () => {
    switch (deploymentStatus.status) {
      case 'building':
      case 'deploying':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'success':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = () => {
    switch (deploymentStatus.status) {
      case 'building':
        return '🔨';
      case 'deploying':
        return '🚀';
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '⏳';
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Deploy to Cloudflare</h2>
          <p className="text-gray-600">
            Deploy your MCP server to Cloudflare Workers. Your server will be accessible globally with low latency.
          </p>
        </div>

        {/* Deployment Status */}
        {deploymentStatus.status !== 'idle' && (
          <div className={`border rounded-lg p-4 mb-6 ${getStatusColor()}`}>
            <div className="flex items-center mb-2">
              <span className="text-lg mr-2">{getStatusIcon()}</span>
              <span className="font-semibold capitalize">
                {deploymentStatus.status === 'building' ? 'Building Project' :
                 deploymentStatus.status === 'deploying' ? 'Deploying to Cloudflare' :
                 deploymentStatus.status === 'success' ? 'Deployment Successful' :
                 deploymentStatus.status === 'error' ? 'Deployment Failed' : 'Ready to Deploy'}
              </span>
            </div>
            
            {deploymentStatus.buildLog && deploymentStatus.buildLog.length > 0 && (
              <div className="mt-3">
                <div className="bg-gray-900 text-green-400 p-3 rounded font-mono text-sm max-h-40 overflow-y-auto">
                  {deploymentStatus.buildLog.map((log, index) => (
                    <div key={index}>{log}</div>
                  ))}
                </div>
              </div>
            )}
            
            {deploymentStatus.url && (
              <div className="mt-3">
                <label className="block text-sm font-medium mb-1">Deployment URL:</label>
                <div className="flex items-center space-x-2">
                  <code className="bg-white px-3 py-1 rounded border text-sm flex-1">
                    {deploymentStatus.url}
                  </code>
                  <button
                    onClick={() => navigator.clipboard.writeText(deploymentStatus.url!)}
                    className="btn-secondary text-sm"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
            
            {deploymentStatus.error && (
              <div className="mt-3">
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <p className="text-red-800 text-sm">{deploymentStatus.error}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Project Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Project Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Name:</span>
              <span className="ml-2 font-medium">{projectData.name}</span>
            </div>
            <div>
              <span className="text-gray-600">Version:</span>
              <span className="ml-2 font-medium">{projectData.version}</span>
            </div>
            <div className="md:col-span-2">
              <span className="text-gray-600">Description:</span>
              <span className="ml-2">{projectData.description}</span>
            </div>
            <div className="md:col-span-2">
              <span className="text-gray-600">Tools:</span>
              <span className="ml-2">
                {projectData.tools.map((tool, index) => (
                  <span key={index} className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2 mb-1">
                    {tool.name}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Deploy Option */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6">
          <div className="text-center">
            <div className="text-4xl mb-3">⚡</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Deploy to Cloudflare Workers</h3>
            <p className="text-gray-600 mb-4">
              {process.env.ENABLE_REAL_DEPLOYMENT === 'true' 
                ? 'Deploy directly to your Cloudflare Workers account. Configure your credentials in the advanced section.'
                : 'Simulated deployment for testing. Enable real deployment in your environment configuration.'
              }
            </p>
            
            {deploymentStatus.status === 'idle' && (
              <button
                onClick={handleDeploy}
                className="btn-primary"
                disabled={projectData.tools.length === 0}
              >
                🚀 Deploy Now
              </button>
            )}
            
            {(deploymentStatus.status === 'building' || deploymentStatus.status === 'deploying') && (
              <button disabled className="btn-primary opacity-50 cursor-not-allowed">
                <span className="animate-spin inline-block mr-2">⚙️</span>
                Deploying...
              </button>
            )}
          </div>
        </div>

        {/* Advanced Configuration */}
        <div className="border border-gray-200 rounded-lg">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50"
          >
            <span className="font-medium text-gray-900">Advanced Configuration</span>
            <span className={`transform transition-transform ${showAdvanced ? 'rotate-180' : ''}`}>
              ⌄
            </span>
          </button>
          
          {showAdvanced && (
            <div className="border-t p-4">
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center">
                    <span className="text-blue-600 mr-2">ℹ️</span>
                    <span className="text-sm text-blue-800">
                      Real deployment: <strong>{process.env.ENABLE_REAL_DEPLOYMENT === 'true' ? 'Enabled' : 'Disabled'}</strong>
                    </span>
                  </div>
                  {process.env.ENABLE_REAL_DEPLOYMENT !== 'true' && (
                    <p className="text-xs text-blue-700 mt-1">
                      Set ENABLE_REAL_DEPLOYMENT=true in your .env file to enable real deployments.
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cloudflare API Token
                  </label>
                  <input
                    type="password"
                    value={cloudflareConfig.apiToken}
                    onChange={(e) => setCloudflareConfig(prev => ({ ...prev, apiToken: e.target.value }))}
                    placeholder="Your Cloudflare API token..."
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Get your API token from Cloudflare Dashboard → My Profile → API Tokens
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account ID
                  </label>
                  <input
                    type="text"
                    value={cloudflareConfig.accountId}
                    onChange={(e) => setCloudflareConfig(prev => ({ ...prev, accountId: e.target.value }))}
                    placeholder="Your Cloudflare Account ID..."
                    className="input-field"
                  />
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <p className="text-yellow-800 text-sm">
                    <strong>Note:</strong> Using your own Cloudflare account gives you full control 
                    but requires additional setup. The quick deploy option is recommended for most users.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={onBack}
            className="btn-secondary"
            disabled={deploymentStatus.status === 'building' || deploymentStatus.status === 'deploying'}
          >
            ← Back to Tools
          </button>
          
          {deploymentStatus.status === 'success' && (
            <button
              onClick={onNext}
              className="btn-primary"
            >
              Next: Connect to Claude →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}