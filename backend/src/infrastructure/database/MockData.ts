// Mock data for demonstration purposes when database is not available
export const mockUsers = [
  {
    id: '1',
    email: 'agent@test.com',
    role: 'AGENT',
    firstName: 'John',
    lastName: 'Agent',
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '2',
    email: 'buyer@test.com',
    role: 'BUYER',
    firstName: 'Jane',
    lastName: 'Buyer',
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '3',
    email: 'admin@test.com',
    role: 'ADMIN',
    firstName: 'Admin',
    lastName: 'User',
    isActive: true,
    createdAt: new Date()
  }
];

export const mockLeads = [
  {
    id: '1',
    agentId: '1',
    status: 'AVAILABLE',
    customerName: 'John Doe',
    customerPhone: '+27123456789',
    customerEmail: 'john@example.com',
    debtAmount: 50000,
    monthlyIncome: 15000,
    employmentStatus: 'EMPLOYED',
    consentGiven: true,
    price: 250,
    createdAt: new Date()
  },
  {
    id: '2',
    agentId: '1',
    status: 'SOLD',
    customerName: 'Jane Smith',
    customerPhone: '+27987654321',
    customerEmail: 'jane@example.com',
    debtAmount: 75000,
    monthlyIncome: 20000,
    employmentStatus: 'EMPLOYED',
    consentGiven: true,
    price: 350,
    buyerId: '2',
    createdAt: new Date()
  }
];

export const mockWalletTransactions = [
  {
    id: '1',
    userId: '2',
    type: 'CREDIT',
    amount: 1000,
    balanceAfter: 1000,
    description: 'Wallet top-up',
    createdAt: new Date()
  },
  {
    id: '2',
    userId: '2',
    type: 'DEBIT',
    amount: 350,
    balanceAfter: 650,
    description: 'Lead purchase',
    leadId: '2',
    createdAt: new Date()
  }
];

export const mockDisputes = [
  {
    id: '1',
    leadId: '2',
    raisedBy: '2',
    reason: 'Customer information was incorrect',
    status: 'open',
    createdAt: new Date(),
    lead: mockLeads[1],
    raiser: mockUsers[1]
  }
];