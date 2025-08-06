import React, { useState } from 'react';
import { Tool, ToolParameter } from '../types';

interface ToolBuilderProps {
  tools: Tool[];
  onAddTool: (tool: Tool) => void;
  onUpdateTool: (index: number, tool: Tool) => void;
  onRemoveTool: (index: number) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ToolBuilder({ tools, onAddTool, onUpdateTool, onRemoveTool, onNext, onBack }: ToolBuilderProps) {
  const [isAddingTool, setIsAddingTool] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [currentTool, setCurrentTool] = useState<Tool>({
    name: '',
    description: '',
    parameters: [],
    implementation: ''
  });

  const resetCurrentTool = () => {
    setCurrentTool({
      name: '',
      description: '',
      parameters: [],
      implementation: ''
    });
  };

  const handleSaveTool = () => {
    if (editingIndex !== null) {
      onUpdateTool(editingIndex, currentTool);
      setEditingIndex(null);
    } else {
      onAddTool(currentTool);
      setIsAddingTool(false);
    }
    resetCurrentTool();
  };

  const handleEditTool = (index: number) => {
    setCurrentTool(tools[index]);
    setEditingIndex(index);
    setIsAddingTool(true);
  };

  const handleCancelEdit = () => {
    setIsAddingTool(false);
    setEditingIndex(null);
    resetCurrentTool();
  };

  const addParameter = () => {
    setCurrentTool(prev => ({
      ...prev,
      parameters: [...prev.parameters, {
        name: '',
        type: 'string',
        description: '',
        required: true
      }]
    }));
  };

  const updateParameter = (index: number, updates: Partial<ToolParameter>) => {
    setCurrentTool(prev => ({
      ...prev,
      parameters: prev.parameters.map((param, i) => 
        i === index ? { ...param, ...updates } : param
      )
    }));
  };

  const removeParameter = (index: number) => {
    setCurrentTool(prev => ({
      ...prev,
      parameters: prev.parameters.filter((_, i) => i !== index)
    }));
  };

  const generateImplementation = () => {
    const paramSchema = currentTool.parameters.length > 0 
      ? `{\n${currentTool.parameters.map(p => `      ${p.name}: z.${p.type}()${p.required ? '' : '.optional()'}${p.description ? `.describe("${p.description}")` : ''}`).join(',\n')}\n    }`
      : '{}';
    
    const implementation = `// Implementation for ${currentTool.name}
// Parameters will be validated according to the schema below
async (params) => {
  try {
    // Your tool logic here
    ${currentTool.parameters.map(p => `// ${p.name}: ${p.type}${p.required ? ' (required)' : ' (optional)'} - ${p.description}`).join('\n    ')}
    
    // Example implementation:
    return {
      content: [
        {
          type: "text",
          text: \`Tool ${currentTool.name} executed successfully with parameters: \${JSON.stringify(params)}\`
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text", 
          text: \`Error: \${error.message}\`
        }
      ],
      isError: true
    };
  }
}`;

    setCurrentTool(prev => ({ ...prev, implementation }));
  };

  if (isAddingTool) {
    return (
      <div className="card">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {editingIndex !== null ? 'Edit Tool' : 'Add New Tool'}
          </h2>
          <p className="text-gray-600">
            Define a tool that your MCP server will provide to AI clients.
          </p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tool Name *
              </label>
              <input
                type="text"
                value={currentTool.name}
                onChange={(e) => setCurrentTool(prev => ({ ...prev, name: e.target.value }))}
                placeholder="calculate, search, analyze..."
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <input
                type="text"
                value={currentTool.description}
                onChange={(e) => setCurrentTool(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What does this tool do?"
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Parameters
              </label>
              <button
                type="button"
                onClick={addParameter}
                className="btn-secondary text-sm"
              >
                + Add Parameter
              </button>
            </div>

            <div className="space-y-4">
              {currentTool.parameters.map((param, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
                      <input
                        type="text"
                        value={param.name}
                        onChange={(e) => updateParameter(index, { name: e.target.value })}
                        className="input-field text-sm"
                        placeholder="param_name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                      <select
                        value={param.type}
                        onChange={(e) => updateParameter(index, { type: e.target.value as any })}
                        className="input-field text-sm"
                      >
                        <option value="string">String</option>
                        <option value="number">Number</option>
                        <option value="boolean">Boolean</option>
                        <option value="array">Array</option>
                        <option value="object">Object</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Required</label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={param.required}
                          onChange={(e) => updateParameter(index, { required: e.target.checked })}
                          className="mr-2"
                        />
                        <span className="text-sm">Required</span>
                      </label>
                    </div>
                    
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeParameter(index)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                    <input
                      type="text"
                      value={param.description}
                      onChange={(e) => updateParameter(index, { description: e.target.value })}
                      className="input-field text-sm"
                      placeholder="Describe this parameter..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Implementation
              </label>
              <button
                type="button"
                onClick={generateImplementation}
                className="btn-secondary text-sm"
              >
                🤖 Generate Template
              </button>
            </div>
            <textarea
              value={currentTool.implementation}
              onChange={(e) => setCurrentTool(prev => ({ ...prev, implementation: e.target.value }))}
              placeholder="// Your tool implementation here..."
              rows={12}
              className="input-field font-mono text-sm"
              required
            />
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="btn-secondary"
            >
              Cancel
            </button>
            
            <button
              type="button"
              onClick={handleSaveTool}
              disabled={!currentTool.name || !currentTool.description}
              className={`btn-primary ${!currentTool.name || !currentTool.description ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {editingIndex !== null ? 'Update Tool' : 'Save Tool'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Build Tools</h2>
            <p className="text-gray-600">
              Create the tools that your MCP server will provide. Each tool can accept parameters and return results.
            </p>
          </div>
          
          <button
            onClick={() => setIsAddingTool(true)}
            className="btn-primary"
          >
            + Add Tool
          </button>
        </div>

        {tools.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛠️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tools yet</h3>
            <p className="text-gray-500 mb-6">
              Add your first tool to get started. Tools are functions that AI clients can call.
            </p>
            <button
              onClick={() => setIsAddingTool(true)}
              className="btn-primary"
            >
              Create Your First Tool
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tools.map((tool, index) => (
              <div key={index} className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{tool.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{tool.description}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditTool(index)}
                      className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onRemoveTool(index)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="text-sm text-gray-500">
                  <span className="font-medium">{tool.parameters.length}</span> parameters
                  {tool.parameters.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {tool.parameters.slice(0, 3).map((param, pIndex) => (
                        <div key={pIndex} className="flex items-center text-xs">
                          <span className="w-2 h-2 bg-gray-300 rounded-full mr-2"></span>
                          <span className="font-mono">{param.name}</span>
                          <span className="mx-1">:</span>
                          <span className="text-gray-400">{param.type}</span>
                          {param.required && <span className="text-red-500 ml-1">*</span>}
                        </div>
                      ))}
                      {tool.parameters.length > 3 && (
                        <div className="text-xs text-gray-400">
                          +{tool.parameters.length - 3} more...
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tools.length > 0 && (
          <div className="flex justify-between mt-8">
            <button
              onClick={onBack}
              className="btn-secondary"
            >
              ← Back to Config
            </button>
            
            <button
              onClick={onNext}
              className="btn-primary"
            >
              Next: Deploy Server →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}