#!/bin/bash

# View Lambda logs in real-time
# Usage: ./scripts/view-logs.sh [stage]

set -e

STAGE=${1:-dev}
FUNCTION_NAME="sentiment-analysis-api-${STAGE}-analyzeReviews"
REGION=${AWS_REGION:-us-east-1}

echo "Viewing logs for: $FUNCTION_NAME"
echo "Press Ctrl+C to stop"
echo ""

aws logs tail "/aws/lambda/$FUNCTION_NAME" \
    --follow \
    --region "$REGION" \
    --format short


