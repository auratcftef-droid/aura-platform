#!/bin/bash

# Test Voice Simulation Start Endpoint
# This script tests the voice simulation start functionality

echo "🧪 Testing Voice Simulation Start..."
echo ""

# Check if backend is running
echo "1. Checking backend health..."
BACKEND_HEALTH=$(curl -s http://localhost:3001/api/health 2>&1)
if [[ $BACKEND_HEALTH == *"success"* ]] || [[ $BACKEND_HEALTH == *"ok"* ]]; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not responding. Make sure backend is running on port 3001"
    exit 1
fi

echo ""
echo "2. Testing voice simulation start endpoint..."
echo "   Note: You need a valid simulation ID and auth token"
echo ""
echo "Example command:"
echo "curl -X POST http://localhost:3001/api/voice-simulation/start/SIMULATION_ID \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -H 'Authorization: Bearer YOUR_TOKEN'"
echo ""
echo "To get a simulation ID, first book a simulation:"
echo "curl -X POST http://localhost:3001/api/voice-simulation/book \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -H 'Authorization: Bearer YOUR_TOKEN' \\"
echo "  -d '{\"bookingType\":\"AUTO\",\"preferredDates\":[\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"]}'"
echo ""

