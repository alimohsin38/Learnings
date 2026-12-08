import http from 'node:http';
import app from './app';
import { connectDB } from './config/db';
import { env, validateRequiredEnv } from './config/env';
import { seedDefaultUsers } from './scripts/seedUsers';

const server: http.Server = http.createServer(app);

async function startServer(): Promise<void> {
  try {
    validateRequiredEnv();
    await connectDB();
    await seedDefaultUsers();
    const port = env.PORT;
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default server;
