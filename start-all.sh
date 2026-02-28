#!/bin/bash

# Kill any existing processes to free up ports
echo "Cleaning up existing node processes to prevent port conflicts..."
pkill -f "next dev" || true
pkill -f "next start" || true
pkill -f "node dist/server.js" || true
sleep 2

echo "Starting Backend (Listening on port 3003)..."
cd backend
npm run start > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo "Starting Student App (Listening on port 3000)..."
cd student-app
npm run start > ../student-app.log 2>&1 &
STUDENT_PID=$!
cd ..

echo "Starting Admin App (Listening on port 3001)..."
cd admin-app
npm run start -- -p 3001 > ../admin-app.log 2>&1 &
ADMIN_PID=$!
cd ..

echo "Starting Manager App (Listening on port 3002)..."
cd manager-app
npm run start -- -p 3002 > ../manager-app.log 2>&1 &
MANAGER_PID=$!
cd ..

echo ""
echo "======================================================="
echo "✅ All 4 Services Successfully Started in the Background!"
echo "======================================================="
echo "🎯 Student Frontend : http://localhost:3000"
echo "🎯 Admin Frontend   : http://localhost:3001"
echo "🎯 Manager Frontend : http://localhost:3002"
echo "🎯 Backend API      : http://localhost:3003"
echo "======================================================="
echo ""
echo "Logs are being written to file: backend.log, student-app.log, admin-app.log, manager-app.log"
echo "To view logs live, open a terminal and use: tail -f <logfile>"
echo ""
echo "Press Ctrl+C to stop all services."

trap "echo 'Stopping all services...'; kill $BACKEND_PID $STUDENT_PID $ADMIN_PID $MANAGER_PID; exit" INT TERM

wait
