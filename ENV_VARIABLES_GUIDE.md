# Environment Variables Guide

## 📋 Complete .env File Template

Create a file named `.env` in the project root with these variables:

```env
# ==========================================
# AZURE OPENAI CONFIGURATION (Required)
# ==========================================

AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4-sentiment
AZURE_OPENAI_VERSION = "2024-10-01-preview"


# ==========================================
# API AUTHENTICATION (Required)
# ==========================================

API_KEY=your_custom_api_key_here

# ==========================================
# AWS CONFIGURATION (Required)
# ==========================================

AWS_REGION=us-east-1
AWS_PROFILE=default
REVIEWS_TABLE=sentiment-analysis-api-reviews-dev

# ==========================================
# OPTIONAL (Only for testing scripts)
# ==========================================

API_ENDPOINT=https://your-api-gateway-url/dev
```