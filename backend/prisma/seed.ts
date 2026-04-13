import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test users
  const passwordHash = await bcrypt.hash('password123', 10);

  const agent = await prisma.user.upsert({
    where: { email: 'agent@test.com' },
    update: {},
    create: {
      id: 'agent-1',
      email: 'agent@test.com',
      passwordHash,
      role: 'AGENT',
      firstName: 'John',
      lastName: 'Agent',
      isActive: true,
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@test.com' },
    update: {},
    create: {
      id: 'buyer-1',
      email: 'buyer@test.com',
      passwordHash,
      role: 'BUYER',
      firstName: 'Jane',
      lastName: 'Buyer',
      isActive: true,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      id: 'admin-1',
      email: 'admin@test.com',
      passwordHash,
      role: 'ADMIN',
      firstName: 'Admin',
      lastName: 'User',
      isActive: true,
    },
  });

  console.log('✅ Created users:', { agent: agent.email, buyer: buyer.email, admin: admin.email });

  // Create sample leads
  const lead1 = await prisma.lead.create({
    data: {
      id: 'lead-1',
      agentId: agent.id,
      customerName: 'John Doe',
      phoneNumber: '+27123456789',
      dealershipName: 'Premium Motors',
      customerEmail: 'john.doe@example.com',
      idNumber: '8001015009087',
      monthlyIncome: 25000,
      totalDebtAmount: 150000,
      employmentStatus: 'EMPLOYED',
      employerName: 'Tech Corp',
      status: 'AVAILABLE',
      completenessScore: 85,
      qualityScore: 90,
      consentGiven: true,
      dataAccuracyConfirmed: true,
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      id: 'lead-2',
      agentId: agent.id,
      customerName: 'Sarah Smith',
      phoneNumber: '+27129876543',
      dealershipName: 'City Auto Sales',
      customerEmail: 'sarah.smith@example.com',
      monthlyIncome: 18000,
      totalDebtAmount: 80000,
      employmentStatus: 'EMPLOYED',
      status: 'AVAILABLE',
      completenessScore: 70,
      qualityScore: 75,
      consentGiven: true,
      dataAccuracyConfirmed: true,
    },
  });

  const lead3 = await prisma.lead.create({
    data: {
      id: 'lead-3',
      agentId: agent.id,
      customerName: 'Michael Johnson',
      phoneNumber: '+27134567890',
      dealershipName: 'Elite Vehicles',
      customerEmail: 'michael.j@example.com',
      idNumber: '7505125009088',
      monthlyIncome: 35000,
      totalDebtAmount: 200000,
      employmentStatus: 'EMPLOYED',
      employerName: 'Finance Solutions',
      creditScore: 720,
      status: 'AVAILABLE',
      completenessScore: 95,
      qualityScore: 95,
      consentGiven: true,
      dataAccuracyConfirmed: true,
      vehicleInterest: true,
      vehicleType: 'SUV',
      vehicleBudget: 450000,
    },
  });

  console.log('✅ Created sample leads:', { lead1: lead1.id, lead2: lead2.id, lead3: lead3.id });

  console.log('🎉 Seeding completed successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Agent: agent@test.com / password123');
  console.log('   Buyer: buyer@test.com / password123');
  console.log('   Admin: admin@test.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
