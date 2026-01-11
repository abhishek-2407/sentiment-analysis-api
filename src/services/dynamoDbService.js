const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { 
  DynamoDBDocumentClient, 
  ScanCommand, 
  PutCommand, 
  BatchWriteCommand 
} = require("@aws-sdk/lib-dynamodb");
const config = require('../config/config');

// Initialize the modular client
const client = new DynamoDBClient({
  region: config.AWS_REGION || 'us-east-1',
});

// Create the DocumentClient wrapper
const dynamoDB = DynamoDBDocumentClient.from(client);

/**
 * Fetch all reviews from DynamoDB
 */
const getAllReviews = async () => {
  const params = {
    TableName: config.REVIEWS_TABLE,
  };

  try {
    console.log('Fetching all reviews from DynamoDB...');
    // In v3, we use .send() and the Command object instead of .promise()
    const result = await dynamoDB.send(new ScanCommand(params));
    console.log(`Successfully fetched ${result.Items.length} reviews`);
    return result.Items;
  } catch (error) {
    console.error('Error fetching reviews from DynamoDB:', error);
    throw new Error(`Failed to fetch reviews: ${error.message}`);
  }
};

/**
 * Store a single review in DynamoDB
 */
const putReview = async (review) => {
  const params = {
    TableName: config.REVIEWS_TABLE,
    Item: review,
  };

  try {
    await dynamoDB.send(new PutCommand(params));
    return true;
  } catch (error) {
    console.error('Error storing review in DynamoDB:', error);
    throw new Error(`Failed to store review: ${error.message}`);
  }
};

/**
 * Batch write reviews to DynamoDB
 */
const batchWriteReviews = async (reviews) => {
  const BATCH_SIZE = 25; 
  const batches = [];

  for (let i = 0; i < reviews.length; i += BATCH_SIZE) {
    batches.push(reviews.slice(i, i + BATCH_SIZE));
  }

  try {
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const params = {
        RequestItems: {
          [config.REVIEWS_TABLE]: batch.map(review => ({
            PutRequest: {
              Item: review,
            },
          })),
        },
      };

      console.log(`Writing batch ${i + 1}/${batches.length} (${batch.length} items)...`);
      await dynamoDB.send(new BatchWriteCommand(params));
    }
    console.log('All reviews written successfully');
    return true;
  } catch (error) {
    console.error('Error batch writing reviews:', error);
    throw new Error(`Failed to batch write reviews: ${error.message}`);
  }
};

module.exports = {
  getAllReviews,
  putReview,
  batchWriteReviews,
};