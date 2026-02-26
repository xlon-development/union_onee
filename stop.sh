#!/bin/bash

echo "============================================"
echo "  ONEE 2026 - Stopping Services"
echo "============================================"
echo

# Check for environment argument
ENV="dev"
if [ "$1" = "prod" ] || [ "$1" = "production" ]; then
    ENV="prod"
fi

if [ "$ENV" = "prod" ]; then
    echo "[INFO] Stopping PRODUCTION environment..."
    docker-compose -f docker-compose.prod.yml down
else
    echo "[INFO] Stopping DEVELOPMENT environment..."
    docker-compose down
fi

if [ $? -eq 0 ]; then
    echo
    echo "============================================"
    echo "  Services stopped successfully!"
    echo "============================================"
else
    echo
    echo "[ERROR] Failed to stop services. Check the logs above."
    exit 1
fi
