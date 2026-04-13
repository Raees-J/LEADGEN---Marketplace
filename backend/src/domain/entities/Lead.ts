export enum LeadStatus {
  SUBMITTED = 'SUBMITTED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  SOLD = 'SOLD',
  DISPUTED = 'DISPUTED',
  CLOSED = 'CLOSED'
}

export interface LeadData {
  // Required Information
  customerName: string;
  phoneNumber: string;
  dealershipName: string;
  
  // Additional Information
  customerEmail?: string;
  idNumber?: string;
  monthlyIncome?: number;
  totalDebtAmount?: number;
  
  // Employment Information
  employmentStatus?: string;
  employerName?: string;
  workPhoneNumber?: string;
  
  // Personal Information
  dateOfBirth?: Date;
  maritalStatus?: string;
  dependents?: number;
  
  // Address Information
  homeAddress?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  
  // Financial Information
  bankName?: string;
  accountType?: string;
  creditScore?: number;
  existingLoans?: boolean;
  
  // Vehicle Information
  vehicleInterest?: boolean;
  vehicleType?: string;
  vehicleBudget?: number;
  tradeInVehicle?: boolean;
  
  // Consent and Verification
  consentGiven: boolean;
  dataAccuracyConfirmed: boolean;
  
  // Additional Notes
  additionalInfo?: string;
}

export class Lead {
  constructor(
    public readonly id: string,
    public readonly agentId: string,
    public readonly customerName: string,
    public readonly phoneNumber: string,
    public readonly dealershipName: string,
    public status: LeadStatus,
    public completenessScore: number,
    public qualityScore: number,
    public priceFrozen?: number,
    public buyerId?: string,
    public consentVerifiedAt?: Date,
    public reservedUntil?: Date,
    public leadData?: Partial<LeadData>
  ) {}

  canBePurchased(): boolean {
    return this.status === LeadStatus.AVAILABLE;
  }

  reserve(buyerId: string, minutes: number = 15): void {
    if (this.status !== LeadStatus.AVAILABLE) {
      throw new Error('Lead is not available for reservation');
    }
    this.status = LeadStatus.RESERVED;
    this.buyerId = buyerId;
    this.reservedUntil = new Date(Date.now() + minutes * 60000);
  }

  releaseReservation(): void {
    this.status = LeadStatus.AVAILABLE;
    this.buyerId = undefined;
    this.reservedUntil = undefined;
  }

  markAsSold(): void {
    if (this.status !== LeadStatus.RESERVED) {
      throw new Error('Lead must be reserved before marking as sold');
    }
    this.status = LeadStatus.SOLD;
  }

  verifyConsent(): void {
    if (this.status !== LeadStatus.PENDING_VERIFICATION) {
      throw new Error('Lead must be pending verification');
    }
    this.status = LeadStatus.VERIFIED;
    this.consentVerifiedAt = new Date();
  }

  rejectConsent(): void {
    this.status = LeadStatus.REJECTED;
  }

  calculateCompleteness(): number {
    if (!this.leadData) return 30; // Base score for required fields only
    
    let score = 30; // Base score for required fields (name, phone, dealership)
    
    // Additional Information (20 points)
    if (this.leadData.customerEmail) score += 5;
    if (this.leadData.idNumber) score += 10;
    if (this.leadData.monthlyIncome) score += 3;
    if (this.leadData.totalDebtAmount) score += 2;
    
    // Employment Information (15 points)
    if (this.leadData.employmentStatus) score += 5;
    if (this.leadData.employerName) score += 5;
    if (this.leadData.workPhoneNumber) score += 5;
    
    // Personal Information (10 points)
    if (this.leadData.dateOfBirth) score += 3;
    if (this.leadData.maritalStatus) score += 2;
    if (this.leadData.dependents !== undefined) score += 2;
    if (this.leadData.homeAddress) score += 3;
    
    // Address Information (10 points)
    if (this.leadData.city) score += 2;
    if (this.leadData.province) score += 3;
    if (this.leadData.postalCode) score += 2;
    if (this.leadData.homeAddress) score += 3;
    
    // Financial Information (10 points)
    if (this.leadData.bankName) score += 3;
    if (this.leadData.accountType) score += 2;
    if (this.leadData.creditScore) score += 5;
    
    // Vehicle Information (5 points)
    if (this.leadData.vehicleInterest) {
      score += 2;
      if (this.leadData.vehicleType) score += 1;
      if (this.leadData.vehicleBudget) score += 2;
    }
    
    return Math.min(score, 100);
  }

  calculateQualityScore(): number {
    let score = this.completenessScore;
    
    // Bonus for high-value leads
    if (this.leadData?.monthlyIncome && this.leadData.monthlyIncome > 20000) score += 5;
    if (this.leadData?.totalDebtAmount && this.leadData.totalDebtAmount > 100000) score += 5;
    if (this.leadData?.creditScore && this.leadData.creditScore > 700) score += 10;
    if (this.leadData?.employmentStatus === 'EMPLOYED') score += 5;
    if (this.leadData?.vehicleInterest) score += 3;
    
    // Penalty for risk factors
    if (this.leadData?.existingLoans) score -= 2;
    if (this.leadData?.employmentStatus === 'UNEMPLOYED') score -= 10;
    
    return Math.min(Math.max(score, 0), 100);
  }

  calculatePrice(): number {
    const basePrice = 50;
    const qualityMultiplier = this.qualityScore / 100;
    const completenessMultiplier = this.completenessScore / 100;
    
    const calculatedPrice = basePrice + (basePrice * qualityMultiplier * 2) + (basePrice * completenessMultiplier);
    
    return this.priceFrozen || Math.round(calculatedPrice);
  }

  updateScores(): void {
    this.completenessScore = this.calculateCompleteness();
    this.qualityScore = this.calculateQualityScore();
  }
}
