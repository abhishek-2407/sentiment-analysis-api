# Serverless Sentiment Analysis API

A serverless REST API built on AWS that performs sentiment analysis on food outlet reviews using OpenAI's GPT-4.1 model. The API analyzes 100 pre-seeded restaurant reviews and returns percentage-based insights for specific review subjects.

## 🏗️ Architecture Overview

### System Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ HTTPS + API Key
       ▼
┌─────────────────┐
│  API Gateway    │ (REST API)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Lambda         │ (Node.js 18.x)
│  Handler        │
└────┬───────┬────┘
     │       │
     │       └──────────┐
     ▼                  ▼
┌──────────┐      ┌────────────┐
│ DynamoDB │      │  OpenAI    │
│ Table    │      │  GPT-4 API │
└──────────┘      └────────────┘
```

### Service Interactions

1. **API Gateway**: 
   - Receives HTTPS POST requests at `/analyze` endpoint
   - Routes requests to Lambda function
   - Handles CORS and basic request validation

2. **Lambda Function**:
   - Validates API key authentication
   - Validates request body (subject parameter)
   - Fetches all 100 reviews from DynamoDB
   - Sends reviews to OpenAI API for sentiment analysis
   - Returns percentage of positive reviews for the requested subject

3. **DynamoDB**:
   - Stores 100 pre-seeded restaurant reviews
   - Schema: `reviewId` (primary key), `reviewText` (review content)
   - Provisioned with on-demand billing mode

4. **OpenAI GPT-4**:
   - Performs real-time sentiment analysis
   - Identifies subject relevance and sentiment polarity
   - Returns structured analysis results

## 🎯 Supported Subjects

The API supports sentiment analysis for the following subjects:
- **Staff behavior** - Service quality and staff interactions
- **Cleanliness** - Hygiene and maintenance standards
- **Taste** / **Food quality** - Flavor and food preparation
- **Ambience** - Atmosphere and interior design
- **Family suitability** - Kid-friendliness and family accommodations
- **Noise levels** - Sound environment and acoustics
- **Pricing** / **Charges** - Value for money and cost

## 📋 Prerequisites

Before deployment, ensure you have:

1. **Node.js** (v18 or later)
2. **AWS Account** with appropriate permissions
3. **AWS CLI** configured with credentials
4. **OpenAI API Key** with GPT-4 access
5. **Serverless Framework** installed globally

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```
OPENAI_API_KEY=sk-your-openai-api-key-here
API_KEY=your-custom-api-key-for-authentication
AWS_REGION=us-east-1
REVIEWS_TABLE=sentiment-analysis-api-2-reviews-dev
```

### 3. Deploy to AWS

```bash
# Deploy to dev environment
npm run deploy:dev

# Or deploy to production
npm run deploy:prod
```

After deployment, note the API endpoint URL from the output.

### 4. Seed the Database

```bash
npm run seed
```

This will populate DynamoDB with 100 diverse restaurant reviews.

## 📡 API Usage

### Authentication

The API uses API Key authentication. Include your API key in the request header:

```
x-api-key: your-custom-api-key
```

### Endpoint

**POST** `/analyze`

### Request Format

```json
{
  "subject": "ambience"
}
```

### Response Format

**Success (200 OK):**

```json
{
  "subject": "ambience",
  "percentage": 80.0,
  "positiveReviewCount": 12,
  "totalReviews": 100,
  "analyzedAt": "2026-01-10T12:34:56.789Z"
}
```

**Error (4xx/5xx):**

```json
{
  "error": "Error message",
  "details": ["Additional error details"]
}
```

### Example Request

```bash
curl -X POST https://your-api-gateway-url/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-custom-api-key" \
  -d '{"subject": "taste"}'
```

## 🤖 GenAI Model Selection

### Model Choice: OpenAI GPT-4.1

**Reasoning:**

1. **Superior Context Understanding**: GPT-4 excels at understanding nuanced sentiment and subject relevance in natural language
2. **Consistency**: Lower temperature (0.3) ensures consistent analysis across requests
3. **Structured Output**: Reliable JSON response generation for programmatic parsing
4. **Multilingual Support**: Can handle reviews in various languages if needed
5. **Few-shot Learning**: Understands complex instructions without extensive training

### Prompt Design Strategy

The sentiment analysis prompt is designed to:
- Clearly define positive sentiment criteria
- Ensure subject relevance (only count reviews that mention the subject)
- Request structured JSON output for reliable parsing
- Minimize false positives through explicit instructions
- Handle edge cases (neutral/negative mentions)

### Alternative Considerations

- **AWS Comprehend**: Considered but lacks subject-specific sentiment granularity
- **Open-source models** (BERT, DistilBERT): Require custom training for subject classification
- **Claude/Gemini**: Viable alternatives with similar capabilities

## 🗂️ Data Model

### DynamoDB Schema

**Table Name**: `sentiment-analysis-api-reviews-{stage}`

| Attribute | Type | Key Type | Description |
|-----------|------|----------|-------------|
| reviewId | String | PARTITION KEY | Unique identifier (UUID) |
| reviewText | String | - | Review content |

**Review Distribution** (100 total):
- Staff behavior: 20 reviews (15 positive, 5 negative)
- Cleanliness: 15 reviews (10 positive, 5 negative)
- Taste/Food quality: 25 reviews (20 positive, 5 negative)
- Ambience: 15 reviews (12 positive, 3 negative)
- Family suitability: 10 reviews (8 positive, 2 negative)
- Noise levels: 10 reviews (5 positive, 5 negative)
- Pricing: 15 reviews (6 positive, 9 negative)
- Mixed/General: 5 reviews

## 📁 Project Structure

```
.
├── src/
│   ├── handlers/
│   │   └── analyzeReviews.js      # Main Lambda handler
│   ├── services/
│   │   ├── dynamoDbService.js     # DynamoDB operations
│   │   └── sentimentAnalysisService.js  # OpenAI integration
│   ├── utils/
│   │   ├── response.js            # HTTP response helpers
│   │   └── validator.js           # Request validation
│   └── config/
│       └── config.js              # Configuration management
├── scripts/
│   └── seedReviews.js             # Database seeding script
├── serverless.yml                  # Serverless Framework config
├── package.json                    # Dependencies
├── .gitignore                      # Git ignore rules
├── README.md                       # This file
└── guide/DEPLOYMENT.md                   # Detailed deployment guide
```

## 🔒 Security Considerations

1. **API Key Authentication**: Simple but effective for demo purposes
2. **Environment Variables**: Sensitive data stored securely
3. **HTTPS Only**: All API communication encrypted
4. **IAM Roles**: Lambda has minimal required DynamoDB permissions
5. **Input Validation**: Request body validated before processing
6. **Rate Limiting**: Consider adding API Gateway throttling for production

### Production Recommendations:
- Implement AWS Cognito or JWT-based authentication
- Add API Gateway usage plans and rate limiting
- Enable CloudWatch alarms for error monitoring
- Implement request signing for additional security
- Use AWS Secrets Manager for API keys

