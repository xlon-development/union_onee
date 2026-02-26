#!/bin/bash

echo "============================================"
echo "  ONEE 2026 - Starting Services"
echo "============================================"
echo

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "[ERROR] Docker is not running. Please start Docker first."
    exit 1
fi

# Check for environment argument
ENV="dev"
if [ "$1" = "prod" ] || [ "$1" = "production" ]; then
    ENV="prod"
fi

if [ "$ENV" = "prod" ]; then
    echo "[INFO] Starting PRODUCTION environment..."
    docker-compose -f docker-compose.prod.yml up -d
else
    echo "[INFO] Starting DEVELOPMENT environment..."
    docker-compose up -d
fi

if [ $? -eq 0 ]; then
    echo
    echo "============================================"
    echo "  Services started successfully!"
    echo "============================================"
    echo
    if [ "$ENV" = "dev" ]; then
        echo "  PostgreSQL:  localhost:5452"
        echo "  Redis:       localhost:6399"
        echo "  MinIO:       localhost:9020 (API)"
        echo "  MinIO:       localhost:9021 (Console)"
        echo "  Prometheus:  localhost:9110"
        echo "  Grafana:     localhost:3022"
    else
        echo "  HAProxy:     localhost:80 / localhost:443"
        echo "  Stats:       localhost:8404"
    fi
    echo
    echo "  Run 'docker-compose ps' to see container status"
    echo "============================================"
else
    echo
    echo "[ERROR] Failed to start services. Check the logs above."
    exit 1
fi
