import http from 'http';
import { app } from './app.js';
import { env } from './config/env.js';
import { initializeSocket } from './config/socket.js';
import { prisma } from './config/prisma.js';

const server = http.createServer(app);

initializeSocket(server);

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('PostgreSQL connected.');
  } catch (error) {
    console.warn('PostgreSQL unavailable; continuing in degraded local mode.', error);
  }

  server.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

bootstrap();

process.on('SIGINT', async () => {
  try {
    await prisma.$disconnect();
  } catch {
    // Prisma may not be connected yet in local startup scenarios.
  }

  server.close(() => process.exit(0));
});
