// sockets/setupSocketEvents.ts
import { Socket, Server as SocketServer } from 'socket.io';
import { prisma } from '../database/db';

type SendMessagePayload = {
  chatId: string;
  content: string;
  type: 'TEXT' | 'IMAGE';
  fileUrl?: string;
  fileName?: string;
  clientTempId?: string; // <-- echoed back to client
};

export const setupSocketEvents = (io: SocketServer): void => {
  io.on('connection', async (socket: Socket) => {
    console.log(socket.id, 'socket connected');

    // Get userId from auth (prefer decode token in production)
    const userId: string | undefined =
      (socket.handshake.auth && (socket.handshake.auth as any).userId) ||
      (socket.data && (socket.data as any).userId);

    if (!userId) {
      console.warn('No userId on socket, disconnecting.');
      socket.disconnect(true);
      return;
    }

    try {
      await prisma.user.update({
        where: { id: userId },
        data: { status: 'ONLINE' }
      });
      io.emit('userStatus', { userId, status: 'ONLINE' });
    } catch (e) {
      console.error('Failed to set ONLINE:', e);
    }

    // Allow both a string or { chatId }
    socket.on('joinChat', (payload: string | { chatId: string }) => {
      const chatId = typeof payload === 'string' ? payload : payload?.chatId;
      if (!chatId) return;
      socket.join(chatId);
      // (Optional) notify room members
      // socket.to(chatId).emit('userJoined', { userId });
    });

    socket.on('leaveChat', (payload: string | { chatId: string }) => {
      const chatId = typeof payload === 'string' ? payload : payload?.chatId;
      if (!chatId) return;
      socket.leave(chatId);
    });

    socket.on('sendMessage', async (data: SendMessagePayload) => {
      console.log(data,"data")
      try {
        const { chatId, content, type, fileUrl, fileName, clientTempId } = data;
        if (!chatId || !content || !type) return;

        const created = await prisma.message.create({
          data: {
            chatId,
            senderId: userId!,
            content,
            type, // 'TEXT' | 'IMAGE' in DB
            fileUrl,
            fileName
          },
          include: {
            sender:true 
          }
        });

        // Normalize to UI-friendly shape:
        const normalized = {
          id: created.id,
          chatId: created.chatId,
          senderId: created.senderId,
          sender: created.sender,
          content: created.content,
          type: created.type === 'IMAGE' ? 'image' : 'text',
          fileUrl: created.fileUrl ?? null,
          fileName: created.fileName ?? null,
          createdAt: created.createdAt,
          isRead: false,
          clientTempId: clientTempId ?? null
        };
        io.to(chatId).emit('newMessage', normalized);
        io.to(chatId).emit('notification', {
          type: 'MESSAGE',
          content: `New message in ${chatId}`
        });
      } catch (e) {
        console.error('sendMessage error:', e);
        // Optionally notify sender about failure
        socket.emit('message:error', {
          reason: 'CREATE_FAILED',
          detail: (e as Error).message
        });
      }
    });

    // Typing
    socket.on('typing', ({ chatId }: { chatId: string }) => {
      if (!chatId) return;
      socket.to(chatId).emit('typing', { chatId, userId, isTyping: true });
    });
    socket.on('typing:stop', ({ chatId }: { chatId: string }) => {
      if (!chatId) return;
      socket.to(chatId).emit('typing', { chatId, userId, isTyping: false });
    });

    // Read receipts
    socket.on('readMessage', async ({ chatId, messageId }: { chatId: string; messageId: string }) => {
      try {
        await prisma.message.update({
          where: { id: messageId },
          data: { isRead: true }
        });
        io.to(chatId).emit('message:read', { chatId, messageId });
      } catch (e) {
        console.error('readMessage error:', e);
      }
    });

    socket.on('userStatus', async (status: 'ONLINE' | 'OFFLINE' | 'AWAY') => {
      try {
        await prisma.user.update({ where: { id: userId! }, data: { status } });
        io.emit('userStatus', { userId, status });
      } catch (e) {
        console.error('userStatus error:', e);
      }
    });

    socket.on('disconnect', async () => {
      setTimeout(async () => {
        const stillHere = io.sockets.sockets.get(socket.id);
        if (!stillHere) {
          try {
            await prisma.user.update({
              where: { id: userId! },
              data: { status: 'OFFLINE', lastSeen: new Date() }
            });
            io.emit('userStatus', { userId, status: 'OFFLINE' });
          } catch (e) {
            console.error('OFFLINE update error:', e);
          }
        }
      }, 30000);
    });
  });
};
