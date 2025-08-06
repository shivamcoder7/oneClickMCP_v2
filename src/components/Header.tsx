import React from 'react';

export function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚡</span>
              <h1 className="text-xl font-bold text-gray-900">
                OneClick MCP Builder
              </h1>
            </div>
            <span className="ml-3 px-2 py-1 text-xs font-medium bg-primary-50 text-primary-600 rounded-full">
              v1.0.0
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <a
              href="https://github.com/cloudflare/ai/tree/main/demos/remote-mcp-authless"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 text-sm font-medium"
            >
              📚 Template Docs
            </a>
            <a
              href="https://modelcontextprotocol.io/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 text-sm font-medium"
            >
              🔗 MCP Docs
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}