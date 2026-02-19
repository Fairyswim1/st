// Configuration for Number Theory Student Feedback System

const CONFIG = {
  // Google Apps Script Web App URL
  // Instructions to set up:
  // 1. Open your Google Sheet
  // 2. Go to Extensions > Apps Script
  // 3. Paste the code from google-apps-script.gs
  // 4. Deploy as Web App
  // 5. Copy the deployment URL here
  GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxqOKANxfV57G-mxtO49O0vjyRG7si6FSvX2cuhf9sRiEhXVfRN8Rek0DzBN8n5ZWfVIA/exec',

  // Gemini API Key for AI-powered 세특 generation
  // Get your API key from: https://makersuite.google.com/app/apikey
  GEMINI_API_KEY: 'AIzaSyDANAaPV2iIW-nKB-JP-C6UI_cHJxZ_LFs',

  // Application Settings
  APP_NAME: '정수론 과목세특 시스템',
  COURSE_NAME: '정수론',

  // Form validation settings
  MIN_TEXT_LENGTH: 10,
  MAX_TEXT_LENGTH: 2000,

  // Survey scale (1-5)
  SURVEY_SCALE: {
    MIN: 1,
    MAX: 5,
    LABELS: [
      '전혀 그렇지 않다',
      '그렇지 않다',
      '보통이다',
      '그렇다',
      '매우 그렇다'
    ]
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
