# API Documentation

## Overview

The Sentiment Analysis API provides real-time sentiment analysis of restaurant reviews for specific subjects. It uses GPT-4 to analyze 100 pre-seeded reviews and returns percentage-based insights.

**Base URL**: `https://{api-id}.execute-api.{region}.amazonaws.com/{stage}`

## Authentication

All requests require API key authentication via header:

```
x-api-key: your-api-key-here
```

## Endpoints

### POST /analyze

Analyzes reviews for sentiment on a specific subject.

#### Request

**Headers**:
- `Content-Type: application/json` (required)
- `x-api-key: string` (required)

**Body**:
```json
{
  "subject": "string"
}
```

**Supported Subjects**:
- `staff behavior`
- `cleanliness`
- `taste`
- `food quality`
- `ambience`
- `family suitability`
- `noise levels`
- `pricing`
- `charges`

#### Response

**Success Response (200 OK)**:
```json
{
  "subject": "string",
  "percentage": number,
  "positiveReviewCount": number,
  "totalReviews": number,
  "analyzedAt": "ISO-8601 timestamp"
}
```

**Example**:
```json
{
  "subject": "taste",
  "percentage": 80.0,
  "positiveReviewCount": 20,
  "totalReviews": 100,
  "analyzedAt": "2026-01-10T12:34:56.789Z"
}
```

**Error Response (4xx/5xx)**:
```json
{
  "error": "string",
  "details": ["string"] // optional
}
```

#### Status Codes

| Code | Description |
|------|-------------|
| 200 | Success - Analysis completed |
| 400 | Bad Request - Invalid subject or malformed JSON |
| 401 | Unauthorized - Missing or invalid API key |
| 404 | Not Found - No reviews in database |
| 500 | Internal Server Error - Processing failed |

## Examples

### cURL

```bash
curl -X POST https://abc123.execute-api.us-east-1.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "ambience"}'
```

### JavaScript (Axios)

```javascript
const axios = require('axios');

const analyzeReviews = async (subject) => {
  try {
    const response = await axios.post(
      'https://abc123.execute-api.us-east-1.amazonaws.com/dev/analyze',
      { subject },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'your-api-key'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    throw error;
  }
};

// Usage
analyzeReviews('taste').then(console.log);
```

### Python (Requests)

```python
import requests

def analyze_reviews(subject):
    url = 'https://abc123.execute-api.us-east-1.amazonaws.com/dev/analyze'
    headers = {
        'Content-Type': 'application/json',
        'x-api-key': 'your-api-key'
    }
    data = {'subject': subject}
    
    response = requests.post(url, json=data, headers=headers)
    return response.json()

# Usage
result = analyze_reviews('cleanliness')
print(result)
```

### Postman

1. **Method**: POST
2. **URL**: `https://abc123.execute-api.us-east-1.amazonaws.com/dev/analyze`
3. **Headers**:
   - `Content-Type`: `application/json`
   - `x-api-key`: `your-api-key`
4. **Body** (raw JSON):
```json
{
  "subject": "staff behavior"
}
```

## Response Fields

| Field | Type | Description |
|-------|------|-------------|
| subject | string | The analyzed subject (normalized to lowercase) |
| percentage | number | Percentage of reviews with positive sentiment (0-100) |
| positiveReviewCount | integer | Number of reviews expressing positive sentiment |
| totalReviews | integer | Total number of reviews analyzed (always 100) |
| analyzedAt | string | ISO-8601 timestamp of when analysis was performed |

## Error Handling

### 400 Bad Request

**Scenario 1: Invalid subject**
```json
{
  "error": "Validation failed",
  "details": [
    "Subject 'invalid' is not supported. Supported subjects: staff behavior, cleanliness, taste, food quality, ambience, family suitability, noise levels, pricing, charges"
  ]
}
```

**Scenario 2: Malformed JSON**
```json
{
  "error": "Invalid JSON in request body"
}
```

**Scenario 3: Missing subject**
```json
{
  "error": "Validation failed",
  "details": [
    "Subject is required and must be a string"
  ]
}
```

### 401 Unauthorized

**Scenario 1: Missing API key**
```json
{
  "error": "API key is required. Please provide x-api-key header"
}
```

**Scenario 2: Invalid API key**
```json
{
  "error": "Invalid API key"
}
```

### 404 Not Found

```json
{
  "error": "No reviews found in database. Please seed the data first."
}
```

### 500 Internal Server Error

**Scenario 1: OpenAI API error**
```json
{
  "error": "AI analysis failed: Rate limit exceeded"
}
```

**Scenario 2: DynamoDB error**
```json
{
  "error": "Failed to fetch reviews: ResourceNotFoundException"
}
```

## Rate Limits

- **API Gateway**: 10,000 requests per second (default)
- **Lambda**: 1000 concurrent executions (default account limit)
- **OpenAI**: Varies by tier (check your OpenAI account)

**Recommendation**: Implement client-side caching for frequently requested subjects.

## Performance

- **Average Latency**: 5-10 seconds
  - DynamoDB scan: 100-500ms
  - OpenAI GPT-4 analysis: 4-8 seconds
  - Lambda processing: 500ms-1s
- **Cold Start**: Additional 1-2 seconds for first request
- **Timeout**: 30 seconds

## Best Practices

1. **Cache Results**: Results for the same subject don't change unless reviews are updated
2. **Handle Errors**: Implement retry logic for 5xx errors
3. **Validate Input**: Check subject is valid before calling API
4. **Secure API Key**: Never expose API key in client-side code
5. **Monitor Usage**: Track OpenAI API costs

## Troubleshooting

### Issue: Timeout errors

**Solution**: Analysis can take up to 30 seconds. Increase client timeout:

```javascript
// Axios example
const response = await axios.post(url, data, {
  headers,
  timeout: 35000 // 35 seconds
});
```

### Issue: Inconsistent results

**Explanation**: AI models have some variability. Results may vary by ±2-3% between requests.

**Solution**: Use temperature=0.3 (already configured) for consistency.

### Issue: High costs

**Solution**: Implement caching layer:

```javascript
const cache = new Map();

const analyzeWithCache = async (subject) => {
  if (cache.has(subject)) {
    return cache.get(subject);
  }
  
  const result = await analyzeReviews(subject);
  cache.set(subject, result);
  return result;
};
```

## Changelog

### Version 1.0.0 (January 2026)
- Initial release
- Support for 9 review subjects
- API key authentication
- GPT-4 powered analysis
- 100 pre-seeded reviews

## Support

For issues or questions:
- Check [README.md](README.md) for documentation
- Review [DEPLOYMENT.md](DEPLOYMENT.md) for setup help
- Check CloudWatch logs for error details

---

**API Version**: 1.0.0  
**Last Updated**: January 2026  
**Contact**: See repository for details


