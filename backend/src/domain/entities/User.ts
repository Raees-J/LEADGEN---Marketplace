export enum UserRole {
  AGENT = 'AGENT',
  BUYER = 'BUYER',
  ADMIN = 'ADMIN'
}

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly role: UserRole,
    public readonly firstName: string,
    public readonly lastName: string,
    public isActive: boolean = true,
    public emailVerified: boolean = false,
    public phoneNumber?: string,
    public companyId?: string
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  isAgent(): boolean {
    return this.role === UserRole.AGENT;
  }

  isBuyer(): boolean {
    return this.role === UserRole.BUYER;
  }

  isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }
}
