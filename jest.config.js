module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/backend'],
  testMatch: ['**/__tests__/**/*.test.js'],
  testPathIgnorePatterns: ['/node_modules/', '/backend/prisma-client/', '/backend/temp/'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'backend/**/*.js',
    '!backend/**/*.test.js',
    '!backend/__tests__/**',
    '!backend/node_modules/**',
    '!backend/prisma-client/**',
    '!backend/temp/**',
    '!backend/prisma/migrations/**'
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testTimeout: 30000,
  verbose: true,
  // Forzar salida después de tests
  forceExit: true,
};
