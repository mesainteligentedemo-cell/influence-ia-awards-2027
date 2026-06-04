#!/bin/bash

# Health Check Testing Script
# Uso: ./scripts/test-health.sh [BASE_URL]

BASE_URL="${1:-http://localhost:3000}"
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}Health Check System — Test Suite${NC}\n"

# Test 1: Liveness Check
echo -e "${BLUE}[1] Testing GET /api/health (Liveness + Readiness)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/health")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" == "200" ] || [ "$HTTP_CODE" == "503" ]; then
    echo -e "${GREEN}✓ HTTP $HTTP_CODE${NC}"
    echo "$BODY" | jq '.' || echo "$BODY"
else
    echo -e "${RED}✗ HTTP $HTTP_CODE (expected 200 or 503)${NC}"
    echo "$BODY"
fi

echo ""

# Test 2: Monitor Status
echo -e "${BLUE}[2] Testing GET /api/health/monitor?action=status${NC}"
RESPONSE=$(curl -s "$BASE_URL/api/health/monitor?action=status")
echo "$RESPONSE" | jq '.'

echo ""

# Test 3: Start Monitor
echo -e "${BLUE}[3] Testing GET /api/health/monitor?action=start${NC}"
RESPONSE=$(curl -s "$BASE_URL/api/health/monitor?action=start&interval=10000&reportInterval=3600000")
echo "$RESPONSE" | jq '.'

echo ""

# Test 4: Wait 2 seconds and check monitor state
echo -e "${BLUE}[4] Waiting 2 seconds...${NC}"
sleep 2

echo -e "${BLUE}[5] Testing GET /api/health/monitor?action=status (after start)${NC}"
RESPONSE=$(curl -s "$BASE_URL/api/health/monitor?action=status")
echo "$RESPONSE" | jq '.'

echo ""

# Test 5: Parse individual services
echo -e "${BLUE}[6] Service Status Breakdown${NC}"
RESPONSE=$(curl -s "$BASE_URL/api/health")
echo "$RESPONSE" | jq -r '.checks[] | "  \(.service): \(.status) (\(.latency)ms)"'

echo ""

# Summary
echo -e "${BLUE}[7] Health Summary${NC}"
RESPONSE=$(curl -s "$BASE_URL/api/health")
echo "$RESPONSE" | jq '.summary'

echo ""
echo -e "${GREEN}Test suite complete!${NC}"
echo ""
echo -e "Next steps:"
echo "  - Monitor Slack channel for alerts"
echo "  - Test service failure scenarios (kill a service, re-run)"
echo "  - Check monitor status continuously"
