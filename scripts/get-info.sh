#!/bin/bash

# Get deployment information
# Usage: ./scripts/get-info.sh

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "================================================"
echo "  Deployment Information"
echo "================================================"
echo ""

# Load environment
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Get CloudFormation stack info
STAGE=${1:-dev}
STACK_NAME="sentiment-analysis-api-${STAGE}"
REGION=${AWS_REGION:-us-east-1}

echo -e "${BLUE}Stack Name:${NC} $STACK_NAME"
echo -e "${BLUE}Region:${NC} $REGION"
echo ""

# Check if stack exists
if aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" &>/dev/null; then
    echo -e "${GREEN}✓ Stack exists and is deployed${NC}"
    echo ""
    
    # Get outputs
    echo -e "${YELLOW}Stack Outputs:${NC}"
    aws cloudformation describe-stacks \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --query 'Stacks[0].Outputs' \
        --output table
    
    echo ""
    
    # Get API endpoint
    API_ENDPOINT=$(aws cloudformation describe-stacks \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
        --output text 2>/dev/null)
    
    if [ -n "$API_ENDPOINT" ]; then
        echo -e "${YELLOW}API Endpoint:${NC}"
        echo "$API_ENDPOINT/analyze"
        echo ""
    fi
    
    # Get DynamoDB table info
    TABLE_NAME="${REVIEWS_TABLE:-sentiment-analysis-api-reviews-${STAGE}}"
    echo -e "${YELLOW}DynamoDB Table:${NC}"
    echo "Name: $TABLE_NAME"
    
    # Get item count
    ITEM_COUNT=$(aws dynamodb scan \
        --table-name "$TABLE_NAME" \
        --select "COUNT" \
        --region "$REGION" \
        --query 'Count' \
        --output text 2>/dev/null || echo "N/A")
    
    echo "Item Count: $ITEM_COUNT"
    echo ""
    
    # Get Lambda function info
    FUNCTION_NAME="sentiment-analysis-api-${STAGE}-analyzeReviews"
    echo -e "${YELLOW}Lambda Function:${NC}"
    echo "Name: $FUNCTION_NAME"
    
    LAMBDA_INFO=$(aws lambda get-function \
        --function-name "$FUNCTION_NAME" \
        --region "$REGION" 2>/dev/null)
    
    if [ $? -eq 0 ]; then
        RUNTIME=$(echo "$LAMBDA_INFO" | jq -r '.Configuration.Runtime')
        MEMORY=$(echo "$LAMBDA_INFO" | jq -r '.Configuration.MemorySize')
        TIMEOUT=$(echo "$LAMBDA_INFO" | jq -r '.Configuration.Timeout')
        LAST_MODIFIED=$(echo "$LAMBDA_INFO" | jq -r '.Configuration.LastModified')
        
        echo "Runtime: $RUNTIME"
        echo "Memory: ${MEMORY} MB"
        echo "Timeout: ${TIMEOUT} seconds"
        echo "Last Modified: $LAST_MODIFIED"
    fi
    echo ""
    
    # Get recent invocations
    echo -e "${YELLOW}Recent Lambda Metrics (Last 1 hour):${NC}"
    
    END_TIME=$(date -u +%Y-%m-%dT%H:%M:%S)
    START_TIME=$(date -u -v-1H +%Y-%m-%dT%H:%M:%S 2>/dev/null || date -u -d '1 hour ago' +%Y-%m-%dT%H:%M:%S)
    
    INVOCATIONS=$(aws cloudwatch get-metric-statistics \
        --namespace AWS/Lambda \
        --metric-name Invocations \
        --dimensions Name=FunctionName,Value="$FUNCTION_NAME" \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --period 3600 \
        --statistics Sum \
        --region "$REGION" \
        --query 'Datapoints[0].Sum' \
        --output text 2>/dev/null || echo "0")
    
    ERRORS=$(aws cloudwatch get-metric-statistics \
        --namespace AWS/Lambda \
        --metric-name Errors \
        --dimensions Name=FunctionName,Value="$FUNCTION_NAME" \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --period 3600 \
        --statistics Sum \
        --region "$REGION" \
        --query 'Datapoints[0].Sum' \
        --output text 2>/dev/null || echo "0")
    
    echo "Invocations: ${INVOCATIONS:-0}"
    echo "Errors: ${ERRORS:-0}"
    echo ""
    
    # Usage example
    echo -e "${YELLOW}Usage Example:${NC}"
    echo "curl -X POST \"${API_ENDPOINT}/analyze\" \\"
    echo "  -H \"Content-Type: application/json\" \\"
    echo "  -H \"x-api-key: YOUR_API_KEY\" \\"
    echo "  -d '{\"subject\": \"taste\"}'"
    echo ""
    
else
    echo -e "${YELLOW}Stack not found or not deployed yet.${NC}"
    echo "Deploy with: npm run deploy:${STAGE}"
    exit 1
fi


