#!/bin/bash

echo "⚡ Quick Start - AdvisorConnect GenAI"
echo "====================================="

# Check if .env exists
if [ ! -f backend/.env ]; then
    echo "❌ Please run ./setup.sh first to initialize the project"
    exit 1
fi

# Check if OpenAI API key is set
if ! grep -q "OPENAI_API_KEY=sk-" backend/.env; then
    echo "⚠️  Please add your OpenAI API key to backend/.env"
    echo "   Example: OPENAI_API_KEY=sk-your-actual-key-here"
    exit 1
fi

echo "✅ Environment configured"

# Start backend
echo "🚀 Starting backend server..."
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend server..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Both servers are starting..."
echo ""
echo "🌐 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "📋 Demo Flow:"
echo "   1. Submit a query on the homepage"
echo "   2. Watch AI analysis and routing"
echo "   3. Select an advisor"
echo "   4. Use the collaborative workspace"
echo "   5. Provide feedback"
echo "   6. Check the dashboard"
echo ""
echo "🛑 To stop servers: Ctrl+C"

# Wait for user to stop
wait
