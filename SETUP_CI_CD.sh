#!/bin/bash

# CI/CD Setup Script for INFLUENCE-IA-AWARDS-2027
# Purpose: Configure GitHub secrets and validate CI/CD setup
# Usage: ./SETUP_CI_CD.sh

set -e

echo "=========================================="
echo "CI/CD Setup — INFLUENCE-IA-AWARDS-2027"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
  echo -e "${RED}❌ GitHub CLI not found${NC}"
  echo "Install from: https://cli.github.com/"
  exit 1
fi

echo -e "${GREEN}✅ GitHub CLI found${NC}"
echo ""

# Get repository info
REPO_URL=$(git config --get remote.origin.url)
REPO_OWNER=$(echo $REPO_URL | sed 's/.*[:/]\([^/]*\)\/\([^/]*\)\.git/\1/')
REPO_NAME=$(echo $REPO_URL | sed 's/.*[:/]\([^/]*\)\/\([^/]*\)\.git/\2/')

echo "Repository: $REPO_OWNER/$REPO_NAME"
echo ""

# Function to set secret
set_secret() {
  local secret_name=$1
  local secret_desc=$2

  echo -n "Enter $secret_desc: "
  read -s secret_value
  echo ""

  if [ -z "$secret_value" ]; then
    echo -e "${YELLOW}⚠️  Skipping $secret_name (empty value)${NC}"
    return
  fi

  gh secret set "$secret_name" --repo "$REPO_OWNER/$REPO_NAME" --body "$secret_value"
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ $secret_name set${NC}"
  else
    echo -e "${RED}❌ Failed to set $secret_name${NC}"
  fi
  echo ""
}

echo "=== Setting GitHub Secrets ==="
echo ""
echo "1. Vercel Integration"
set_secret "VERCEL_TOKEN" "Vercel Token (from https://vercel.com/account/tokens)"
set_secret "VERCEL_ORG_ID" "Vercel Organization ID"
set_secret "VERCEL_PROJECT_ID_INFLUENCE" "Vercel Project ID for INFLUENCE-IA-AWARDS-2027"

echo ""
echo "2. API Keys (Optional)"
echo ""

read -p "Configure ElevenLabs API key? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  set_secret "ELEVENLABS_API_KEY" "ElevenLabs API Key"
fi

read -p "Configure OpenRouter API key? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  set_secret "OPENROUTER_API_KEY" "OpenRouter API Key"
fi

read -p "Configure Slack webhook? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  set_secret "SLACK_WEBHOOK_URL" "Slack Webhook URL"
fi

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Push to main: git push origin main"
echo "2. Check GitHub Actions: https://github.com/$REPO_OWNER/$REPO_NAME/actions"
echo "3. Verify deployment on Vercel"
echo ""
