import './config/timezone';
import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';
import { logger } from './utils/logger';

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('Database connected');

    const app = createApp();
    app.listen(env.PORT, () => {
      logger.info(`Shabnam Venue API listening on port ${env.PORT}`, {
        env: env.NODE_ENV,
        clientUrl: env.CLIENT_URL,
      });
    });
  } catch (error) {
    logger.error('Failed to start server', {
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    process.exit(1);
  }
}

bootstrap();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
