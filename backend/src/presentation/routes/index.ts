import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { LeadController } from '../controllers/LeadController';
import { WalletController } from '../controllers/WalletController';
import { AdminController } from '../controllers/AdminController';
import { FeedbackController } from '../controllers/FeedbackController';
import { PaymentController } from '../controllers/PaymentController';
import { authMiddleware, requireRole } from '../middleware/authMiddleware';
import { 
  registerValidation, 
  loginValidation, 
  leadSubmissionValidation,
  purchaseValidation,
  walletValidation,
  feedbackValidation,
  disputeValidation
} from '../middleware/validation';
import { 
  generalLimiter, 
  authLimiter, 
  leadSubmissionLimiter, 
  purchaseLimiter 
} from '../middleware/rateLimiter';
import { AuthService } from '../../application/services/AuthService';
import { LeadService } from '../../application/services/LeadService';
import { WalletService } from '../../application/services/WalletService';
import { DisputeService } from '../../application/services/DisputeService';
import { AnalyticsService } from '../../application/services/AnalyticsService';
import { NotificationService } from '../../application/services/NotificationService';
import { DuplicateDetectionService } from '../../application/services/DuplicateDetectionService';
import { BulkPurchaseService } from '../../application/services/BulkPurchaseService';
import { UserRepository } from '../../infrastructure/repositories/UserRepository';
import { LeadRepository } from '../../infrastructure/repositories/LeadRepository';
import { WalletRepository } from '../../infrastructure/repositories/WalletRepository';
import { BulkPurchaseController } from '../controllers/BulkPurchaseController';

const router = Router();

// Apply general rate limiter
router.use(generalLimiter);

// Initialize repositories
const userRepo = new UserRepository();
const leadRepo = new LeadRepository();
const walletRepo = new WalletRepository();

// Initialize services
const authService = new AuthService(userRepo);
const walletService = new WalletService(walletRepo);
const notificationService = new NotificationService();
const duplicateDetectionService = new DuplicateDetectionService();
const bulkPurchaseService = new BulkPurchaseService(walletService, notificationService);
const leadService = new LeadService(leadRepo, walletService, notificationService, duplicateDetectionService);
const disputeService = new DisputeService();
const analyticsService = new AnalyticsService();

// Initialize controllers
const authController = new AuthController(authService);
const leadController = new LeadController(leadService);
const walletController = new WalletController(walletService);
const adminController = new AdminController(disputeService, analyticsService);
const feedbackController = new FeedbackController();
const paymentController = new PaymentController();
const bulkPurchaseController = new BulkPurchaseController(bulkPurchaseService);

// Auth routes
router.post('/auth/register', authLimiter, registerValidation, authController.register);
router.post('/auth/login', authLimiter, loginValidation, authController.login);

// Lead routes
router.post('/leads/check-duplicate', authMiddleware, requireRole('AGENT'), leadController.checkDuplicate);
router.post('/leads', authMiddleware, requireRole('AGENT'), leadSubmissionLimiter, leadSubmissionValidation, leadController.submitLead);
router.get('/leads/my-leads', authMiddleware, requireRole('AGENT'), leadController.getMyLeads);
router.get('/leads/available', authMiddleware, requireRole('BUYER', 'ADMIN'), leadController.getAvailableLeads);
router.post('/leads/:leadId/purchase', authMiddleware, requireRole('BUYER'), purchaseLimiter, purchaseValidation, leadController.purchaseLead);
router.post('/leads/:leadId/verify', authMiddleware, requireRole('ADMIN'), leadController.verifyConsent);

// Bulk purchase routes
router.get('/leads/bulk/filter-options', authMiddleware, requireRole('BUYER', 'ADMIN'), bulkPurchaseController.getFilterOptions);
router.post('/leads/bulk/preview', authMiddleware, requireRole('BUYER', 'ADMIN'), bulkPurchaseController.previewBulkPurchase);
router.post('/leads/bulk/purchase', authMiddleware, requireRole('BUYER', 'ADMIN'), purchaseLimiter, bulkPurchaseController.executeBulkPurchase);
router.get('/leads/bulk/history', authMiddleware, requireRole('BUYER', 'ADMIN'), bulkPurchaseController.getBulkPurchaseHistory);
router.get('/leads/bulk/:bulkPurchaseId', authMiddleware, requireRole('BUYER', 'ADMIN'), bulkPurchaseController.getBulkPurchaseStatus);

// Wallet routes
router.get('/wallet/balance', authMiddleware, walletController.getBalance);
router.post('/wallet/credits', authMiddleware, walletValidation, walletController.addCredits);
router.get('/wallet/transactions', authMiddleware, walletController.getTransactions);

// Feedback routes
router.post('/feedback', authMiddleware, requireRole('BUYER'), feedbackValidation, feedbackController.submitFeedback);
router.get('/feedback/:leadId', authMiddleware, feedbackController.getLeadFeedback);

// Admin routes
router.get('/admin/users', authMiddleware, requireRole('ADMIN'), adminController.getUsers);
router.patch('/admin/users/:userId/toggle', authMiddleware, requireRole('ADMIN'), adminController.toggleUserStatus);
router.get('/admin/disputes', authMiddleware, requireRole('ADMIN'), adminController.getAllDisputes);
router.post('/admin/disputes/:disputeId/resolve', authMiddleware, requireRole('ADMIN'), adminController.resolveDispute);
router.get('/admin/stats', authMiddleware, requireRole('ADMIN'), adminController.getSystemStats);

// Payment routes
router.post('/payments/topup', authMiddleware, paymentController.initiateTopUp);
router.post('/payments/purchase', authMiddleware, paymentController.initiatePurchase);
router.post('/payments/payfast/notify', paymentController.handleNotification); // No auth - PayFast callback
router.get('/payments/transaction/:transactionId', authMiddleware, paymentController.getTransactionStatus);

export default router;
