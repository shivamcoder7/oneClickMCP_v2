import React, { useState } from 'react';
import { Header } from './components/Header';
import { ProjectConfig } from './components/ProjectConfig';
import { ToolBuilder } from './components/ToolBuilder';
import { DeploymentPanel } from './components/DeploymentPanel';
import { ConnectionInstructions } from './components/ConnectionInstructions';
import { Footer } from './components/Footer';
import { ProjectData, Tool, DeploymentStatus } from './types';

function App() {
  const [projectData, setProjectData] = useState<ProjectData>({
    name: '',
    description: '',
    version: '1.0.0',
    tools: []
  });
  
  const [deploymentStatus, setDeploymentStatus] = useState<DeploymentStatus>({
    status: 'idle',
    url: null,
    error: null
  });
  
  const [activeStep, setActiveStep] = useState<'config' | 'tools' | 'deploy' | 'connect'>('config');

  const updateProjectData = (updates: Partial<ProjectData>) => {
    setProjectData(prev => ({ ...prev, ...updates }));
  };

  const addTool = (tool: Tool) => {
    setProjectData(prev => ({
      ...prev,
      tools: [...prev.tools, tool]
    }));
  };

  const updateTool = (index: number, tool: Tool) => {
    setProjectData(prev => ({
      ...prev,
      tools: prev.tools.map((t, i) => i === index ? tool : t)
    }));
  };

  const removeTool = (index: number) => {
    setProjectData(prev => ({
      ...prev,
      tools: prev.tools.filter((_, i) => i !== index)
    }));
  };

  const canProceed = (step: string) => {
    switch (step) {
      case 'tools':
        return projectData.name.trim() !== '' && projectData.description.trim() !== '';
      case 'deploy':
        return projectData.tools.length > 0;
      case 'connect':
        return deploymentStatus.status === 'success' && deploymentStatus.url;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <nav className="flex justify-center">
            <ol className="flex items-center space-x-8">
              {[
                { key: 'config', label: 'Configure Project', icon: '⚙️' },
                { key: 'tools', label: 'Build Tools', icon: '🛠️' },
                { key: 'deploy', label: 'Deploy', icon: '🚀' },
                { key: 'connect', label: 'Connect', icon: '🔗' }
              ].map((step, index) => (
                <li key={step.key} className="flex items-center">
                  <button
                    onClick={() => canProceed(step.key) && setActiveStep(step.key as any)}
                    disabled={!canProceed(step.key)}
                    className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                      activeStep === step.key
                        ? 'bg-primary-500 text-white shadow-lg'
                        : canProceed(step.key)
                        ? 'bg-white text-gray-700 hover:bg-gray-50 shadow border'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <span className="mr-2 text-lg">{step.icon}</span>
                    <span className="font-medium">{step.label}</span>
                  </button>
                  {index < 3 && (
                    <div className="ml-8 h-0.5 w-8 bg-gray-200"></div>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {activeStep === 'config' && (
              <ProjectConfig
                projectData={projectData}
                updateProjectData={updateProjectData}
                onNext={() => canProceed('tools') && setActiveStep('tools')}
              />
            )}
            
            {activeStep === 'tools' && (
              <ToolBuilder
                tools={projectData.tools}
                onAddTool={addTool}
                onUpdateTool={updateTool}
                onRemoveTool={removeTool}
                onNext={() => canProceed('deploy') && setActiveStep('deploy')}
                onBack={() => setActiveStep('config')}
              />
            )}
            
            {activeStep === 'deploy' && (
              <DeploymentPanel
                projectData={projectData}
                deploymentStatus={deploymentStatus}
                setDeploymentStatus={setDeploymentStatus}
                onNext={() => canProceed('connect') && setActiveStep('connect')}
                onBack={() => setActiveStep('tools')}
              />
            )}
            
            {activeStep === 'connect' && (
              <ConnectionInstructions
                deploymentUrl={deploymentStatus.url!}
                projectName={projectData.name}
                onBack={() => setActiveStep('deploy')}
              />
            )}
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Summary</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">Name:</span>
                  <p className="text-gray-900">{projectData.name || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Description:</span>
                  <p className="text-gray-900 text-sm">{projectData.description || 'Not set'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Tools:</span>
                  <p className="text-gray-900">{projectData.tools.length} configured</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Status:</span>
                  <p className="text-gray-900 capitalize">{deploymentStatus.status}</p>
                </div>
              </div>
              
              {projectData.tools.length > 0 && (
                <div className="mt-6 pt-4 border-t">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Tools</h4>
                  <div className="space-y-2">
                    {projectData.tools.map((tool, index) => (
                      <div key={index} className="flex items-center text-sm">
                        <span className="w-2 h-2 bg-primary-500 rounded-full mr-2"></span>
                        <span className="text-gray-700">{tool.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

export default App;