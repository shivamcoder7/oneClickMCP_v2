# OneClick MCP Builder ⚡

A powerful web-based tool for building and deploying authless MCP (Model Context Protocol) servers on Cloudflare with an intuitive, step-by-step interface.

![OneClick MCP Builder](https://img.shields.io/badge/MCP-Builder-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-orange?style=flat-square)

## 🎯 What is this?

OneClick MCP Builder simplifies the process of creating and deploying MCP servers that can be used with AI clients like Claude Desktop. With a visual interface, you can:

- **Configure** your MCP server with a user-friendly form
- **Design tools** visually with parameter validation
- **Deploy instantly** to Cloudflare Workers with one click  
- **Connect easily** to Claude Desktop and other MCP clients

## 🚀 Features

### ⚙️ Visual Configuration
- Project setup with name, description, and version
- Intuitive form-based configuration
- Real-time validation and feedback

### 🛠️ Visual Tool Builder
- Create custom tools with drag-and-drop ease
- Define parameters with types (string, number, boolean, array, object)
- Auto-generate implementation templates
- Real-time parameter validation

### 🌐 One-Click Deployment  
- Deploy directly to Cloudflare Workers
- Real-time deployment status and logs
- Automatic URL generation and management
- No manual Cloudflare configuration required

### 🔗 Easy Integration
- Step-by-step connection instructions
- Auto-generated configuration for Claude Desktop
- Copy-paste ready JSON configurations
- Test endpoints and validation

## 🏗️ Architecture

```
OneClick MCP Builder/
├── Frontend (React + TypeScript + Vite)
│   ├── Step-by-step wizard interface
│   ├── Visual tool configuration
│   ├── Real-time deployment tracking
│   └── Connection instruction generator
│
├── Backend (Node.js + Express)
│   ├── MCP server code generation
│   ├── Cloudflare deployment API
│   └── Template processing engine
│
└── Generated MCP Servers
    ├── Based on Cloudflare AI template
    ├── TypeScript + Zod validation
    └── Authless connection pattern
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd OneClickMCP_V2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development servers**
   ```bash
   # Terminal 1: Start frontend (port 3000)
   npm run dev
   
   # Terminal 2: Start backend API (port 3001)  
   npm run server
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

## 🎮 Usage

### Step 1: Configure Your Project
- Enter your MCP server name (will become the Cloudflare Worker name)
- Add a description explaining what your server does
- Set the version (defaults to 1.0.0)

### Step 2: Build Your Tools  
- Click "Add Tool" to create custom functions
- Define tool name and description
- Add parameters with types and validation rules
- Write or auto-generate implementation code

### Step 3: Deploy to Cloudflare
- Review your project summary
- Click "Deploy Now" for instant deployment
- Monitor real-time build and deployment logs
- Get your live server URL

### Step 4: Connect to Claude Desktop
- Follow the step-by-step connection guide
- Copy the auto-generated configuration
- Add to your `claude_desktop_config.json`
- Restart Claude Desktop to connect

## 🔧 API Reference

### Deployment Endpoint
```http
POST /api/deploy
Content-Type: application/json

{
  "projectData": {
    "name": "my-mcp-server",
    "description": "A powerful MCP server",
    "version": "1.0.0", 
    "tools": [...]
  },
  "cloudflareConfig": {
    "apiToken": "optional-token",
    "accountId": "optional-account-id"
  }
}
```

### Download Generated Code
```http  
POST /api/download
Content-Type: application/json

{
  "projectData": { ... }
}
```

### Health Check
```http
GET /api/health
```

## 🎨 Technology Stack

### Frontend
- **React 18** - UI framework with hooks and modern patterns
- **TypeScript** - Type safety and developer experience
- **Vite** - Fast build tool and development server
- **TailwindCSS** - Utility-first CSS framework
- **Headless UI** - Accessible UI components

### Backend  
- **Node.js** - JavaScript runtime
- **Express** - Web application framework
- **JSZip** - Archive generation for downloads

### Deployment Target
- **Cloudflare Workers** - Serverless compute platform
- **Durable Objects** - Stateful serverless objects
- **TypeScript** - Type-safe server implementation

## 🔍 Example Generated Server

The tool generates complete MCP server projects like this:

```typescript
// Generated src/index.ts
import { McpAgent } from "agents";
import { z } from "zod";

class MyMCPServer extends McpAgent {
  constructor() {
    super("my-server", "My awesome MCP server");
  }

  async init() {
    // Auto-generated tool implementations
    this.server.tool("calculate", {
      description: "Perform mathematical calculations",
      inputSchema: {
        type: "object",
        properties: {
          expression: z.string().describe("Math expression to evaluate"),
          precision: z.number().optional().describe("Decimal precision")
        }
      }
    }, async (params) => {
      // Your custom implementation here
      return {
        content: [{
          type: "text",
          text: `Result: ${eval(params.expression)}`
        }]
      };
    });
  }
}
```

## 🤝 Contributing

Contributions are welcome! Here are some ways you can help:

- 🐛 Report bugs and issues
- 💡 Suggest new features
- 📚 Improve documentation  
- 🔧 Submit pull requests

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit with clear messages: `git commit -m 'Add amazing feature'`
5. Push to your branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Cloudflare AI Team](https://github.com/cloudflare/ai) for the MCP server template
- [Anthropic](https://anthropic.com) for the Model Context Protocol
- [MCP Community](https://modelcontextprotocol.io) for the amazing ecosystem

## 📞 Support

- 📚 [MCP Documentation](https://modelcontextprotocol.io/docs)
- 🔗 [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- 💬 [GitHub Issues](https://github.com/your-repo/issues) for bug reports
- 📧 Contact the maintainers for questions

---

**Built with ❤️ for the MCP community**