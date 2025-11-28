// jest.config.js
module.exports = {
  // Look for tests in both backend and frontend
  roots: ["<rootDir>/src"],

  // Match test files
  testMatch: [
    "**/__tests__/**/*.[jt]s?(x)",
    "**/?(*.)+(spec|test).[jt]s?(x)"
  ],

  // Use jsdom for frontend, node for backend
  testEnvironment: "node",

  // Transform: use babel-jest for JSX/ESM
  transform: {
    "^.+\\.[tj]sx?$": "babel-jest"
  },

  // Module resolution
  moduleFileExtensions: ["js", "jsx", "json", "node"],

  // Setup files (optional: e.g. dotenv)
  setupFiles: ["dotenv/config"],

  // Coverage
  collectCoverage: true,
  collectCoverageFrom: [
    "backend/src/**/*.{js,jsx}",
    "frontend/src/**/*.{js,jsx}",
    "!**/node_modules/**",
    "!**/vendor/**"
  ],
  coverageDirectory: "coverage",

  // Ignore built files
  testPathIgnorePatterns: ["/node_modules/", "/dist/"],
};
