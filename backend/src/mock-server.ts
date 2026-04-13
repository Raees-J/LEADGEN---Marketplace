import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { mockUsers, mockLeads, mockWalletTransactions, mockDisputes } from './infrastructure/database/MockData';

interface AuthRequest extends Request {
  user?: any;
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());

// Mock authentication middleware
const mockAuth = (req: AuthRequest, res: Response, next: any) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    // Mock user based on token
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
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'Mock server running', timestamp: new Date() });
});

// Auth endpoints
app.post('/api/auth/login', (req: Request, res: Response) => {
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

app.post('/api/auth/register', (req: Request, res: Response) => {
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
app.get('/api/leads/available', mockAuth, (req: AuthRequest, res: Response) => {
  const availableLeads = mockLeads.filter(lead => lead.status === 'AVAILABLE');
  res.json({ leads: availableLeads });
});

app.get('/api/leads/my-leads', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userLeads = mockLeads.filter(lead => lead.agentId === req.user.id);
  res.json({ leads: userLeads });
});

app.post('/api/leads', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const newLead = {
    id: String(mockLeads.length + 1),
    agentId: req.user.id,
    status: 'AVAILABLE',
    ...req.body,
    price: Math.floor(Math.random() * 300) + 200, // Random price between 200-500
    createdAt: new Date()
  };
  
  mockLeads.push(newLead as any);
  res.json({ lead: newLead, message: 'Lead submitted successfully' });
});

app.post('/api/leads/:leadId/purchase', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const leadId = req.params.leadId;
  const lead = mockLeads.find(l => l.id === leadId);
  
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  
  if (lead.status !== 'AVAILABLE') {
    return res.status(400).json({ error: 'Lead not available' });
  }
  
  // Mock purchase
  (lead as any).status = 'SOLD';
  (lead as any).buyerId = req.user.id;
  
  res.json({ lead, message: 'Lead purchased successfully' });
});

// Wallet endpoints
app.get('/api/wallet/balance', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  const balance = userTransactions.length > 0 ? userTransactions[userTransactions.length - 1].balanceAfter : 0;
  
  res.json({ balance });
});

app.get('/api/wallet/transactions', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const userTransactions = mockWalletTransactions.filter(t => t.userId === req.user.id);
  res.json({ transactions: userTransactions });
});

app.post('/api/wallet/credits', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { amount } = req.body;
  const currentBalance = 650; // Mock current balance
  
  const transaction = {
    id: String(mockWalletTransactions.length + 1),
    userId: req.user.id,
    type: 'CREDIT' as const,
    amount: Number(amount),
    balanceAfter: currentBalance + Number(amount),
    description: 'Wallet top-up',
    createdAt: new Date()
  };
  
  mockWalletTransactions.push(transaction);
  res.json({ transaction, message: 'Credits added successfully' });
});

// Admin endpoints
app.get('/api/admin/users', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  res.json({ users: mockUsers, total: mockUsers.length });
});

app.get('/api/admin/disputes', mockAuth, (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  res.json({ disputes: mockDisputes });
});

app.get('/api/admin/stats', mockAuth, (req: AuthRequest, res: Response) => {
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

// Feedback endpoints
app.post('/api/feedback', mockAuth, (req: AuthRequest, res: Response) => {
  res.json({ message: 'Feedback submitted successfully' });
});

app.get('/api/feedback/:leadId', mockAuth, (req: AuthRequest, res: Response) => {
  res.json({ feedback: [] });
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