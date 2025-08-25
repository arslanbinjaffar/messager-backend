import { Request, Response } from 'express';
import { z } from 'zod';
import { sendMessage, markMessageAsRead, getChatMessages } from '../services/MessageService';
import { upload } from '../services/FileService';

const sendMessageSchema = z.object({
  chatId: z.string(),
  content: z.string().optional(),
  type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'FILE', 'SYSTEM']),
});

const markReadSchema = z.object({
  messageId: z.string(),
});

export class MessageController {
  static async send(req: Request, res: Response): Promise<void> {
    try {
      // Handle file uploads
      await new Promise((resolve, reject) => {
        upload.array('files')(req, res, (err) => {
          if (err) reject(err);
          else resolve(undefined);
        });
      });

      const { chatId, content, type } = sendMessageSchema.parse(req.body);
      const senderId = (req as any).userId;
      const files = req.files as Express.Multer.File[] | undefined;
      const message = await sendMessage(chatId, senderId, content || '', type, files);
      res.status(201).json(message);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { messageId } = markReadSchema.parse(req.params);
      const userId = (req as any).userId;
      await markMessageAsRead(messageId, userId);
      res.status(200).json({ message: 'Marked as read' });
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async getChatMessages(req: Request, res: Response): Promise<void> {
    try {
      const chatId=req.query.chatId as string
      const messages=await getChatMessages(chatId);
      res.status(200).json({ messages });
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }
}



