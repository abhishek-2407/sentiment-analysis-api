module.exports = {
  // Azure OpenAI Configuration
  AZURE_OPENAI_API_KEY: process.env.AZURE_OPENAI_API_KEY,
  AZURE_OPENAI_ENDPOINT: process.env.AZURE_OPENAI_ENDPOINT,
  AZURE_OPENAI_DEPLOYMENT_NAME: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
  
  // API Configuration
  API_KEY: process.env.API_KEY,
  
  // AWS Configuration
  REVIEWS_TABLE: process.env.REVIEWS_TABLE,
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  
  SUPPORTED_SUBJECTS: [
    'staff behavior',
    'cleanliness',
    'taste',
    'food quality',
    'ambience',
    'family suitability',
    'noise levels',
    'pricing',
    'charges'
  ]
};


