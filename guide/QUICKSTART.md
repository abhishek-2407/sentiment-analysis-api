# Quick Start Guide - 5 Minutes to Deployment

This is a streamlined guide to get the API running in 5 minutes (assuming AWS and OpenAI accounts are ready).

## ⚡ Prerequisites (2 minutes)

1. **Node.js 18+** installed
2. **AWS CLI** configured with credentials
3. **OpenAI API Key** with GPT-4 access

Check if you're ready:
```bash
node --version  # Should be v18+
aws sts get-caller-identity  # Should show your AWS account
```

## 🚀 Installation (1 minute)

```bash
# Navigate to project directory
cd ~/Learning/ABHISHEK

# Install dependencies
npm install
```

## ⚙️ Configuration (1 minute)

Create `.env` file:
```bash
# Copy example
cp .env.example .env

# Edit and add your keys (I was using AZURE OPENAI)
OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
API_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
AWS_REGION=us-east-1
REVIEWS_TABLE=sentiment-analysis-api-reviews-dev
```

Or create `.env` with one command:
```bash
cat > .env << EOF
OPENAI_API_KEY=sk-proj-YOUR_OPENAI_KEY_HERE
API_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
AWS_REGION=us-east-1
REVIEWS_TABLE=sentiment-analysis-api-reviews-dev
EOF
```

## 📤 Deploy (1 minute)

```bash
npm run deploy:dev
```

**Save the API endpoint URL from the output!**

## 📊 Seed Data (30 seconds)

```bash
npm run seed
```

## 🧪 Test (30 seconds)

```bash
# Set variables (use YOUR endpoint and API key from .env)
export API_ENDPOINT="https://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/dev"
export API_KEY="your-api-key-from-env-file"

# Test
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "taste"}'
```

Expected response:
```json
{
  "subject": "taste",
  "percentage": 80.0,
  "positiveReviewCount": 20,
  "totalReviews": 100,
  "analyzedAt": "2026-01-10T..."
}
```

## ✅ Done!


```bash
# Staff behavior
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "staff behavior"}'

# Cleanliness
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "cleanliness"}'

# Ambience
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "ambience"}'
```

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for detailed AWS configuration
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design

## 🧹 Cleanup

To remove all AWS resources:
```bash
npm run remove
```

---

**Need help?** Check CloudWatch logs:
```bash
npm run logs
```


