#!/bin/bash

echo "🧪 Testing Voice Simulation with Azure OpenAI..."
echo ""

# Check backend
echo "1. Checking backend..."
HEALTH=$(curl -s http://localhost:3001/api/health)
if [[ $HEALTH == *"healthy"* ]]; then
    echo "✅ Backend is running"
else
    echo "❌ Backend not responding"
    exit 1
fi

echo ""
echo "2. Checking Azure OpenAI configuration in code..."
echo "   Looking for Azure config in vapiService.ts..."
grep -A 5 "Azure OpenAI" src/services/vapiService.ts | head -10

echo ""
echo "3. To test simulation start, you need:"
echo "   - A valid user token"
echo "   - A simulation ID"
echo ""
echo "   Example:"
echo "   curl -X POST http://localhost:3001/api/voice-simulation/start/SIMULATION_ID \\"
echo "     -H 'Authorization: Bearer YOUR_TOKEN'"
echo ""

