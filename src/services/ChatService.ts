import { PrismaClient, ChatType, ParticipantRole } from '@prisma/client';
import { AuthError } from '../utils/errors';
import { prisma } from '../database/db';


export async function createChat(userId: string, type: ChatType, participants: string[]) {
  if (participants.length < 1) throw new Error('At least one participant required');

  const chat = await prisma.chat.create({
    data: { type },
  });

  // Add creator as admin
  await prisma.chatParticipant.create({
    data: {
      chatId: chat.id,
      userId,
      role: ParticipantRole.ADMIN,
    },
  });

  // Add other participants
  for (const participantId of participants) {
    if (participantId !== userId) {
      await prisma.chatParticipant.create({
        data: {
          chatId: chat.id,
          userId: participantId,
          role: ParticipantRole.MEMBER,
        },
      });
    }
  }

  return chat;
}

export async function getUserChats(userId: string) {
  const participants = await prisma.chatParticipant.findMany({
    where: { userId },
    include: {
      chat: {
        include: {
          participants: {
            include: { user: true },
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      },
    },
  });

  return participants.map(p => p.chat);
}

export async function getChatById(chatId: string, userId: string) {
  const participant = await prisma.chatParticipant.findFirst({
    where: { chatId, userId },
  });

  if (!participant) throw new AuthError('Not a participant in this chat');

  return prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      participants: { include: { user: true } },
      messages: {
        include: { sender: true, attachments: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}
// Add more methods as needed