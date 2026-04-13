import cron from 'node-cron';
import { leadQueue } from '../queue/LeadQueue';
import prisma from '../database/PrismaClient';
import { logger } from '../monitoring/Logger';

export function initializeCronJobs() {
  // Release expired reservations every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    logger.info('Running expired reservation cleanup');
    await leadQueue.add('release-expired-reservations', {});
  });

  // Update agent scores daily at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running daily agent score updates');
    
    const agents = await prisma.user.findMany({
      where: { role: 'AGENT' },
      select: { id: true }
    });

    for (const agent of agents) {
      await leadQueue.add('update-agent-score', { agentId: agent.id });
    }
  });

  // Clean up old notifications (older than 30 days)
  cron.schedule('0 2 * * *', async () => {
    logger.info('Cleaning up old notifications');
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const deleted = await prisma.notification.deleteMany({
      where: {
        createdAt: { lt: thirtyDaysAgo },
        read: true
      }
    });

    logger.info(`Deleted ${deleted.count} old notifications`);
  });

  // Generate daily reports at 6 AM
  cron.schedule('0 6 * * *', async () => {
    logger.info('Generating daily reports');
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = await prisma.lead.groupBy({
      by: ['status'],
      where: {
        createdAt: {
          gte: yesterday,
          lt: today
        }
      },
      _count: true
    });

    logger.info('Daily lead stats', { stats });
  });

  logger.info('Cron jobs initialized');
}
