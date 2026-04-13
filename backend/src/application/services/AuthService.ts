import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { generateUUID } from '../../utils/uuid';
import { User, UserRole } from '../../domain/entities/User';
import { UserRepository } from '../../infrastructure/repositories/UserRepository';

export class AuthService {
  constructor(private userRepo: UserRepository) {}

  async register(email: string, password: string, role: UserRole, firstName: string, lastName: string): Promise<{ user: User; token: string }> {
    const existing = await this.userRepo.findByEmail(email);
    if (existing) throw new Error('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User(generateUUID(), email, passwordHash, role, firstName, lastName);
    
    await this.userRepo.save(user);
    const token = this.generateToken(user);
    
    return { user, token };
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new Error('Invalid credentials');

    if (!user.isActive) throw new Error('Account is inactive');

    const token = this.generateToken(user);
    return { user, token };
  }

  private generateToken(user: User): string {
    const secret = process.env.JWT_SECRET || 'secret';
    
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      secret,
      { expiresIn: '7d' }
    );
  }

  verifyToken(token: string): any {
    return jwt.verify(token, process.env.JWT_SECRET || 'secret');
  }
}
