import { createServer } from 'http';
import express, { Request, Response, NextFunction } from "express";
import { Server, Socket } from 'socket.io';
import { initSocket } from './config/socket';
import { setupSocketEvents } from './sockets/index';
import authRoutes from './routes/auth';
import chatRoutes from './routes/chat';
import messageRoutes from './routes/message';
import fileRoutes from './routes/file';
import notificationRoutes from './routes/notification';
import userRoutes from "./routes/user"
import cors from "cors";
const app = express();
app.use(cors())
const server = createServer(app);
const io = initSocket(server);
setupSocketEvents(io);

app.get('/api/v1/health', (req: Request, res: Response) => {
  res.send('<h1>Hello world</h1>');
});

app.get('/', (req: Request, res: Response) => {
  res.json({
    message: "hello world"
  });
});

app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/chats', chatRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/files', fileRoutes);
app.use('/api/v1/notifications', notificationRoutes);



// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});