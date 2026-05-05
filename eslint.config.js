const js = require('@eslint/js');

module.exports = [
  js.configs.recommended,
  {
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        window: 'readonly',
        document: 'readonly',
        localStorage: 'readonly',
        IntersectionObserver: 'readonly',
        URL: 'readonly',
        FormData: 'readonly',
        fetch: 'readonly',
        alert: 'readonly',
        setTimeout: 'readonly'
      }
    },
    rules: {
      'no-console': 'warn'
    }
  }
];
