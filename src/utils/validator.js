const config = require('../config/config');

/**
 * Validates the request body
 */
const validateAnalyzeRequest = (body) => {
  const errors = [];

  if (!body) {
    errors.push('Request body is required');
    return { isValid: false, errors };
  }

  if (!body.subject || typeof body.subject !== 'string') {
    errors.push('Subject is required and must be a string');
  } else {
    const subject = body.subject.toLowerCase().trim();
    const isSupported = config.SUPPORTED_SUBJECTS.some(
      supportedSubject => supportedSubject.toLowerCase() === subject
    );
    
    if (!isSupported) {
      errors.push(
        `Subject '${body.subject}' is not supported. Supported subjects: ${config.SUPPORTED_SUBJECTS.join(', ')}`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validates API Key authentication
 */
const validateApiKey = (event) => {
  const apiKey = event.headers['x-api-key'] || event.headers['X-Api-Key'];
  
  if (!apiKey) {
    return {
      isValid: false,
      error: 'API key is required. Please provide x-api-key header',
    };
  }

  if (apiKey !== config.API_KEY) {
    return {
      isValid: false,
      error: 'Invalid API key',
    };
  }

  return {
    isValid: true,
  };
};

module.exports = {
  validateAnalyzeRequest,
  validateApiKey,
};


