const axios = require('axios');
const config = require('../config/config');

/**
 * Analyze reviews for sentiment on a specific subject using Azure OpenAI GPT-4
 */
const analyzeSentiment = async (reviews, subject) => {
  if (!config.AZURE_OPENAI_API_KEY) {
    throw new Error('Azure OpenAI API key is not configured');
  }

  if (!config.AZURE_OPENAI_ENDPOINT) {
    throw new Error('Azure OpenAI endpoint is not configured');
  }

  if (!config.AZURE_OPENAI_DEPLOYMENT_NAME) {
    throw new Error('Azure OpenAI deployment name is not configured');
  }

  if (!reviews || reviews.length === 0) {
    throw new Error('No reviews provided for analysis');
  }

  console.log(`Analyzing ${reviews.length} reviews for subject: ${subject}`);

  try {
    // Prepare the reviews text
    const reviewTexts = reviews.map((review, index) => 
      `Review ${index + 1}: ${review.reviewText}`
    ).join('\n\n');

    // Construct the prompt
    const prompt = `You are a sentiment analysis expert. Analyze the following ${reviews.length} restaurant reviews and determine how many reviews express POSITIVE sentiment specifically about "${subject}".

A review should be counted as positive for this subject ONLY if:
1. The review mentions or relates to ${subject}
2. The sentiment expressed about ${subject} is positive (praise, satisfaction, approval)

Reviews that don't mention ${subject} or express negative/neutral sentiment about it should NOT be counted.

Reviews:
${reviewTexts}

Respond with ONLY a JSON object in this exact format (no additional text):
{
  "positiveCount": <number of reviews with positive sentiment about ${subject}>,
  "totalReviews": ${reviews.length},
  "percentage": <positiveCount/totalReviews * 100 rounded to 2 decimal places>
}`;

    
    const azureEndpoint = `${config.AZURE_OPENAI_ENDPOINT}/openai/deployments/${config.AZURE_OPENAI_DEPLOYMENT_NAME}/chat/completions?api-version=2024-02-15-preview`;
    
    const response = await axios.post(
      azureEndpoint,
      {
        messages: [
          {
            role: 'system',
            content: 'You are a precise sentiment analysis assistant. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3, // Lower temperature for more consistent results
        max_tokens: 1000,
      },
      {
        headers: {
          'api-key': config.AZURE_OPENAI_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0].message.content.trim();
    console.log('Azure OpenAI response:', content);

    // Parse the JSON response
    let result;
    try {
      result = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response:', content);
      throw new Error('Invalid response format from AI model');
    }

    // Validate the response structure
    if (
      typeof result.positiveCount !== 'number' ||
      typeof result.totalReviews !== 'number' ||
      typeof result.percentage !== 'number'
    ) {
      throw new Error('AI model returned incomplete analysis');
    }

    return {
      subject,
      percentage: Math.round(result.percentage * 100) / 100, // Round to 2 decimal places
      positiveReviewCount: result.positiveCount,
      totalReviews: result.totalReviews,
      analyzedAt: new Date().toISOString(),
    };

  } catch (error) {
    if (error.response) {
      console.error('Azure OpenAI API error:', error.response.data);
      throw new Error(`AI analysis failed: ${error.response.data.error?.message || 'Unknown error'}`);
    }
    throw error;
  }
};

module.exports = {
  analyzeSentiment,
};


