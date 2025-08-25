import { Request, Response } from 'express';
import { z } from 'zod';
import { getUserNotifications, markNotificationAsRead } from '../services/NotificationService';

const getNotificationsSchema = z.object({
  unreadOnly: z.boolean().optional(),
});

const markReadSchema = z.object({
  notificationId: z.string(),
});

export class NotificationController {
  static async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const { unreadOnly } = getNotificationsSchema.parse(req.query);
      const userId = (req as any).userId;
      const notifications = await getUserNotifications(userId, unreadOnly || false);
      res.status(200).json(notifications);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { notificationId } = markReadSchema.parse(req.params);
      const notification = await markNotificationAsRead(notificationId);
      res.status(200).json(notification);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }
}