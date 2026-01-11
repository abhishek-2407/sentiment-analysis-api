# Examples and Testing

This file contains practical examples of using the Sentiment Analysis API in different scenarios and programming languages.

### Basic Request

```bash
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "taste"}'
```

### All Supported Subjects

```bash
# Staff Behavior
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "staff behavior"}'

# Cleanliness
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "cleanliness"}'

# Taste
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "taste"}'

# Food Quality
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "food quality"}'

# Ambience
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "ambience"}'

# Family Suitability
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "family suitability"}'

# Noise Levels
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "noise levels"}'

# Pricing
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "pricing"}'
```

### With Pretty Output

```bash
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "ambience"}' | jq
```

### Save Response to File

```bash
curl -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "taste"}' \
  -o response.json
```

### Verbose Mode (Debug)

```bash
curl -v -X POST https://your-api-url.amazonaws.com/dev/analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"subject": "cleanliness"}'
```

## JavaScript/Node.js Examples

### Using Axios

```javascript
const axios = require('axios');

const API_URL = 'https://your-api-url.amazonaws.com/dev/analyze';
const API_KEY = 'your-api-key';

async function analyzeReviews(subject) {
  try {
    const response = await axios.post(
      API_URL,
      { subject },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY
        },
        timeout: 35000 // 35 seconds
      }
    );
    
    return response.data;
  } catch (error) {
    if (error.response) {
      // Server responded with error
      console.error('API Error:', error.response.data);
      throw new Error(error.response.data.error);
    } else if (error.request) {
      // No response received
      console.error('No response from server');
      throw new Error('Network error');
    } else {
      // Request setup error
      console.error('Error:', error.message);
      throw error;
    }
  }
}

// Usage
async function main() {
  try {
    console.log('Analyzing taste...');
    const result = await analyzeReviews('taste');
    console.log('Result:', result);
    console.log(`Positive reviews: ${result.percentage}%`);
  } catch (error) {
    console.error('Failed:', error.message);
  }
}

main();
```

### Using Fetch (Modern Node.js or Browser)

```javascript
const API_URL = 'https://your-api-url.amazonaws.com/dev/analyze';
const API_KEY = 'your-api-key';

async function analyzeReviews(subject) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY
    },
    body: JSON.stringify({ subject })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return await response.json();
}

// Usage
analyzeReviews('ambience')
  .then(result => {
    console.log('Analysis complete:', result);
  })
  .catch(error => {
    console.error('Error:', error.message);
  });
```

### Batch Analysis (All Subjects)

```javascript
const axios = require('axios');

const API_URL = 'https://your-api-url.amazonaws.com/dev/analyze';
const API_KEY = 'your-api-key';

const SUBJECTS = [
  'staff behavior',
  'cleanliness',
  'taste',
  'ambience',
  'family suitability',
  'noise levels',
  'pricing'
];

async function analyzeAllSubjects() {
  const results = {};
  
  for (const subject of SUBJECTS) {
    try {
      console.log(`Analyzing ${subject}...`);
      const response = await axios.post(
        API_URL,
        { subject },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY
          }
        }
      );
      
      results[subject] = response.data;
      console.log(`✓ ${subject}: ${response.data.percentage}%`);
      
      // Delay to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`✗ ${subject} failed:`, error.message);
      results[subject] = { error: error.message };
    }
  }
  
  return results;
}

// Usage
analyzeAllSubjects()
  .then(results => {
    console.log('\nAll Results:', JSON.stringify(results, null, 2));
  })
  .catch(error => {
    console.error('Batch analysis failed:', error);
  });
```

### With Caching

```javascript
const axios = require('axios');
const NodeCache = require('node-cache');

const API_URL = 'https://your-api-url.amazonaws.com/dev/analyze';
const API_KEY = 'your-api-key';

// Cache for 1 hour
const cache = new NodeCache({ stdTTL: 3600 });

async function analyzeReviewsWithCache(subject) {
  // Check cache first
  const cached = cache.get(subject);
  if (cached) {
    console.log('Returning cached result');
    return cached;
  }
  
  // Make API call
  console.log('Fetching from API...');
  const response = await axios.post(
    API_URL,
    { subject },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      }
    }
  );
  
  // Store in cache
  cache.set(subject, response.data);
  return response.data;
}

// Usage
async function main() {
  // First call - hits API
  const result1 = await analyzeReviewsWithCache('taste');
  console.log('First call:', result1);
  
  // Second call - returns from cache
  const result2 = await analyzeReviewsWithCache('taste');
  console.log('Second call (cached):', result2);
}

main();
```

## Python Examples

### Using Requests

```python
import requests
import json

API_URL = 'https://your-api-url.amazonaws.com/dev/analyze'
API_KEY = 'your-api-key'

def analyze_reviews(subject):
    """Analyze reviews for a specific subject"""
    headers = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
    }
    data = {'subject': subject}
    
    try:
        response = requests.post(
            API_URL,
            json=data,
            headers=headers,
            timeout=35
        )
        response.raise_for_status()
        return response.json()
    except requests.exceptions.HTTPError as e:
        print(f"HTTP Error: {e}")
        print(f"Response: {e.response.text}")
        raise
    except requests.exceptions.Timeout:
        print("Request timed out")
        raise
    except requests.exceptions.RequestException as e:
        print(f"Request failed: {e}")
        raise

# Usage
if __name__ == '__main__':
    try:
        result = analyze_reviews('taste')
        print(json.dumps(result, indent=2))
        print(f"\nPositive reviews: {result['percentage']}%")
    except Exception as e:
        print(f"Failed: {e}")
```

### Batch Analysis

```python
import requests
import json
import time

API_URL = 'https://your-api-url.amazonaws.com/dev/analyze'
API_KEY = 'your-api-key'

SUBJECTS = [
    'staff behavior',
    'cleanliness',
    'taste',
    'ambience',
    'family suitability',
    'noise levels',
    'pricing'
]

def analyze_all_subjects():
    """Analyze all subjects"""
    results = {}
    
    for subject in SUBJECTS:
        try:
            print(f"Analyzing {subject}...")
            response = requests.post(
                API_URL,
                json={'subject': subject},
                headers={
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY
                },
                timeout=35
            )
            response.raise_for_status()
            result = response.json()
            results[subject] = result
            print(f"✓ {subject}: {result['percentage']}%")
            
            # Delay to avoid rate limits
            time.sleep(2)
        except Exception as e:
            print(f"✗ {subject} failed: {e}")
            results[subject] = {'error': str(e)}
    
    return results

# Usage
if __name__ == '__main__':
    results = analyze_all_subjects()
    print("\nAll Results:")
    print(json.dumps(results, indent=2))
```

### With Retry Logic

```python
import requests
import time
from functools import wraps

API_URL = 'https://your-api-url.amazonaws.com/dev/analyze'
API_KEY = 'your-api-key'

def retry(max_attempts=3, delay=2):
    """Retry decorator"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_attempts):
                try:
                    return func(*args, **kwargs)
                except requests.exceptions.RequestException as e:
                    if attempt == max_attempts - 1:
                        raise
                    print(f"Attempt {attempt + 1} failed: {e}")
                    print(f"Retrying in {delay} seconds...")
                    time.sleep(delay)
        return wrapper
    return decorator

@retry(max_attempts=3, delay=2)
def analyze_reviews(subject):
    """Analyze reviews with retry logic"""
    headers = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
    }
    data = {'subject': subject}
    
    response = requests.post(
        API_URL,
        json=data,
        headers=headers,
        timeout=35
    )
    response.raise_for_status()
    return response.json()

# Usage
if __name__ == '__main__':
    try:
        result = analyze_reviews('taste')
        print(f"Success: {result['percentage']}% positive")
    except Exception as e:
        print(f"All retries failed: {e}")
```

## Testing with Postman

### Import Collection

1. Create a new collection: "Sentiment Analysis API"
2. Add requests for each subject
3. Set collection variables:
   - `baseUrl`: Your API Gateway URL
   - `apiKey`: Your API key

### Example Request

**URL**: `{{baseUrl}}/analyze`  
**Method**: POST  
**Headers**:
- `Content-Type`: `application/json`
- `x-api-key`: `{{apiKey}}`

**Body** (raw JSON):
```json
{
  "subject": "taste"
}
```

### Pre-request Script (Optional)

```javascript
// Log request details
console.log('Analyzing subject:', pm.request.body.raw);
```

### Tests Script

```javascript
// Test status code
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Test response structure
pm.test("Response has required fields", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('subject');
    pm.expect(jsonData).to.have.property('percentage');
    pm.expect(jsonData).to.have.property('totalReviews');
});

// Test percentage range
pm.test("Percentage is between 0 and 100", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.percentage).to.be.at.least(0);
    pm.expect(jsonData.percentage).to.be.at.most(100);
});

// Test total reviews
pm.test("Total reviews is 100", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.totalReviews).to.equal(100);
});

// Log result
console.log('Analysis result:', pm.response.json());
```

## Integration Examples

### Express.js Server

```javascript
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const API_URL = process.env.API_URL;
const API_KEY = process.env.API_KEY;

app.post('/api/analyze', async (req, res) => {
  try {
    const { subject } = req.body;
    
    if (!subject) {
      return res.status(400).json({ error: 'Subject is required' });
    }
    
    const response = await axios.post(
      API_URL,
      { subject },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('API call failed:', error.message);
    res.status(500).json({
      error: 'Analysis failed',
      details: error.response?.data || error.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### React Component

```jsx
import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;
const API_KEY = process.env.REACT_APP_API_KEY;

function SentimentAnalyzer() {
  const [subject, setSubject] = useState('taste');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const subjects = [
    'staff behavior',
    'cleanliness',
    'taste',
    'ambience',
    'family suitability',
    'noise levels',
    'pricing'
  ];
  
  const analyzeReviews = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(
        API_URL,
        { subject },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY
          }
        }
      );
      
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="sentiment-analyzer">
      <h2>Restaurant Review Sentiment Analysis</h2>
      
      <div>
        <label>Subject:</label>
        <select value={subject} onChange={(e) => setSubject(e.target.value)}>
          {subjects.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      
      <button onClick={analyzeReviews} disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze'}
      </button>
      
      {error && <div className="error">{error}</div>}
      
      {result && (
        <div className="result">
          <h3>Results for "{result.subject}"</h3>
          <p>Positive Reviews: {result.percentage}%</p>
          <p>Positive Count: {result.positiveReviewCount}/{result.totalReviews}</p>
          <p>Analyzed: {new Date(result.analyzedAt).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}

export default SentimentAnalyzer;
```

## Expected Results

Based on the seeded data, here are approximate expected percentages:

| Subject | Approximate % Positive |
|---------|----------------------|
| Staff behavior | 75% (15 out of 20) |
| Cleanliness | 67% (10 out of 15) |
| Taste | 80% (20 out of 25) |
| Ambience | 80% (12 out of 15) |
| Family suitability | 80% (8 out of 10) |
| Noise levels | 50% (5 out of 10) |
| Pricing | 40% (6 out of 15) |

**Note**: AI results may vary slightly (±2-3%) due to model variability.

---

For more information, see [README.md](README.md) and [API.md](API.md).


