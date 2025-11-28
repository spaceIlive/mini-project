require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const MONGO_HOST = process.env.MONGO_HOST || 'mongo';
const MONGO_DATABASE = process.env.MONGO_DATABASE || 'vs';
const MONGO_USER = process.env.MONGO_USER || '';
const MONGO_PASSWORD = process.env.MONGO_PASSWORD || '';

// Construct MongoDB URI
const MONGO_URI = `mongodb://${MONGO_USER}:${MONGO_PASSWORD}@${MONGO_HOST}/${MONGO_DATABASE}`;
const PORT = Number(process.env.PORT || 4000);
const MAX_CONNECT_RETRIES = Number(process.env.MONGO_CONNECT_RETRIES || 5);

let server;

/**
 * Connect to MongoDB with simple retry/backoff to tolerate transient failures.
 */
async function connectWithRetry(maxRetries = MAX_CONNECT_RETRIES) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      attempt++;
      console.log(`MongoDB connect attempt ${attempt}/${maxRetries} -> ${MONGO_URI}`);
      // Use sensible timeout so connect fails fast when the DB is unreachable
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`mongodb URI: [${MONGO_URI}]`)
      console.log('Connected to MongoDB');
      return;
    } catch (err) {
      console.error(`MongoDB connection attempt ${attempt} failed:`, err.message);
      if (attempt >= maxRetries) {
        throw err;
      }
      // exponential backoff capped at 30s
      const delayMs = Math.min(2000 * 2 ** (attempt - 1), 30000);
      console.log(`Retrying in ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

/**
 * Start the HTTP server after DB is ready
 */
async function start() {
  try {
    await connectWithRetry();
    server = app.listen(PORT, () => {
      console.log(`Server listening on ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start app due to DB error:', err);
    process.exit(1);
  }
}

/**
 * Gracefully shutdown server and DB connection.
 */
function gracefulShutdown(signal) {
  return async () => {
    console.log(`Received ${signal}, shutting down...`);
    try {
      if (server) {
        // stop accepting new connections, wait for existing to finish
        await new Promise((resolve, reject) => {
          server.close((err) => (err ? reject(err) : resolve()));
        });
      }
      await mongoose.disconnect();
      console.log('Shutdown complete.');
      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err);
      process.exit(1);
    }
  };
}

// Attach signal handlers
process.on('SIGINT', gracefulShutdown('SIGINT'));
process.on('SIGTERM', gracefulShutdown('SIGTERM'));

// Surface unexpected errors in a controlled way
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  // In many cases you want to exit so the process manager (or k8s) restarts it
  process.exit(1);
});

start();

// Optional: export start/stop if you want programmatic control in tests/tooling
module.exports = { start };
