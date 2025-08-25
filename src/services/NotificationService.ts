import { NotificationType } from '@prisma/client';
import { prisma } from '../database/db';


export async function createNotification(userId: string, type: NotificationType, message: string, data?: any) {
  return prisma.notification.create({
    data: {
      userId,
      type,
      message,
      data,
    },
  });
}

export async function getUserNotifications(userId: string, unreadOnly: boolean = false) {
  return prisma.notification.findMany({
    where: {
      userId,
      ...(unreadOnly ? { readAt: null } : {}),
    },
    orderBy: { createdAt: 'desc' },
  }); 
}

export async function markNotificationAsRead(notificationId: string) {
  return prisma.notification.update({
    where: { id: notificationId },
    data: { readAt: new Date() },
  });
}
// Add more methods as needed