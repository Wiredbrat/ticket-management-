import { connectDB, disconnectDB } from './src/db/connection.js';
import { env } from './src/config/env.js';
import { logger } from './src/utils/logger.js';
import app from './src/app.js';

async function start() {
  try {
    await connectDB();
    const server = app.listen(env.port, () => {
      logger.info(`Support Ticket API listening on port ${env.port}`);
    });

    const shutdown = async (signal) => {
      logger.info(`${signal} received. Shutting down gracefully.`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

start();
