import crypto from 'crypto';
import prisma from '../../infrastructure/database/PrismaClient';
import { logger } from '../../infrastructure/monitoring/Logger';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateType?: 'EXACT' | 'SIMILAR_PHONE' | 'SIMILAR_NAME' | 'COOLDOWN' | 'SAME_DEALERSHIP';
  existingLead?: any;
  canSubmit: boolean;
  message: string;
  cooldownEndsAt?: Date;
  requiresConfirmation?: boolean;
}

export class DuplicateDetectionService {
  // Configuration
  private readonly COOLDOWN_PERIOD_DAYS = 90;
  private readonly REJECTED_LEAD_COOLDOWN_DAYS = 30;
  private readonly PHONE_SIMILARITY_THRESHOLD = 0.9;
  private readonly NAME_SIMILARITY_THRESHOLD = 0.8;
  private readonly MAX_DUPLICATES_PER_MONTH = 3;
  private readonly DUPLICATE_PENALTY_POINTS = 10;

  /**
   * Normalize phone number for consistent comparison
   * Removes spaces, dashes, parentheses, and country code
   */
  normalizePhone(phone: string): string {
    // Remove all non-digit characters
    let normalized = phone.replace(/\D/g, '');
    
    // Remove country code if present (27 for South Africa)
    if (normalized.startsWith('27')) {
      normalized = '0' + normalized.substring(2);
    }
    
    // Remove leading zeros for comparison
    return normalized.replace(/^0+/, '');
  }

  /**
   * Create hash of phone number for fast lookups
   */
  hashPhone(phone: string): string {
    const normalized = this.normalizePhone(phone);
    return crypto.createHash('sha256').update(normalized).digest('hex');
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix: number[][] = [];

    for (let i = 0; i <= len1; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }

    return matrix[len1][len2];
  }

  /**
   * Calculate similarity score between two strings (0-1)
   */
  calculateSimilarity(str1: string, str2: string): number {
    const distance = this.levenshteinDistance(
      str1.toLowerCase(),
      str2.toLowerCase()
    );
    const maxLength = Math.max(str1.length, str2.length);
    return maxLength === 0 ? 1 : 1 - distance / maxLength;
  }

  /**
   * Check for exact duplicate (same phone + same dealership)
   */
  async checkExactDuplicate(
    phoneNumber: string,
    dealershipName: string
  ): Promise<any | null> {
    const phoneHash = this.hashPhone(phoneNumber);

    const existingLead = await prisma.lead.findFirst({
      where: {
        phoneNumber: {
          contains: this.normalizePhone(phoneNumber),
        },
        dealershipName,
        status: {
          in: ['SUBMITTED', 'PENDING_VERIFICATION', 'VERIFIED', 'AVAILABLE', 'RESERVED', 'SOLD'],
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return existingLead;
  }

  /**
   * Check if phone number is in cooldown period
   */
  async checkCooldownPeriod(phoneNumber: string): Promise<DuplicateCheckResult | null> {
    const phoneHash = this.hashPhone(phoneNumber);
    const normalizedPhone = this.normalizePhone(phoneNumber);

    const recentLeads = await prisma.lead.findMany({
      where: {
        phoneNumber: {
          contains: normalizedPhone,
        },
        status: {
          in: ['SUBMITTED', 'PENDING_VERIFICATION', 'VERIFIED', 'AVAILABLE', 'RESERVED', 'SOLD'],
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 1,
    });

    if (recentLeads.length === 0) {
      return null;
    }

    const recentLead = recentLeads[0];
    const daysSinceSubmission = Math.floor(
      (Date.now() - new Date(recentLead.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );

    // Check if lead was rejected - shorter cooldown
    if (recentLead.status === 'REJECTED') {
      if (daysSinceSubmission < this.REJECTED_LEAD_COOLDOWN_DAYS) {
        const cooldownEndsAt = new Date(recentLead.createdAt);
        cooldownEndsAt.setDate(cooldownEndsAt.getDate() + this.REJECTED_LEAD_COOLDOWN_DAYS);

        return {
          isDuplicate: true,
          duplicateType: 'COOLDOWN',
          existingLead: recentLead,
          canSubmit: false,
          message: `This customer was recently rejected. Please wait until ${cooldownEndsAt.toLocaleDateString()} before resubmitting.`,
          cooldownEndsAt,
        };
      }
      return null; // Cooldown expired for rejected lead
    }

    // Regular cooldown period
    if (daysSinceSubmission < this.COOLDOWN_PERIOD_DAYS) {
      const cooldownEndsAt = new Date(recentLead.createdAt);
      cooldownEndsAt.setDate(cooldownEndsAt.getDate() + this.COOLDOWN_PERIOD_DAYS);

      return {
        isDuplicate: true,
        duplicateType: 'COOLDOWN',
        existingLead: recentLead,
        canSubmit: false,
        message: `This customer was recently submitted. Please wait until ${cooldownEndsAt.toLocaleDateString()} before submitting again.`,
        cooldownEndsAt,
      };
    }

    return null; // Cooldown expired
  }

  /**
   * Check for similar phone numbers (potential typos)
   */
  async checkSimilarPhones(phoneNumber: string): Promise<any[]> {
    const normalized = this.normalizePhone(phoneNumber);
    
    // Get all active leads
    const recentLeads = await prisma.lead.findMany({
      where: {
        status: {
          in: ['SUBMITTED', 'PENDING_VERIFICATION', 'VERIFIED', 'AVAILABLE', 'RESERVED', 'SOLD'],
        },
        createdAt: {
          gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
        },
      },
      select: {
        id: true,
        phoneNumber: true,
        customerName: true,
        dealershipName: true,
        status: true,
        createdAt: true,
      },
    });

    // Find similar phone numbers
    const similarLeads = recentLeads.filter(lead => {
      const leadPhone = this.normalizePhone(lead.phoneNumber);
      const similarity = this.calculateSimilarity(normalized, leadPhone);
      return similarity >= this.PHONE_SIMILARITY_THRESHOLD && similarity < 1;
    });

    return similarLeads;
  }

  /**
   * Check for similar customer names
   */
  async checkSimilarNames(
    customerName: string,
    phoneNumber: string
  ): Promise<any[]> {
    const recentLeads = await prisma.lead.findMany({
      where: {
        status: {
          in: ['SUBMITTED', 'PENDING_VERIFICATION', 'VERIFIED', 'AVAILABLE', 'RESERVED', 'SOLD'],
        },
        createdAt: {
          gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        },
      },
      select: {
        id: true,
        phoneNumber: true,
        customerName: true,
        dealershipName: true,
        status: true,
        createdAt: true,
      },
    });

    const similarLeads = recentLeads.filter(lead => {
      const nameSimilarity = this.calculateSimilarity(
        customerName.toLowerCase(),
        lead.customerName.toLowerCase()
      );
      return nameSimilarity >= this.NAME_SIMILARITY_THRESHOLD && nameSimilarity < 1;
    });

    return similarLeads;
  }

  /**
   * Comprehensive duplicate check
   */
  async checkForDuplicates(
    phoneNumber: string,
    customerName: string,
    dealershipName: string,
    agentId: string
  ): Promise<DuplicateCheckResult> {
    try {
      // 1. Check for exact duplicate (same phone + same dealership)
      const exactDuplicate = await this.checkExactDuplicate(phoneNumber, dealershipName);
      if (exactDuplicate) {
        await this.recordViolation(agentId, 'EXACT_DUPLICATE', phoneNumber, exactDuplicate.id);
        
        return {
          isDuplicate: true,
          duplicateType: 'SAME_DEALERSHIP',
          existingLead: exactDuplicate,
          canSubmit: false,
          message: `This customer has already been submitted to ${dealershipName}. Duplicate submissions are not allowed.`,
        };
      }

      // 2. Check cooldown period (same phone, different dealership)
      const cooldownCheck = await this.checkCooldownPeriod(phoneNumber);
      if (cooldownCheck) {
        await this.recordViolation(agentId, 'COOLDOWN_VIOLATION', phoneNumber);
        return cooldownCheck;
      }

      // 3. Check for similar phone numbers (potential typos)
      const similarPhones = await this.checkSimilarPhones(phoneNumber);
      if (similarPhones.length > 0) {
        return {
          isDuplicate: true,
          duplicateType: 'SIMILAR_PHONE',
          existingLead: similarPhones[0],
          canSubmit: true,
          requiresConfirmation: true,
          message: `A similar phone number was found. Please confirm this is a different customer.`,
        };
      }

      // 4. Check for similar names
      const similarNames = await this.checkSimilarNames(customerName, phoneNumber);
      if (similarNames.length > 0) {
        return {
          isDuplicate: true,
          duplicateType: 'SIMILAR_NAME',
          existingLead: similarNames[0],
          canSubmit: true,
          requiresConfirmation: true,
          message: `A customer with a similar name was found. Please confirm this is a different person.`,
        };
      }

      // No duplicates found
      return {
        isDuplicate: false,
        canSubmit: true,
        message: 'No duplicates found',
      };
    } catch (error: any) {
      logger.error('Duplicate check failed', { error: error.message, phoneNumber });
      
      // On error, allow submission but log the issue
      return {
        isDuplicate: false,
        canSubmit: true,
        message: 'Duplicate check completed',
      };
    }
  }

  /**
   * Record duplicate check entry
   */
  async recordDuplicateCheck(
    phoneNumber: string,
    customerName: string,
    dealershipName: string,
    agentId: string,
    leadId: string,
    status: string
  ): Promise<void> {
    const phoneHash = this.hashPhone(phoneNumber);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.COOLDOWN_PERIOD_DAYS);

    await prisma.duplicateCheck.create({
      data: {
        phoneNumber,
        phoneNumberHash: phoneHash,
        customerName,
        dealershipName,
        agentId,
        leadId,
        status,
        expiresAt,
      },
    });
  }

  /**
   * Record agent violation
   */
  async recordViolation(
    agentId: string,
    type: string,
    phoneNumber?: string,
    leadId?: string
  ): Promise<void> {
    const severity = type === 'EXACT_DUPLICATE' ? 'HIGH' : 'MEDIUM';
    const penaltyPoints = type === 'EXACT_DUPLICATE' ? this.DUPLICATE_PENALTY_POINTS : 5;

    await prisma.agentViolation.create({
      data: {
        agentId,
        type,
        severity,
        description: `Duplicate submission attempt detected`,
        phoneNumber,
        leadId,
        penaltyApplied: true,
        penaltyPoints,
      },
    });

    logger.warn('Agent violation recorded', { agentId, type, phoneNumber });
  }

  /**
   * Get agent violation history
   */
  async getAgentViolations(agentId: string, days: number = 30): Promise<any> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const violations = await prisma.agentViolation.findMany({
      where: {
        agentId,
        createdAt: { gte: since },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalPenaltyPoints = violations.reduce(
      (sum, v) => sum + v.penaltyPoints,
      0
    );

    return {
      violations,
      totalCount: violations.length,
      last30Days: violations.length,
      penaltyPoints: totalPenaltyPoints,
    };
  }

  /**
   * Check if agent should be suspended
   */
  async shouldSuspendAgent(agentId: string): Promise<boolean> {
    const violations = await this.getAgentViolations(agentId, 30);
    return violations.totalCount >= 5; // 5 violations in 30 days = suspension
  }

  /**
   * Clean up expired duplicate checks
   */
  async cleanupExpiredChecks(): Promise<number> {
    const result = await prisma.duplicateCheck.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
      },
    });

    logger.info('Cleaned up expired duplicate checks', { count: result.count });
    return result.count;
  }
}
