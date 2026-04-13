import prisma from '../database/PrismaClient';
import { User, UserRole } from '../../domain/entities/User';

export class UserRepository {
  async save(user: User): Promise<void> {
    await prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        companyId: user.companyId,
        isActive: user.isActive,
        emailVerified: user.emailVerified
      },
      update: {
        isActive: user.isActive,
        emailVerified: user.emailVerified
      }
    });
  }

  async findById(id: string): Promise<User | null> {
    const data = await prisma.user.findUnique({ where: { id } });
    if (!data) return null;
    
    return new User(
      data.id, data.email, data.passwordHash, data.role as UserRole,
      data.firstName, data.lastName, data.isActive, data.emailVerified,
      data.phoneNumber || undefined, data.companyId || undefined
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const data = await prisma.user.findUnique({ where: { email } });
    if (!data) return null;
    
    return new User(
      data.id, data.email, data.passwordHash, data.role as UserRole,
      data.firstName, data.lastName, data.isActive, data.emailVerified,
      data.phoneNumber || undefined, data.companyId || undefined
    );
  }
}
