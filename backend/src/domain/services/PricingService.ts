export interface PricingTier {
  name: string;
  completenessThreshold: number;
  basePrice: number;
  multiplier: number;
}

export class PricingService {
  private static readonly TIERS: PricingTier[] = [
    { name: 'Standard', completenessThreshold: 0, basePrice: 20, multiplier: 1.0 },
    { name: 'Enhanced', completenessThreshold: 50, basePrice: 25, multiplier: 1.25 },
    { name: 'Premium', completenessThreshold: 80, basePrice: 30, multiplier: 1.5 }
  ];

  static calculatePrice(completenessScore: number, agentPerformanceMultiplier: number = 1.0): number {
    const tier = this.getTier(completenessScore);
    const basePrice = tier.basePrice;
    const scoreBonus = Math.floor((completenessScore - tier.completenessThreshold) / 10);
    
    const price = (basePrice + scoreBonus) * agentPerformanceMultiplier;
    
    return Math.round(price * 100) / 100; // Round to 2 decimals
  }

  static getTier(completenessScore: number): PricingTier {
    const sortedTiers = [...this.TIERS].sort((a, b) => b.completenessThreshold - a.completenessThreshold);
    
    for (const tier of sortedTiers) {
      if (completenessScore >= tier.completenessThreshold) {
        return tier;
      }
    }
    
    return this.TIERS[0];
  }

  static calculateAgentCommission(leadPrice: number, agentTier: string): number {
    const commissionRates: Record<string, number> = {
      'NEW': 0.60,
      'VERIFIED': 0.65,
      'PREMIUM': 0.70,
      'TOP': 0.75
    };
    
    const rate = commissionRates[agentTier] || 0.60;
    return Math.round(leadPrice * rate * 100) / 100;
  }

  static calculatePlatformFee(leadPrice: number): number {
    const feeRate = 0.15; // 15% platform fee
    return Math.round(leadPrice * feeRate * 100) / 100;
  }

  static getBulkDiscount(quantity: number): number {
    if (quantity >= 100) return 0.20; // 20% discount
    if (quantity >= 50) return 0.15;  // 15% discount
    if (quantity >= 20) return 0.10;  // 10% discount
    if (quantity >= 10) return 0.05;  // 5% discount
    return 0;
  }
}
