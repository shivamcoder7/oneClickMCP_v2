#!/bin/bash

echo "Starting OneClick MCP Builder..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start both frontend and backend
echo "Starting development servers..."
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:3001"
echo ""

npm start