#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
JAR_PATH="$PROJECT_ROOT/backend/target/hod-realty-backend-1.0.0.jar"
APP_PORT="${PORT:-8080}"

# Check if MongoDB is running; if not, launch it as daemon
if ! mongosh --eval "db.adminCommand('ping')" >/dev/null 2>&1; then
    echo ">> Starting MongoDB daemon..."
    mkdir -p ~/.local/mongodb/data ~/.local/mongodb/log
    mongod --dbpath ~/.local/mongodb/data --logpath ~/.local/mongodb/log/mongod.log --fork
else
    echo ">> MongoDB is already active."
fi

# Verify JAR exists
if [ ! -f "$JAR_PATH" ]; then
    echo ">> JAR not found at $JAR_PATH. Running build..."
    bash "$SCRIPT_DIR/build-unified.sh"
fi

# If port is already in use by an existing instance, free it
EXISTING_PID=$(lsof -ti :"$APP_PORT" 2>/dev/null || true)
if [ -n "$EXISTING_PID" ]; then
    echo ">> Port $APP_PORT is in use by PID(s): $EXISTING_PID. Stopping previous instance..."
    kill -9 $EXISTING_PID 2>/dev/null || true
    sleep 1
fi

echo ">> Starting HOD Realty unified application on port $APP_PORT..."
echo ">> URL: http://localhost:$APP_PORT"
echo ">> Swagger UI: http://localhost:$APP_PORT/swagger-ui/index.html"
echo ""

PORT="$APP_PORT" java -jar "$JAR_PATH" --server.port="$APP_PORT"
