const config = {
  // Services
  USERS_SERVICE: 'http://localhost:3000',
  ARTIFACTS_SERVICE: process.env.REACT_APP_API_URL || '',
  UI_URL_PREFIX: process.env.REACT_APP_UI_URL_PREFIX || '',
};

export default config;
