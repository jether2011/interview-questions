// Shared flat ESLint config for the monorepo. Apps extend this and add
// framework-specific plugins (react/next for web, nest recommendations for api).
export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/coverage/**',
      'video/**',
      'app/assets/*.js',
      'diagrams/**'
    ]
  },
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'eqeqeq': ['error', 'always']
    }
  }
];
