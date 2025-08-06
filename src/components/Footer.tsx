import React from 'react';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">OneClick MCP Builder</h3>
            <p className="text-sm text-gray-600">
              Build and deploy MCP servers with ease. No technical expertise required.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Resources</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a
                  href="https://modelcontextprotocol.io/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gray-900"
                >
                  MCP Documentation
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/cloudflare/ai/tree/main/demos/remote-mcp-authless"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gray-900"
                >
                  Template Source
                </a>
              </li>
              <li>
                <a
                  href="https://developers.cloudflare.com/workers/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gray-900"
                >
                  Cloudflare Workers
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Support</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  GitHub Issues
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Community Discord
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  Tutorials
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            © 2024 OneClick MCP Builder. Built with ❤️ for the MCP community.
          </p>
        </div>
      </div>
    </footer>
  );
}