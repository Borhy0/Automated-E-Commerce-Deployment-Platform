import app from './app.js';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { prisma } from './config/prisma.js';

const PORT = config.port;

const server = app.listen(PORT, () => {
  logger.info(`🚀 Automated E-Commerce Backend running on port ${PORT} [${config.env}]`);
  logger.info(`📊 Health check available at: http://localhost:${PORT}/health`);
});

// Graceful shutdown handling for container orchestrators (Docker / Kubernetes)
async function gracefulShutdown(signal: string) {
  logger.info(`Received ${signal}. Starting graceful shutdown procedure...`);
  server.close(async () => {
    logger.info('HTTP server closed. Disconnecting database client...');
    await prisma.$disconnect();
    logger.info('Database disconnected cleanly. Process exiting.');
    process.exit(0);
  });

  // Force shutdown if connections do not terminate within 10s
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully terminating.');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
