#!/bin/bash
set -e

IMAGE="hkevinhbussiness/backend-app-mobile:latest"
TAG=$(git rev-parse --short HEAD)

echo "📁 Working directory:"
pwd

echo "📄 Checking Dockerfile..."
ls -la Dockerfile

echo "🔨 Building image..."

docker build \
  -f Dockerfile \
  -t "$IMAGE:$TAG" \
  -t "$IMAGE:latest" \
  .

echo "📤 Pushing image..."
docker push "$IMAGE:$TAG"
docker push "$IMAGE:latest"

echo "✅ Done"
