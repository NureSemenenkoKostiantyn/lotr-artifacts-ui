const config = {
  // Services
  USERS_SERVICE: 'http://localhost:3000',
  // Prefer CRA-exposed REACT_APP var, fallback to ARTIFACTS_API_URL for compatibility.
  ARTIFACTS_SERVICE: process.env.REACT_APP_ARTIFACTS_API_URL || process.env.ARTIFACTS_API_URL || '',
  UI_URL_PREFIX: process.env.REACT_APP_UI_URL_PREFIX || '',
};

export default config;
