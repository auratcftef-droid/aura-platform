#!/bin/bash
set -e

APP_NAME=$1
REPO_URL=$2

if [ -z "$APP_NAME" ] || [ -z "$REPO_URL" ]; then
  echo "Usage: $0 <app-folder-name> <repo-url>"
  exit 1
fi

echo "Starting Vercel Production Install for $APP_NAME..."

if [ -z "$GITHUB_TOKEN" ]; then
  echo "ERROR: GITHUB_TOKEN environment variable is missing in Vercel!"
  exit 1
fi

# Ensure we are in the correct place
# If we are inside the app folder (Root Directory), we might need to stay there 
# but the script will clone into a temp folder and copy over.

echo "Forcing clone of $APP_NAME code..."
# Use the token in the URL for authentication
AUTH_URL=$(echo $REPO_URL | sed "s/https:\/\//https:\/\/${GITHUB_TOKEN}@/")

# Clone into a temp folder
git clone "$AUTH_URL" temp_src
cp -r temp_src/* .
cp -r temp_src/.[!.]* . 2>/dev/null || true # Copy hidden files too
rm -rf temp_src

echo "Installing dependencies..."
npm install

echo "Installation complete for $APP_NAME!"
