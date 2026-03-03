#!/bin/bash
set -e

APP_NAME=$1
REPO_URL=$2

if [ -z "$APP_NAME" ] || [ -z "$REPO_URL" ]; then
  echo "Usage: $0 <app-folder-name> <repo-url>"
  exit 1
fi

echo "Starting Vercel Production Deployment for $APP_NAME..."

if [ -z "$GITHUB_TOKEN" ]; then
  echo "ERROR: GITHUB_TOKEN environment variable is missing in Vercel!"
  exit 1
fi

echo "Ensuring shared packages are available..."
# We assume we are in the app directory (due to Root Directory setting)
# The root packages should be available at ../packages
if [ -d "../packages" ]; then
  echo "Found shared packages in root. Copying to local app directory..."
  cp -r ../packages .
else
  echo "WARNING: Root packages not found at ../packages. Trying manual clone..."
  # Fallback: clone from platform if missing
  git clone https://${GITHUB_TOKEN}@github.com/auratcftef-droid/aura-platform.git temp_root
  cp -r temp_root/packages .
  rm -rf temp_root
fi

echo "Forcing clone of $APP_NAME code..."
AUTH_URL=$(echo $REPO_URL | sed "s/https:\/\//https:\/\/${GITHUB_TOKEN}@/")
git clone "$AUTH_URL" temp_src
cp -r temp_src/* .
cp -r temp_src/.[!.]* . 2>/dev/null || true
rm -rf temp_src

echo "Installing dependencies..."
npm install

echo "Running Build..."
npm run build

echo "Deployment preparation complete for $APP_NAME!"
