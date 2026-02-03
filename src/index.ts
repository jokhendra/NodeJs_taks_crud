import app from './app.js';
import { config } from './config/index.js';
import { logger } from './config/logger.js';
import { prisma } from './config/db.js';

const SHUTDOWN_TIMEOUT_MS = 30_000;

const server = app.listen(config.port, () => {
  logger.info({ port: config.port, env: config.nodeEnv }, 'Server started');
});

server.on('error', (err) => {
  logger.error({ err }, 'Server error');
  process.exit(1);
});

async function gracefulShutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'Received shutdown signal, closing server gracefully');

  return new Promise<void>((resolve, reject) => {
    server.close((err) => {
      if (err) {
        logger.error({ err }, 'Error closing HTTP server');
        reject(err);
        return;
      }
      logger.info('HTTP server closed');
      resolve();
    });
  })
    .then(() => prisma.$disconnect())
    .then(() => {
      logger.info('Database disconnected');
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err }, 'Error during graceful shutdown');
      process.exit(1);
    });
}

function setupShutdownHandlers(): void {
  const onSignal = (signal: string) => () => {
    logger.info({ signal }, 'Shutdown signal received');
    const timeout = setTimeout(() => {
      logger.warn('Shutdown timeout reached, forcing exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    gracefulShutdown(signal).finally(() => clearTimeout(timeout));
  };

  process.on('SIGTERM', onSignal('SIGTERM'));
  process.on('SIGINT', onSignal('SIGINT'));
}

function setupUncaughtErrorHandlers(): void {
  process.on('uncaughtException', (err) => {
    logger.error({ err }, 'Uncaught exception');
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.error({ err: reason, promise }, 'Unhandled promise rejection');
    process.exit(1);
  });
}

setupUncaughtErrorHandlers();
setupShutdownHandlers();
