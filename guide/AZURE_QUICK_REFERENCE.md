# Quick Reference: Azure OpenAI + AWS Lambda

## 🎯 What You're Building

**Your API runs on AWS Lambda** and uses **Azure OpenAI** for sentiment analysis.

```
Architecture:
┌──────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│  Client  │────▶│ AWS API      │────▶│ AWS Lambda  │────▶│ Azure OpenAI │
│          │     │ Gateway      │     │ (Your Code) │     │   (GPT-4)    │
└──────────┘     └──────────────┘     └─────┬───────┘     └──────────────┘
                                            │
                                            ▼
                                      ┌──────────────┐
                                      │   AWS        │
                                      │  DynamoDB    │
                                      │ (100 reviews)│
                                      └──────────────┘
```

## 📋 Prerequisites

1. **Azure Account** → Get Azure OpenAI credentials
2. **AWS Account** → Deploy Lambda, API Gateway, DynamoDB
3. **Node.js 18+** → Run the code
4. **AWS CLI** → Deploy to AWS

## 🔑 Required Credentials

### From Azure (Azure Portal):
```
AZURE_OPENAI_API_KEY=abc123...           (32-char key)
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4-sentiment
```

### From AWS (IAM):
```
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
```

### Generate Yourself:
```bash
API_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
```

## 🚀 Deployment Steps

```bash
# 1. Create .env file
cat > .env << 'ENVEOF'
AZURE_OPENAI_API_KEY=your_azure_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4-sentiment
API_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
AWS_REGION=us-east-1
REVIEWS_TABLE=sentiment-analysis-api-reviews-dev
ENVEOF

# 2. Install dependencies
npm install

# 3. Deploy to AWS Lambda
npm run deploy:dev

# 4. Seed DynamoDB
npm run seed

# 5. Test
export API_ENDPOINT="YOUR_ENDPOINT_FROM_STEP_3"
export API_KEY="YOUR_KEY_FROM_ENV"
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "taste"}'
```
