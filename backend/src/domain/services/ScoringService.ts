export interface LeadData {
  customerName: string;
  phoneNumber: string;
  dealershipName: string;
  email?: string;
  idNumber?: string;
  monthlyIncome?: number;
  employmentStatus?: string;
  debtAmount?: number;
  additionalInfo?: string;
}

export class ScoringService {
  static calculateCompletenessScore(data: LeadData): number {
    let score = 0;
    
    // Required fields (70 points)
    if (data.customerName && data.customerName.length >= 2) score += 20;
    if (data.phoneNumber && this.isValidPhoneNumber(data.phoneNumber)) score += 25;
    if (data.dealershipName && data.dealershipName.length >= 2) score += 25;
    
    // Optional but valuable fields (30 points)
    if (data.email && this.isValidEmail(data.email)) score += 10;
    if (data.idNumber && this.isValidIDNumber(data.idNumber)) score += 10;
    if (data.monthlyIncome && data.monthlyIncome > 0) score += 5;
    if (data.debtAmount && data.debtAmount > 0) score += 5;
    
    return Math.min(score, 100);
  }

  static isValidPhoneNumber(phone: string): boolean {
    return /^\+27[0-9]{9}$/.test(phone);
  }

  static isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  static isValidIDNumber(idNumber: string): boolean {
    // South African ID number validation (13 digits)
    if (!/^\d{13}$/.test(idNumber)) return false;
    
    // Basic Luhn algorithm check
    const digits = idNumber.split('').map(Number);
    let sum = 0;
    
    for (let i = 0; i < 12; i++) {
      if (i % 2 === 0) {
        sum += digits[i];
      } else {
        const doubled = digits[i] * 2;
        sum += doubled > 9 ? doubled - 9 : doubled;
      }
    }
    
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === digits[12];
  }

  static assessLeadQuality(completenessScore: number, verificationSpeed: number): string {
    if (completenessScore >= 80 && verificationSpeed <= 24) return 'EXCELLENT';
    if (completenessScore >= 60 && verificationSpeed <= 48) return 'GOOD';
    if (completenessScore >= 40) return 'FAIR';
    return 'POOR';
  }
}
