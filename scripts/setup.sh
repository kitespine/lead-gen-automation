#!/bin/bash

# Lead Gen Automation Setup Script

echo "🚀 Setting up Lead Generation Automation..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16.9.0 or higher."
    exit 1
fi

echo "✅ Node.js $(node --version) found"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm $(npm --version) found"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Copy .env.example to .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "ℹ️  .env file already exists"
fi

# Create logs directory if it doesn't exist
mkdir -p logs

echo ""
echo "✨ Setup complete! Next steps:"
echo ""
echo "1. Edit .env file with your configuration"
echo "2. Run 'npm run dev' to start development"
echo "3. Create custom scrapers in src/scrapers/"
echo "4. Check CLAUDE.md for architecture details"
echo ""
echo "Happy scraping! 🎯"
