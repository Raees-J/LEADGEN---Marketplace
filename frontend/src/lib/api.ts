import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = Cookies.get('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    phoneNumber?: string;
  }) => api.post('/auth/register', data),
};

// Cart API
export const cartApi = {
  getCart: () => api.get('/cart'),
  addToCart: (leadId: string) => api.post('/cart/add', { leadId }),
  removeFromCart: (leadId: string) => api.delete(`/cart/remove/${leadId}`),
  clearCart: () => api.delete('/cart/clear'),
  checkout: () => api.post('/cart/checkout'),
};

// Leads API
export const leadsApi = {
  submit: (data: any) => api.post('/leads', data),
  checkDuplicate: (phoneNumber: string, customerName: string, dealershipName: string) =>
    api.post('/leads/check-duplicate', { phoneNumber, customerName, dealershipName }),
  getMyLeads: (status?: string) => 
    api.get(`/leads/my-leads${status ? `?status=${status}` : ''}`),
  getAvailable: (filters?: any) => 
    api.get('/leads/available', { params: filters }),
  getPurchased: () => api.get('/leads/purchased'),
  purchase: (leadId: string) => api.post(`/leads/${leadId}/purchase`),
  verify: (leadId: string, consented: boolean) =>
    api.post(`/leads/${leadId}/verify`, { consented }),
};

// Wallet API
export const walletApi = {
  getBalance: () => api.get('/wallet/balance'),
  addCredits: (amount: number) => api.post('/wallet/credits', { amount }),
  getTransactions: () => api.get('/wallet/transactions'),
};

// Feedback API
export const feedbackApi = {
  submit: (data: any) => api.post('/feedback', data),
  getLeadFeedback: (leadId: string) => api.get(`/feedback/${leadId}`),
};

// Settings API
export const settingsApi = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data: any) => api.put('/user/profile', data),
  updateBankDetails: (data: any) => api.put('/user/bank-details', data),
  changePassword: (data: any) => api.put('/user/password', data),
  updatePreferences: (data: any) => api.put('/user/preferences', data),
  toggleTwoFactor: (enabled: boolean) => api.put('/user/two-factor', { enabled }),
  getPaymentMethods: () => api.get('/user/payment-methods'),
  addPaymentMethod: (data: any) => api.post('/user/payment-methods', data),
  deletePaymentMethod: (id: string) => api.delete(`/user/payment-methods/${id}`),
  setDefaultPaymentMethod: (id: string) => api.put(`/user/payment-methods/${id}/default`),
};

// Admin API
export const adminApi = {
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId: string) => 
    api.patch(`/admin/users/${userId}/toggle`),
  getDisputes: () => api.get('/admin/disputes'),
  resolveDispute: (disputeId: string, data: any) =>
    api.post(`/admin/disputes/${disputeId}/resolve`, data),
  getStats: () => api.get('/admin/stats'),
};

// Bulk Purchase API
export const bulkPurchaseApi = {
  preview: (filters: any) => api.post('/leads/bulk/preview', filters),
  purchase: (filters: any) => api.post('/leads/bulk/purchase', filters),
  getStatus: (bulkPurchaseId: string) => api.get(`/leads/bulk/${bulkPurchaseId}`),
  getHistory: () => api.get('/leads/bulk/history'),
  getFilterOptions: () => api.get('/leads/bulk/filter-options'),
};
