const { validateAnalyzeRequest, validateApiKey } = require('../utils/validator');
const { success, error } = require('../utils/response');
const { getAllReviews } = require('../services/dynamoDbService');
const { analyzeSentiment } = require('../services/sentimentAnalysisService');

/**
 * Main Lambda handler for sentiment analysis
 */
exports.handler = async (event) => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    // Validate API Key
    const authValidation = validateApiKey(event);
    if (!authValidation.isValid) {
      return error(authValidation.error, 401);
    }

    // Parse request body
    let body;
    try {
      body = JSON.parse(event.body);
    } catch (parseError) {
      return error('Invalid JSON in request body', 400);
    }

    // Validate request
    const validation = validateAnalyzeRequest(body);
    if (!validation.isValid) {
      return error('Validation failed', 400, validation.errors);
    }

    const subject = body.subject.toLowerCase().trim();

    // Fetch all reviews from DynamoDB
    const reviews = await getAllReviews();

    if (reviews.length === 0) {
      return error('No reviews found in database. Please seed the data first.', 404);
    }

    console.log(`Fetched ${reviews.length} reviews for analysis`);

    // Perform sentiment analysis using AI
    const result = await analyzeSentiment(reviews, subject);

    // Return success response
    return success(result);

  } catch (err) {
    console.error('Error in handler:', err);
    return error(
      err.message || 'Internal server error',
      err.statusCode || 500
    );
  }
};


