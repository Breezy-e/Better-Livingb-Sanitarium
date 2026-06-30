#!/bin/bash

# Better Living Sanitarium - macOS / Linux Launcher
echo "========================================================"
echo "  BETTER LIVING SANITARIUM - LOCAL LAUNCHER (USB)"
echo "========================================================"
echo ""

# Check for Node.js
if ! command -v node &> /dev/null
then
    echo "[ERROR] Node.js is not installed on this system!"
    echo "To run this application 100% offline, Node.js is required."
    echo "Please install Node.js once. You can carry the installer on your USB from:"
    echo "https://nodejs.org/"
    echo ""
    read -p "Press enter to exit..."
    exit 1
fi

# Confirm distribution folder exists
if [ ! -d "dist" ]; then
    echo "[ERROR] Built distribution files ('dist' folder) not found!"
    echo "Please ensure you have copied the 'dist' folder onto your USB."
    echo ""
    read -p "Press enter to exit..."
    exit 1
fi

echo "[SUCCESS] Node.js detected."
echo "[INFO] Booting standalone physician console from USB..."
echo ""

node server-portable.js
