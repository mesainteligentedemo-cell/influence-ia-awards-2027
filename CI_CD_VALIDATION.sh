#!/bin/bash

# CI/CD Validation Script
# Purpose: Validate that all CI/CD components are properly configured
# Usage: ./CI_CD_VALIDATION.sh

set -e

echo "=========================================="
echo "CI/CD Validation — INFLUENCE-IA-AWARDS-2027"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

passed=0
failed=0

# Check function
check() {
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ $1${NC}"
    ((passed++))
  else
    echo -e "${RED}❌ $1${NC}"
    ((failed++))
  fi
}

# 1. Check GitHub workflow file
echo "1. Checking GitHub Workflow..."
test -f .github/workflows/ci.yaml
check "Workflow file exists"

# 2. Check package.json scripts
echo ""
echo "2. Checking package.json scripts..."
grep -q '"lint"' package.json
check "lint script exists"

grep -q '"build"' package.json
check "build script exists"

# 3. Check Node.js version
echo ""
echo "3. Checking Node.js..."
node --version
check "Node.js is installed"

npm --version
check "npm is installed"

# 4. Check dependencies
echo ""
echo "4. Checking dependencies..."
test -d node_modules
check "node_modules directory exists"

test -f package-lock.json
check "package-lock.json exists"

# 5. Test lint
echo ""
echo "5. Running lint check..."
npm run lint > /dev/null 2>&1
check "npm run lint passes"

# 6. Test TypeScript
echo ""
echo "6. Running TypeScript check..."
npx tsc --noEmit > /dev/null 2>&1
check "TypeScript compilation passes"

# 7. Test build
echo ""
echo "7. Running build..."
npm run build > /dev/null 2>&1
check "npm run build passes"

# 8. Check Vercel config
echo ""
echo "8. Checking Vercel config..."
test -d .vercel
check ".vercel directory exists"

# 9. Summary
echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="
echo -e "${GREEN}Passed: $passed${NC}"
echo -e "${RED}Failed: $failed${NC}"
echo ""

if [ $failed -eq 0 ]; then
  echo -e "${GREEN}✅ All checks passed!${NC}"
  echo ""
  echo "Next steps:"
  echo "1. Configure GitHub Secrets (VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID_INFLUENCE)"
  echo "2. Push to main to trigger the workflow"
  echo "3. Check GitHub Actions > Workflows for execution status"
  echo "4. Verify deployment on Vercel"
  exit 0
else
  echo -e "${RED}❌ Some checks failed. Please fix the issues above.${NC}"
  exit 1
fi
