import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';

export function initializeSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    socket.on('join-room', (tenantId: string) => {
      socket.join(tenantId);
    });

    socket.on('disconnect', () => {
      // Socket cleanup is handled here for future features.
    });
  });

  return io;
}
