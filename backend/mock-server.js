const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Mock data
const mockUsers = [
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

const mockLeads = [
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
    qualityScore: 85,
    completenessScore: 92,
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
    qualityScore: 78,
    completenessScore: 88,
    buyerId: '2',
    createdAt: new Date()
  },
  {
    id: '3',
    agentId: '1',
    status: 'AVAILABLE',
    customerName: 'Michael Johnson',
    customerPhone: '+27555123456',
    customerEmail: 'michael@example.com',
    debtAmount: 120000,
    monthlyIncome: 25000,
    employmentStatus: 'EMPLOYED',
    consentGiven: true,
    price: 450,
    qualityScore: 95,
    completenessScore: 98,
    createdAt: new Date()
  },
  {
    id: '4',
    agentId: '1',
    status: 'AVAILABLE',
    customerName: 'Sarah Wilson',
    customerPhone: '+27444987654',
    customerEmail: 'sarah@example.com',
    debtAmount: 35000,
    monthlyIncome: 12000,
    employmentStatus: 'EMPLOYED',
    consentGiven: true,
    price: 180,
    qualityScore: 72,
    completenessScore: 85,
    createdAt: new Date()
  },
  {
    id: '5',
    agentId: '1',
    status: 'AVAILABLE',
    customerName: 'David Brown',
    customerPhone: '+27333456789',
    customerEmail: 'david@example.com',
    debtAmount: 85000,
    monthlyIncome: 18000,
    employmentStatus: 'EMPLOYED',
    consentGiven: true,
    price: 320,
    qualityScore: 88,
    completenessScore: 90,
    createdAt: new Date()
  }
];

const mockWalletTransactions = [
  {
    id: '1',
    userId: '2',
    type: 'CREDIT',
    amount: 2000,
    balanceAfter: 2000,
    description: 'Wallet top-up',
    createdAt: new Date()
  },
  {
    id: '2',
    userId: '2',
    type: 'DEBIT',
    amount: 350,
    balanceAfter: 1650,
    description: 'Lead purchase',
    leadId: '2',
    createdAt: new Date()
  }
];

const mockDisputes = [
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

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());

// Mock authentication middleware
const mockAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    if (token === 'agent-token') {
      req.user = mockUsers[0];
    } else if (token === 'buyer-token') {
      req.user = mockUsers[1];
    } else if (token === 'admin-token') {
      req.user = mockUsers[2];
    }
  }
  next();
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Mock server running', timestamp: new Date() });
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = mockUsers.find(u => u.email === email);
  
  if (user && password === 'password123') {
    let token = 'agent-token';
    if (user.role === 'BUYER') token = 'buyer-token';
    if (user.role === 'ADMIN') token = 'admin-token';
    
    res.json({ user, token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, firstName, lastName, role } = req.body;
  
  const newUser = {
    id: String(mockUsers.length + 1),
    email,
    role: role || 'AGENT',
    firstName,
    lastName,
    isActive: true,
    createdAt: new Date()
  };
  
  mockUsers.push(newUser);
  
  let token = 'agent-token';
  if (newUser.role === 'BUYER') token = 'buyer-token';
  if (newUser.role === 'ADMIN') token = 'admin-token';
  
  res.json({ user: newUser, token });
});

// Lead endpoints
app.get('/api/leads/available', mockAuth, (req, res) => {
  const { minScore, maxPrice, minPrice, maxScore } = req.query;
  
  let availableLeads = mockLeads.filter(lead => lead.status === 'AVAILABLE');
  
  // Apply filters
  if (minScore) {
    availableLeads = availableLeads.filter(lead => lead.qualityScore >= parseInt(minScore));
  }
  
  if (maxScore) {
    availableLeads = availableLeads.filter(lead => lead.qualityScore <= parseInt(maxScore));
  }
  
  if (minPrice) {
    availableLeads = availableLeads.filter(lead => lead.price >= parseInt(minPrice));
  }
  
  if (maxPrice) {
    availableLeads = availableLeads.filter(lead => lead.price <= parseInt(maxPrice));
  }
  
  // Filter sensitive data for buyers - only show preview information
  const publicLeads = availableLeads.map(lead => ({
    id: lead.id,
    customerName: lead.customerName,
    customerEmail: lead.customerEmail ? lead.customerEmail.replace(/(.{2}).*(@.*)/, '$1***$2') : null, // Mask email
    customerPhone: lead.customerPhone ? lead.customerPhone.replace(/(\+27)(\d{2})(\d{3})(\d{4})/, '$1$2***$4') : null, // Mask phone
    debtAmount: lead.debtAmount,
    monthlyIncome: lead.monthlyIncome,
    employmentStatus: lead.employmentStatus,
    qualityScore: lead.qualityScore,
    completenessScore: lead.completenessScore,
    price: lead.price,
    status: lead.status,
    createdAt: lead.createdAt,
    // Hide sensitive fields until purchase
    consentGiven: undefined,
    agentId: undefined
  }));
  
  res.json({ leads: publicLeads });
});

app.get('/api/leads/my-leads', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userLeads = mockLeads.filter(lead => lead.agentId === req.user.id);
  res.json({ leads: userLeads });
});

app.get('/api/leads/purchased', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  // Get leads purchased by this buyer with full details
  const purchasedLeads = mockLeads.filter(lead => lead.buyerId === req.user.id);
  res.json({ leads: purchasedLeads });
});

app.post('/api/leads', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  // Calculate completeness score based on provided fields
  const calculateCompleteness = (data) => {
    let score = 30; // Base score for required fields
    
    // Additional Information (20 points)
    if (data.email) score += 5;
    if (data.idNumber) score += 10;
    if (data.monthlyIncome) score += 3;
    if (data.totalDebtAmount) score += 2;
    
    // Employment Information (15 points)
    if (data.employmentStatus) score += 5;
    if (data.employerName) score += 5;
    if (data.workPhoneNumber) score += 5;
    
    // Personal Information (10 points)
    if (data.dateOfBirth) score += 3;
    if (data.maritalStatus) score += 2;
    if (data.dependents !== undefined) score += 2;
    if (data.homeAddress) score += 3;
    
    // Address Information (10 points)
    if (data.city) score += 2;
    if (data.province) score += 3;
    if (data.postalCode) score += 2;
    
    // Financial Information (10 points)
    if (data.bankName) score += 3;
    if (data.accountType) score += 2;
    if (data.creditScore) score += 5;
    
    // Vehicle Information (5 points)
    if (data.vehicleInterest) {
      score += 2;
      if (data.vehicleType) score += 1;
      if (data.vehicleBudget) score += 2;
    }
    
    return Math.min(score, 100);
  };

  // Calculate quality score
  const calculateQualityScore = (data, completenessScore) => {
    let score = completenessScore;
    
    // Bonus for high-value leads
    if (data.monthlyIncome && data.monthlyIncome > 20000) score += 5;
    if (data.totalDebtAmount && data.totalDebtAmount > 100000) score += 5;
    if (data.creditScore && data.creditScore > 700) score += 10;
    if (data.employmentStatus === 'EMPLOYED') score += 5;
    if (data.vehicleInterest) score += 3;
    
    // Penalty for risk factors
    if (data.existingLoans) score -= 2;
    if (data.employmentStatus === 'UNEMPLOYED') score -= 10;
    
    return Math.min(Math.max(score, 0), 100);
  };

  // Calculate price based on quality and completeness
  const calculatePrice = (qualityScore, completenessScore) => {
    const basePrice = 50;
    const qualityMultiplier = qualityScore / 100;
    const completenessMultiplier = completenessScore / 100;
    
    const calculatedPrice = basePrice + (basePrice * qualityMultiplier * 2) + (basePrice * completenessMultiplier);
    return Math.round(calculatedPrice);
  };

  const completenessScore = calculateCompleteness(req.body);
  const qualityScore = calculateQualityScore(req.body, completenessScore);
  const price = calculatePrice(qualityScore, completenessScore);

  const newLead = {
    id: String(mockLeads.length + 1),
    agentId: req.user.id,
    status: 'AVAILABLE',
    customerName: req.body.customerName,
    customerPhone: req.body.phoneNumber,
    customerEmail: req.body.email || `masked_${Date.now()}@example.com`,
    dealershipName: req.body.dealershipName,
    debtAmount: req.body.totalDebtAmount || 0,
    monthlyIncome: req.body.monthlyIncome || 0,
    employmentStatus: req.body.employmentStatus || 'UNKNOWN',
    consentGiven: req.body.consentGiven || false,
    completenessScore,
    qualityScore,
    price,
    createdAt: new Date(),
    // Store all additional data
    additionalData: {
      idNumber: req.body.idNumber,
      dateOfBirth: req.body.dateOfBirth,
      maritalStatus: req.body.maritalStatus,
      dependents: req.body.dependents,
      employerName: req.body.employerName,
      workPhoneNumber: req.body.workPhoneNumber,
      homeAddress: req.body.homeAddress,
      city: req.body.city,
      province: req.body.province,
      postalCode: req.body.postalCode,
      bankName: req.body.bankName,
      accountType: req.body.accountType,
      creditScore: req.body.creditScore,
      existingLoans: req.body.existingLoans,
      vehicleInterest: req.body.vehicleInterest,
      vehicleType: req.body.vehicleType,
      vehicleBudget: req.body.vehicleBudget,
      tradeInVehicle: req.body.tradeInVehicle,
      additionalInfo: req.body.additionalInfo
    }
  };
  
  mockLeads.push(newLead);
  res.json({ 
    lead: newLead, 
    message: 'Lead submitted successfully',
    completenessScore,
    qualityScore,
    estimatedPrice: price
  });
});

app.post('/api/leads/:leadId/purchase', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const leadId = req.params.leadId;
  const lead = mockLeads.find(l => l.id === leadId);
  
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  
  if (lead.status !== 'AVAILABLE') {
    return res.status(400).json({ error: 'Lead not available' });
  }
  
  // Check wallet balance
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  const balance = userTransactions.length > 0 ? userTransactions[userTransactions.length - 1].balanceAfter : 0;
  
  if (balance < lead.price) {
    return res.status(400).json({ error: 'Insufficient wallet balance' });
  }
  
  // Mock purchase - update lead status and buyer
  lead.status = 'SOLD';
  lead.buyerId = req.user.id;
  lead.purchasedAt = new Date();
  
  // Add debit transaction
  const transaction = {
    id: String(mockWalletTransactions.length + 1),
    userId: req.user.id,
    type: 'DEBIT',
    amount: lead.price,
    balanceAfter: balance - lead.price,
    description: `Lead purchase - ${lead.customerName}`,
    leadId: lead.id,
    createdAt: new Date()
  };
  
  mockWalletTransactions.push(transaction);
  
  // Return full lead details after purchase (including unmasked contact info)
  res.json({ 
    lead: {
      ...lead,
      // Now buyer can see full contact details
      customerPhone: lead.customerPhone,
      customerEmail: lead.customerEmail
    }, 
    message: 'Lead purchased successfully' 
  });
});

// Wallet endpoints
app.get('/api/wallet/balance', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  const balance = userTransactions.length > 0 ? userTransactions[userTransactions.length - 1].balanceAfter : 0;
  
  res.json({ balance });
});

app.get('/api/wallet/transactions', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  res.json({ transactions: userTransactions });
});

app.post('/api/wallet/credits', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { amount } = req.body;
  const currentBalance = 1650;
  
  const transaction = {
    id: String(mockWalletTransactions.length + 1),
    userId: req.user.id,
    type: 'CREDIT',
    amount: Number(amount),
    balanceAfter: currentBalance + Number(amount),
    description: 'Wallet top-up',
    createdAt: new Date()
  };
  
  mockWalletTransactions.push(transaction);
  res.json({ transaction, message: 'Credits added successfully' });
});

// Admin endpoints
app.get('/api/admin/users', mockAuth, (req, res) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  res.json({ users: mockUsers, total: mockUsers.length });
});

app.get('/api/admin/disputes', mockAuth, (req, res) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  res.json({ disputes: mockDisputes });
});

app.get('/api/admin/stats', mockAuth, (req, res) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const stats = {
    totalUsers: mockUsers.length,
    totalLeads: mockLeads.length,
    totalRevenue: 1250,
    activeDisputes: mockDisputes.filter(d => d.status === 'open').length,
    usersByRole: {
      AGENT: mockUsers.filter(u => u.role === 'AGENT').length,
      BUYER: mockUsers.filter(u => u.role === 'BUYER').length,
      ADMIN: mockUsers.filter(u => u.role === 'ADMIN').length
    },
    leadsByStatus: {
      AVAILABLE: mockLeads.filter(l => l.status === 'AVAILABLE').length,
      SOLD: mockLeads.filter(l => l.status === 'SOLD').length
    }
  };
  
  res.json(stats);
});

// Mock cart storage (in production, this would be in database)
const mockCarts = {};

// Cart endpoints
app.get('/api/cart', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const cart = mockCarts[req.user.id] || [];
  const cartWithDetails = cart.map(cartItem => {
    const lead = mockLeads.find(l => l.id === cartItem.leadId);
    return {
      ...cartItem,
      lead: lead ? {
        id: lead.id,
        customerName: lead.customerName,
        customerEmail: lead.customerEmail ? lead.customerEmail.replace(/(.{2}).*(@.*)/, '$1***$2') : null,
        customerPhone: lead.customerPhone ? lead.customerPhone.replace(/(\+27)(\d{2})(\d{3})(\d{4})/, '$1$2***$4') : null,
        qualityScore: lead.qualityScore,
        price: lead.price,
        status: lead.status
      } : null
    };
  }).filter(item => item.lead && item.lead.status === 'AVAILABLE');
  
  const totalAmount = cartWithDetails.reduce((sum, item) => sum + (item.lead?.price || 0), 0);
  
  res.json({ 
    items: cartWithDetails,
    totalAmount,
    itemCount: cartWithDetails.length
  });
});

app.post('/api/cart/add', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { leadId } = req.body;
  const lead = mockLeads.find(l => l.id === leadId);
  
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  
  if (lead.status !== 'AVAILABLE') {
    return res.status(400).json({ error: 'Lead not available' });
  }
  
  if (!mockCarts[req.user.id]) {
    mockCarts[req.user.id] = [];
  }
  
  // Check if already in cart
  const existingItem = mockCarts[req.user.id].find(item => item.leadId === leadId);
  if (existingItem) {
    return res.status(400).json({ error: 'Lead already in cart' });
  }
  
  mockCarts[req.user.id].push({
    id: String(Date.now()),
    leadId,
    addedAt: new Date()
  });
  
  res.json({ message: 'Lead added to cart' });
});

app.delete('/api/cart/remove/:leadId', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { leadId } = req.params;
  
  if (!mockCarts[req.user.id]) {
    return res.status(404).json({ error: 'Cart not found' });
  }
  
  mockCarts[req.user.id] = mockCarts[req.user.id].filter(item => item.leadId !== leadId);
  
  res.json({ message: 'Lead removed from cart' });
});

app.delete('/api/cart/clear', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  mockCarts[req.user.id] = [];
  
  res.json({ message: 'Cart cleared' });
});

app.post('/api/cart/checkout', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const cart = mockCarts[req.user.id] || [];
  
  if (cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  
  // Get current balance
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  const balance = userTransactions.length > 0 ? userTransactions[userTransactions.length - 1].balanceAfter : 0;
  
  // Calculate total and validate leads
  let totalAmount = 0;
  const validLeads = [];
  
  for (const cartItem of cart) {
    const lead = mockLeads.find(l => l.id === cartItem.leadId);
    if (!lead || lead.status !== 'AVAILABLE') {
      return res.status(400).json({ error: `Lead ${cartItem.leadId} is no longer available` });
    }
    totalAmount += lead.price;
    validLeads.push(lead);
  }
  
  if (balance < totalAmount) {
    return res.status(400).json({ 
      error: 'Insufficient wallet balance',
      required: totalAmount,
      available: balance,
      shortfall: totalAmount - balance
    });
  }
  
  // Process purchase for all leads
  const purchasedLeads = [];
  let currentBalance = balance;
  
  for (const lead of validLeads) {
    // Update lead status
    lead.status = 'SOLD';
    lead.buyerId = req.user.id;
    lead.purchasedAt = new Date();
    
    // Create transaction
    const transaction = {
      id: String(mockWalletTransactions.length + 1),
      userId: req.user.id,
      type: 'DEBIT',
      amount: lead.price,
      balanceAfter: currentBalance - lead.price,
      description: `Bulk purchase - ${lead.customerName}`,
      leadId: lead.id,
      createdAt: new Date()
    };
    
    mockWalletTransactions.push(transaction);
    currentBalance -= lead.price;
    
    purchasedLeads.push({
      ...lead,
      customerPhone: lead.customerPhone,
      customerEmail: lead.customerEmail
    });
  }
  
  // Clear cart
  mockCarts[req.user.id] = [];
  
  res.json({
    message: `Successfully purchased ${purchasedLeads.length} leads`,
    purchasedLeads,
    totalAmount,
    newBalance: currentBalance,
    transactionCount: purchasedLeads.length
  });
});

// Feedback endpoints
app.post('/api/feedback', mockAuth, (req, res) => {
  res.json({ message: 'Feedback submitted successfully' });
});

app.get('/api/feedback/:leadId', mockAuth, (req, res) => {
  res.json({ feedback: [] });
});

// Settings endpoints
app.get('/api/user/profile', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const mockProfile = {
    id: req.user.id,
    name: `${req.user.firstName} ${req.user.lastName}`,
    email: req.user.email,
    role: req.user.role,
    phone: '+27123456789',
    company: req.user.role === 'BUYER' ? 'ABC Motors' : undefined,
    bankDetails: req.user.role === 'AGENT' ? {
      bankName: 'Standard Bank',
      accountNumber: '1234567890',
      branchCode: '051001',
      accountType: 'Business Cheque'
    } : undefined,
    preferences: {
      emailNotifications: true,
      smsNotifications: true,
      marketingEmails: false,
      leadAlerts: true,
      weeklyReports: true
    },
    security: {
      twoFactorEnabled: false,
      lastPasswordChange: '2024-01-15T10:00:00Z',
      loginSessions: 3
    }
  };
  
  res.json({ data: mockProfile });
});

app.put('/api/user/profile', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  // Mock update - in real implementation, validate and save to database
  res.json({ message: 'Profile updated successfully' });
});

app.put('/api/user/bank-details', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  if (req.user.role !== 'AGENT') return res.status(403).json({ error: 'Only agents can update bank details' });
  
  res.json({ message: 'Bank details updated successfully' });
});

app.put('/api/user/password', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }
  
  // Mock password validation - in real implementation, verify current password
  res.json({ message: 'Password changed successfully' });
});

app.put('/api/user/preferences', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  res.json({ message: 'Preferences updated successfully' });
});

app.put('/api/user/two-factor', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { enabled } = req.body;
  
  res.json({ 
    message: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'} successfully`,
    twoFactorEnabled: enabled
  });
});

app.get('/api/user/payment-methods', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const mockPaymentMethods = [
    {
      id: '1',
      type: 'CARD',
      display: 'Visa ending in 4242',
      cardBrand: 'Visa',
      last4: '4242',
      expiryDate: '12/25',
      isDefault: true,
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      type: 'CARD',
      display: 'Mastercard ending in 1234',
      cardBrand: 'Mastercard',
      last4: '1234',
      expiryDate: '08/26',
      isDefault: false,
      createdAt: '2024-01-10T10:00:00Z'
    }
  ];
  
  res.json({ data: mockPaymentMethods });
});

app.post('/api/user/payment-methods', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { cardNumber, expiryDate, cvv, cardholderName, rememberCard } = req.body;
  
  if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
    return res.status(400).json({ error: 'All card details are required' });
  }
  
  const newMethod = {
    id: `card_${Date.now()}`,
    type: 'CARD',
    display: `${cardholderName} ending in ${cardNumber.slice(-4)}`,
    cardBrand: 'Visa', // Would be detected from card number
    last4: cardNumber.slice(-4),
    expiryDate,
    isDefault: rememberCard,
    createdAt: new Date().toISOString()
  };
  
  res.json({ data: newMethod, message: 'Payment method added successfully' });
});

app.delete('/api/user/payment-methods/:id', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  res.json({ message: 'Payment method removed successfully' });
});

app.put('/api/user/payment-methods/:id/default', mockAuth, (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  res.json({ message: 'Default payment method updated successfully' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mock DigiLead Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log(`\n📝 Test Credentials:`);
  console.log(`   Agent: agent@test.com / password123`);
  console.log(`   Buyer: buyer@test.com / password123`);
  console.log(`   Admin: admin@test.com / password123`);
});