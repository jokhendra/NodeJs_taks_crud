/**
 * Runs once before all test suites. Ensures the test database has migrations applied
 * so integration tests (e.g. CRUD) can run against the "tasks" table.
 */
const { execSync } = require('child_process');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from project root so DATABASE_URL is set for prisma migrate deploy
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

module.exports = function globalSetup() {
  try {
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, NODE_ENV: 'test' },
    });
  } catch (e) {
    // If migrate deploy fails (e.g. no DB), still allow tests to run; integration tests will fail
    console.warn('globalSetup: prisma migrate deploy failed:', e.message);
  }
};
