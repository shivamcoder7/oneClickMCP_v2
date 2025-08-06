# OneClickMCP_V2

A web-based tool for building and deploying authless MCP (Model Context Protocol) servers on Cloudflare with an intuitive UI/UX.

## Project Overview

OneClickMCP Builder is a comprehensive web application that allows users to:
- Configure MCP server projects with a visual interface
- Build custom tools with parameter validation
- Deploy MCP servers to Cloudflare Workers with one click
- Get connection instructions for Claude Desktop and other MCP clients

The application uses the Cloudflare AI MCP template (https://github.com/cloudflare/ai/tree/main/demos/remote-mcp-authless) as the base for generated servers.

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
# Start frontend development server (port 3000)
npm run dev

# Start backend API server (port 3001) 
npm run server
```

Visit http://localhost:3000 to use the application.

## Architecture

### Frontend (React + TypeScript + Vite)
- **src/App.tsx** - Main application component with step-based workflow
- **src/components/** - UI components for each step:
  - ProjectConfig - Basic project configuration
  - ToolBuilder - Visual tool creation interface  
  - DeploymentPanel - Cloudflare deployment handling
  - ConnectionInstructions - MCP client setup guide
- **src/types.ts** - TypeScript definitions

### Backend (Node.js + Express)
- **server/index.js** - Express API server
- **server/services/deployment.js** - MCP server code generation and deployment logic

### Key Features
- Step-by-step wizard interface
- Visual tool parameter configuration
- Real-time deployment status
- Generated code download
- MCP client connection instructions

## Commands

- **Build**: `npm run build` - Build production frontend
- **Dev**: `npm run dev` - Start frontend development server  
- **Server**: `npm run server` - Start backend API server
- **Preview**: `npm run preview` - Preview production build

## Technology Stack

- **Frontend**: React, TypeScript, Vite, TailwindCSS
- **Backend**: Node.js, Express
- **Deployment Target**: Cloudflare Workers
- **MCP Template**: Cloudflare AI authless MCP server

## API Endpoints

- `POST /api/deploy` - Deploy MCP server to Cloudflare
- `POST /api/download` - Download generated MCP server code
- `GET /api/health` - Health check

## Notes

- The application generates complete MCP server projects based on user configuration
- Deployment currently simulates the Cloudflare deployment process  
- Real Cloudflare API integration would require API tokens and account configuration
- Generated servers follow the authless MCP pattern for easy client connections