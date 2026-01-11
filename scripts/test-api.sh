#!/bin/bash

# Test Script for Sentiment Analysis API
# Usage: ./scripts/test-api.sh

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo -e "${RED}Error: .env file not found${NC}"
    exit 1
fi

# Check if API_ENDPOINT is set
if [ -z "$API_ENDPOINT" ]; then
    echo -e "${YELLOW}API_ENDPOINT not set in .env. Please set it first.${NC}"
    echo "Example: API_ENDPOINT=https://abc123.execute-api.us-east-1.amazonaws.com/dev"
    exit 1
fi

# Check if API_KEY is set
if [ -z "$API_KEY" ]; then
    echo -e "${RED}Error: API_KEY not set in .env${NC}"
    exit 1
fi

echo "================================================"
echo "  Sentiment Analysis API - Test Suite"
echo "================================================"
echo ""
echo "API Endpoint: $API_ENDPOINT"
echo "Testing with API Key: ${API_KEY:0:10}..."
echo ""

# Test counter
PASSED=0
FAILED=0

# Function to test an endpoint
test_api() {
    local test_name="$1"
    local subject="$2"
    local expected_status="$3"
    
    echo -e "${YELLOW}Testing: ${test_name}${NC}"
    
    response=$(curl -s -w "\n%{http_code}" -X POST "${API_ENDPOINT}/analyze" \
        -H "Content-Type: application/json" \
        -H "x-api-key: ${API_KEY}" \
        -d "{\"subject\": \"${subject}\"}")
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -eq "$expected_status" ]; then
        echo -e "${GREEN}✓ PASSED${NC} (Status: $http_code)"
        echo "Response: $body"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}✗ FAILED${NC} (Expected: $expected_status, Got: $http_code)"
        echo "Response: $body"
        FAILED=$((FAILED + 1))
    fi
    echo ""
}

# Test valid subjects
echo "=== Testing Valid Subjects ==="
echo ""

test_api "Taste Analysis" "taste" 200
sleep 2

test_api "Staff Behavior Analysis" "staff behavior" 200
sleep 2

test_api "Cleanliness Analysis" "cleanliness" 200
sleep 2

test_api "Ambience Analysis" "ambience" 200
sleep 2

test_api "Pricing Analysis" "pricing" 200
sleep 2

# Test invalid subject
echo "=== Testing Invalid Subject ==="
echo ""

test_api "Invalid Subject" "invalid_subject" 400

# Test missing API key
echo "=== Testing Authentication ==="
echo ""

echo -e "${YELLOW}Testing: Missing API Key${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "${API_ENDPOINT}/analyze" \
    -H "Content-Type: application/json" \
    -d '{"subject": "taste"}')

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 401 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (Status: $http_code)"
    echo "Response: $body"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗ FAILED${NC} (Expected: 401, Got: $http_code)"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
fi
echo ""

# Test invalid API key
echo -e "${YELLOW}Testing: Invalid API Key${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "${API_ENDPOINT}/analyze" \
    -H "Content-Type: application/json" \
    -H "x-api-key: invalid-key" \
    -d '{"subject": "taste"}')

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 401 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (Status: $http_code)"
    echo "Response: $body"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗ FAILED${NC} (Expected: 401, Got: $http_code)"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
fi
echo ""

# Test malformed JSON
echo "=== Testing Malformed JSON ==="
echo ""

echo -e "${YELLOW}Testing: Malformed JSON${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "${API_ENDPOINT}/analyze" \
    -H "Content-Type: application/json" \
    -H "x-api-key: ${API_KEY}" \
    -d '{invalid json}')

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 400 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (Status: $http_code)"
    echo "Response: $body"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗ FAILED${NC} (Expected: 400, Got: $http_code)"
    echo "Response: $body"
    FAILED=$((FAILED + 1))
fi
echo ""

# Summary
echo "================================================"
echo "  Test Results Summary"
echo "================================================"
echo -e "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed.${NC}"
    exit 1
fi


