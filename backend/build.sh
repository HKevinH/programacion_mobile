#!/bin/bash
set -e

IMAGE="hkevinhbussiness/backend-app-mobile"
TAG=$(git rev-parse --short HEAD)

echo "📁 Working directory:"
pwd

echo "📄 Checking Dockerfile..."
ls -la Dockerfile

echo "🔨 Building image..."

docker build \
  --pull \
  --no-cache \
  -f Dockerfile \
  -t "$IMAGE:latest" \
  -t "$IMAGE:$TAG" \
  .

echo "📤 Pushing image..."
docker push "$IMAGE:latest"
docker push "$IMAGE:$TAG"

echo "✅ Done"
