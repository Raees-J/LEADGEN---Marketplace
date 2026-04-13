import { generateUUID } from '../../utils/uuid';
import prisma from '../../infrastructure/database/PrismaClient';

export class NotificationService {
  async create(userId: string, type: string, title: string, message: string, data?: any): Promise<void> {
    await prisma.notification.create({
      data: {
        id: generateUUID(),
        userId,
        type,
        title,
        message,
        data,
        read: false
      }
    });
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false): Promise<any[]> {
    return prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly && { read: false })
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
  }

  async markAsRead(notificationId: string): Promise<void> {
    await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true }
    });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true }
    });
  }
}
