/**
 * MediCaps HireReady - Google Gemini AI Configuration
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

if (apiKey && apiKey !== 'your_gemini_api_key_here') {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    console.log(' [AI] Google Gemini SDK initialized with provided API key.');
  } catch (err) {
    console.warn('⚠️ [AI] Could not initialize Google Generative AI:', err.message);
  }
} else {
  console.log('ℹ️ [AI] No GEMINI_API_KEY detected in environment. Using local high-quality mock interview bank & evaluation fallback.');
}

function getGenerativeModel(modelName = 'gemini-1.5-flash') {
  if (!genAI) return null;
  try {
    return genAI.getGenerativeModel({ model: modelName });
  } catch (error) {
    console.error('Failed to get generative model:', error.message);
    return null;
  }
}

function isGeminiConfigured() {
  return !!(genAI && apiKey && apiKey !== 'your_gemini_api_key_here');
}

module.exports = {
  genAI,
  getGenerativeModel,
  isGeminiConfigured
};
