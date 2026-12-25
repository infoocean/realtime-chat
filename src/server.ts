import type { Server } from 'http';
import { app } from './app';
import { checkDatabaseConnection, disconnectDatabase } from './config/database';
import { env } from './config/env';
import { isFirebaseInitialized } from './config/firebase';
import { logger } from './shared/utils/logger';

async function startServer(): Promise<Server> {
  await checkDatabaseConnection();

  logger.info('Firebase initialization status', {
    initialized: isFirebaseInitialized(),
  });

  const server = app.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT}`, {
      environment: env.NODE_ENV,
      swaggerDocs: `http://localhost:${env.PORT}/api-docs`,
    });
  });

  return server;
}

async function shutdown(server: Server, signal: string): Promise<void> {
  logger.info(`Received ${signal}. Shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async () => {
    clearTimeout(forceExitTimer);
    await disconnectDatabase();
    logger.info('Server shut down');
    process.exit(0);
  });
}

startServer()
  .then((server) => {
    process.on('SIGTERM', () => void shutdown(server, 'SIGTERM'));
    process.on('SIGINT', () => void shutdown(server, 'SIGINT'));
  })
  .catch((error: unknown) => {
    logger.error('Failed to start server', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    process.exit(1);
  });

process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled promise rejection', {
    error: reason instanceof Error ? reason.message : 'Unknown error',
  });
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
});
