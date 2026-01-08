#!/bin/bash
# Ensure we are in the project directory relative to this script
cd "$(dirname "$0")" || exit

echo "Starting Linear Transformation Visualizer..."
# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the dev server and open browser
npm run dev -- --open
