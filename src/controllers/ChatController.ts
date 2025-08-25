import { Request, Response } from 'express';
import { z } from 'zod';
import { createChat, getUserChats, getChatById } from '../services/ChatService';

const createChatSchema = z.object({
  type: z.enum(['ONE_TO_ONE', 'GROUP', 'PERSONAL', 'CHANNEL']),
  participants: z.array(z.string()).min(1),
});

const getChatSchema = z.object({
  chatId: z.string(),
});

export class ChatController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { type, participants } = createChatSchema.parse(req.body);
      const userId = (req as any).userId;
      const chat = await createChat(userId, type, participants);
      res.status(201).json(chat);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async getUserChats(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const chats = await getUserChats(userId);
      res.status(200).json(chats);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async getChatById(req: Request, res: Response): Promise<void> {
    try {
      const { chatId } = getChatSchema.parse(req.params);
      const userId = (req as any).userId;
      const chat = await getChatById(chatId, userId);
      if (!chat) {
        res.status(404).json({ message: 'Chat not found' });
        return;
      }
      res.status(200).json(chat);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }
}