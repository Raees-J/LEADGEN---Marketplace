import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().isLength({ min: 2 }),
  body('lastName').trim().isLength({ min: 2 }),
  body('role').isIn(['AGENT', 'BUYER', 'ADMIN']),
  body('phoneNumber').optional().matches(/^\+27[0-9]{9}$/),
  validate
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate
];

export const leadSubmissionValidation = [
  body('customerName').trim().isLength({ min: 2, max: 100 }),
  body('phoneNumber').matches(/^\+27[0-9]{9}$/),
  body('dealershipName').trim().isLength({ min: 2, max: 100 }),
  body('email').optional().isEmail(),
  body('idNumber').optional().isLength({ min: 13, max: 13 }),
  body('monthlyIncome').optional().isFloat({ min: 0 }),
  body('debtAmount').optional().isFloat({ min: 0 }),
  validate
];

export const purchaseValidation = [
  param('leadId').isUUID(),
  validate
];

export const walletValidation = [
  body('amount').isFloat({ min: 0.01 }),
  validate
];

export const feedbackValidation = [
  body('leadId').isUUID(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 500 }),
  body('contactable').isBoolean(),
  body('dataAccurate').isBoolean(),
  validate
];

export const disputeValidation = [
  body('leadId').isUUID(),
  body('reason').trim().isLength({ min: 10, max: 1000 }),
  validate
];

export const paginationValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  validate
];
