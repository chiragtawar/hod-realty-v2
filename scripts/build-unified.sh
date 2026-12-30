#!/bin/bash
set -e

# ==============================================================================
# HOD Realty — Unified Build Script
# Packages React 18 frontend into Spring Boot 3.3.4 static resources
# Result: Single deployable JAR running on port 8080
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
STATIC_RESOURCES_DIR="$BACKEND_DIR/src/main/resources/static"

echo "===================================================="
echo " Starting HOD Realty Unified Monolith Build"
echo " Project Root: $PROJECT_ROOT"
echo "===================================================="

# Step 1: Build Frontend
echo ""
echo ">> Step 1/3: Compiling React Vite Frontend..."
cd "$FRONTEND_DIR"
npm run build

# Step 2: Copy Frontend Dist to Backend Static Resources
echo ""
echo ">> Step 2/3: Bundling assets into Spring Boot static resources..."
rm -rf "$STATIC_RESOURCES_DIR"
mkdir -p "$STATIC_RESOURCES_DIR"
cp -r "$FRONTEND_DIR/dist/"* "$STATIC_RESOURCES_DIR/"

echo "Copied static assets to $STATIC_RESOURCES_DIR:"
ls -lh "$STATIC_RESOURCES_DIR"

# Step 3: Package Spring Boot Executable JAR
echo ""
echo ">> Step 3/3: Compiling Spring Boot Backend and Packaging Executable JAR..."
cd "$BACKEND_DIR"
mvn clean package -DskipTests=false

echo ""
echo "===================================================="
echo " BUILD SUCCESSFUL!"
echo " Executable JAR: $BACKEND_DIR/target/hod-realty-backend-1.0.0.jar"
echo " Run with: java -jar $BACKEND_DIR/target/hod-realty-backend-1.0.0.jar"
echo "===================================================="
