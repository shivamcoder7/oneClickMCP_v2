import React from 'react';
import { ProjectData } from '../types';

interface ProjectConfigProps {
  projectData: ProjectData;
  updateProjectData: (updates: Partial<ProjectData>) => void;
  onNext: () => void;
}

export function ProjectConfig({ projectData, updateProjectData, onNext }: ProjectConfigProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const isValid = projectData.name.trim() !== '' && projectData.description.trim() !== '';

  return (
    <div className="card">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Your MCP Server</h2>
        <p className="text-gray-600">
          Set up the basic configuration for your Model Context Protocol server that will be deployed on Cloudflare.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Project Name *
          </label>
          <input
            type="text"
            id="name"
            value={projectData.name}
            onChange={(e) => updateProjectData({ name: e.target.value })}
            placeholder="my-awesome-mcp-server"
            className="input-field"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            This will be used as the Cloudflare Worker name and must be unique.
          </p>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            value={projectData.description}
            onChange={(e) => updateProjectData({ description: e.target.value })}
            placeholder="A powerful MCP server that provides..."
            rows={3}
            className="input-field resize-none"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Describe what your MCP server does and what tools it provides.
          </p>
        </div>

        <div>
          <label htmlFor="version" className="block text-sm font-medium text-gray-700 mb-2">
            Version
          </label>
          <input
            type="text"
            id="version"
            value={projectData.version}
            onChange={(e) => updateProjectData({ version: e.target.value })}
            placeholder="1.0.0"
            className="input-field"
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-blue-500 text-lg">💡</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                What is an MCP Server?
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  A Model Context Protocol (MCP) server provides tools and resources that AI models can use. 
                  Your server will run on Cloudflare and can be connected to Claude Desktop or other MCP clients.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!isValid}
            className={`btn-primary ${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            Next: Build Tools →
          </button>
        </div>
      </form>
    </div>
  );
}