import { Server as SocketServer } from 'socket.io';
import { Server } from 'http';
import { AuthService } from '../services/AuthService';

export const initSocket = (server: Server): SocketServer => {
  const io = new SocketServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = AuthService.verifyToken(token);
      socket.data.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  return io;
};