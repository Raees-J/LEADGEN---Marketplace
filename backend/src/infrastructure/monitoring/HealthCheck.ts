import prisma from '../database/PrismaClient';
import { SMSFactoryService } from '../external-services/SMSFactoryService';
import { createClient } from 'redis';

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  checks: {
    database: 'connected' | 'disconnected';
    redis: 'connected' | 'disconnected';
    sms: 'operational' | 'down';
  };
}

export class HealthCheckService {
  private smsService: SMSFactoryService;
  private redisClient: ReturnType<typeof createClient>;

  constructor() {
    this.smsService = new SMSFactoryService();
    this.redisClient = createClient({ url: process.env.REDIS_URL });
  }

  async checkHealth(): Promise<HealthStatus> {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkSMS()
    ]);

    const dbStatus = checks[0].status === 'fulfilled' ? 'connected' : 'disconnected';
    const redisStatus = checks[1].status === 'fulfilled' ? 'connected' : 'disconnected';
    const smsStatus = checks[2].status === 'fulfilled' ? 'operational' : 'down';

    const allHealthy = checks.every(check => check.status === 'fulfilled');

    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: dbStatus,
        redis: redisStatus,
        sms: smsStatus
      }
    };
  }

  private async checkDatabase(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  }

  private async checkRedis(): Promise<void> {
    if (!this.redisClient.isOpen) {
      await this.redisClient.connect();
    }
    await this.redisClient.ping();
  }

  private async checkSMS(): Promise<void> {
    const healthy = await this.smsService.healthCheck();
    if (!healthy) throw new Error('SMS service unhealthy');
  }
}
