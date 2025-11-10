/** @type {import('jest').Config} */
const config = {
  clearMocks: true,
  coverageProvider: 'v8',
  testEnvironment: 'node',
  maxWorkers: 1,

  transform: {
    '^.+\\.jsx?$': 'babel-jest'
  },

  moduleFileExtensions: ['js', 'json'],
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  verbose: true
};

export default config;
