import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { walletApi } from '@/lib/api';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { 
  CreditCardIcon, 
  WalletIcon, 
  ClockIcon,
  PlusIcon,
  TrashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface TopUpForm {
  amount: number;
  paymentMethodId: string;
}

interface PaymentMethodForm {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  rememberCard: boolean;
}

interface PaymentMethod {
  id: string;
  type: 'CARD' | 'BANK';
  display: string;
  cardBrand?: string;
  last4: string;
  expiryDate?: string;
  isDefault: boolean;
  createdAt: string;
}

interface PaymentGatewayResponse {
  paymentUrl: string;
  transactionId: string;
}

export default function Wallet() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'wallet' | 'payment-methods'>('wallet');
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  
  const { register: registerTopUp, handleSubmit: handleTopUpSubmit, reset: resetTopUp, watch, formState: { errors: topUpErrors } } = useForm<TopUpForm>();
  const { register: registerCard, handleSubmit: handleCardSubmit, reset: resetCard, formState: { errors: cardErrors } } = useForm<PaymentMethodForm>();
  
  const selectedAmount = watch('amount');
  const { data: balanceData, isLoading: balanceLoading } = useQuery(
    'wallet-balance',
    walletApi.getBalance
  );

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery(
    'wallet-transactions',
    walletApi.getTransactions
  );

  // Mock payment methods - replace with real API
  const { data: paymentMethods, isLoading: paymentMethodsLoading } = useQuery('payment-methods', () => 
    Promise.resolve([
      { 
        id: '1', 
        type: 'CARD' as const, 
        display: 'Visa ending in 4242', 
        cardBrand: 'Visa',
        last4: '4242',
        expiryDate: '12/25',
        isDefault: true,
        createdAt: '2024-01-15T10:00:00Z'
      },
      { 
        id: '2', 
        type: 'CARD' as const, 
        display: 'Mastercard ending in 1234', 
        cardBrand: 'Mastercard',
        last4: '1234',
        expiryDate: '08/26',
        isDefault: false,
        createdAt: '2024-01-10T10:00:00Z'
      }
    ])
  );

  const addPaymentMethodMutation = useMutation(
    async (data: PaymentMethodForm) => {
      // Mock API call - replace with real implementation
      return new Promise((resolve) => {
        setTimeout(() => {
          const newMethod = {
            id: `card_${Date.now()}`,
            type: 'CARD' as const,
            display: `${data.cardholderName} ending in ${data.cardNumber.slice(-4)}`,
            cardBrand: 'Visa', // Would be detected from card number
            last4: data.cardNumber.slice(-4),
            expiryDate: data.expiryDate,
            isDefault: data.rememberCard,
            createdAt: new Date().toISOString()
          };
          resolve(newMethod);
        }, 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Payment method added successfully!');
        setShowAddCardModal(false);
        resetCard();
        queryClient.invalidateQueries('payment-methods');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Failed to add payment method');
      },
    }
  );
  const deletePaymentMethodMutation = useMutation(
    async (methodId: string) => {
      // Mock API call
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 500);
      });
    },
    {
      onSuccess: () => {
        toast.success('Payment method removed successfully!');
        queryClient.invalidateQueries('payment-methods');
      },
      onError: () => {
        toast.error('Failed to remove payment method');
      },
    }
  );

  const setDefaultPaymentMethodMutation = useMutation(
    async (methodId: string) => {
      // Mock API call
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 500);
      });
    },
    {
      onSuccess: () => {
        toast.success('Default payment method updated!');
        queryClient.invalidateQueries('payment-methods');
      },
      onError: () => {
        toast.error('Failed to update default payment method');
      },
    }
  );

  const initiatePaymentMutation = useMutation(
    async (data: TopUpForm): Promise<PaymentGatewayResponse> => {
      // Mock PayFast integration - replace with real implementation
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            paymentUrl: `https://sandbox.payfast.co.za/eng/process?amount=${data.amount}&item_name=Wallet+Top-up`,
            transactionId: `TXN_${Date.now()}`
          });
        }, 1000);
      });
    },
    {
      onSuccess: (response) => {
        // Redirect to payment gateway
        window.open(response.paymentUrl, '_blank');
        toast.success('Redirecting to payment gateway...');
        setShowTopUpModal(false);
        resetTopUp();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Failed to initiate payment');
      },
    }
  );
  const onTopUpSubmit = (data: TopUpForm) => {
    const selectedMethod = paymentMethods?.find(m => m.id === data.paymentMethodId);
    if (!selectedMethod) {
      toast.error('Please select a payment method');
      return;
    }
    initiatePaymentMutation.mutate(data);
  };

  const onCardSubmit = (data: PaymentMethodForm) => {
    addPaymentMethodMutation.mutate(data);
  };

  const handleDeletePaymentMethod = (methodId: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      deletePaymentMethodMutation.mutate(methodId);
    }
  };

  const handleSetDefaultPaymentMethod = (methodId: string) => {
    setDefaultPaymentMethodMutation.mutate(methodId);
  };

  const balance = balanceData?.data?.balance || 0;
  const transactions = transactionsData?.data?.transactions || [];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'CREDIT':
        return (
          <div className="bg-success-100 p-2 rounded-full">
            <svg className="w-4 h-4 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        );
      case 'DEBIT':
        return (
          <div className="bg-danger-100 p-2 rounded-full">
            <svg className="w-4 h-4 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="bg-gray-100 p-2 rounded-full">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
        );
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'CREDIT':
        return 'text-success-600';
      case 'DEBIT':
        return 'text-danger-600';
      default:
        return 'text-gray-600';
    }
  };
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Wallet & Payment Methods</h1>
        <p className="text-gray-600">Manage your credits and payment methods securely.</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'wallet'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <WalletIcon className="h-5 w-5 inline mr-2" />
            Wallet
          </button>
          <button
            onClick={() => setActiveTab('payment-methods')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'payment-methods'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CreditCardIcon className="h-5 w-5 inline mr-2" />
            Payment Methods
          </button>
        </nav>
      </div>

      {/* Wallet Tab */}
      {activeTab === 'wallet' && (
        <div>
          {/* Balance Card */}
          <div className="mb-8">
            <div className="card bg-gradient-to-r from-primary-500 to-primary-600 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-medium opacity-90">Current Balance</h2>
                  <div className="text-4xl font-bold">
                    {balanceLoading ? (
                      <div className="animate-pulse bg-white bg-opacity-20 h-10 w-32 rounded"></div>
                    ) : (
                      `R${balance.toFixed(2)}`
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => {
                      if (!paymentMethods || paymentMethods.length === 0) {
                        toast.error('Please add a payment method first');
                        setActiveTab('payment-methods');
                        return;
                      }
                      setShowTopUpModal(true);
                    }}
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Add Credits
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* Transaction History */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Transaction History</h3>
            
            {transactionsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4">
                    <div className="bg-gray-200 rounded-full h-10 w-10"></div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                      <div className="bg-gray-200 h-3 rounded w-1/2"></div>
                    </div>
                    <div className="bg-gray-200 h-6 rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-4">
                  <ClockIcon className="mx-auto h-12 w-12" />
                </div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h4>
                <p className="text-gray-500">Your transaction history will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((transaction: any) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {transaction.description || `${transaction.type.toLowerCase()} transaction`}
                        </div>
                        <div className="text-sm text-gray-500">
                          {transaction.createdAt && !isNaN(new Date(transaction.createdAt).getTime()) 
                            ? format(new Date(transaction.createdAt), 'MMM dd, yyyy HH:mm') 
                            : 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-semibold ${getTransactionColor(transaction.type)}`}>
                        {transaction.type === 'CREDIT' ? '+' : '-'}R{Math.abs(transaction.amount).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Balance: R{transaction.balanceAfter.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Payment Methods Tab */}
      {activeTab === 'payment-methods' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">Your Payment Methods</h3>
            <button
              onClick={() => setShowAddCardModal(true)}
              className="btn btn-primary"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Payment Method
            </button>
          </div>

          {paymentMethodsLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse card">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-200 rounded h-10 w-16"></div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                      <div className="bg-gray-200 h-3 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !paymentMethods || paymentMethods.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-gray-400 mb-4">
                <CreditCardIcon className="mx-auto h-12 w-12" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No payment methods</h4>
              <p className="text-gray-500 mb-4">
                Add a payment method to start purchasing credits.
              </p>
              <button
                onClick={() => setShowAddCardModal(true)}
                className="btn btn-primary"
              >
                Add Your First Payment Method
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {paymentMethods.map((method: PaymentMethod) => (
                <div key={method.id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {method.cardBrand === 'Visa' && (
                          <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">
                            VISA
                          </div>
                        )}
                        {method.cardBrand === 'Mastercard' && (
                          <div className="w-12 h-8 bg-red-600 rounded flex items-center justify-center text-white text-xs font-bold">
                            MC
                          </div>
                        )}
                        {!method.cardBrand && (
                          <div className="w-12 h-8 bg-gray-400 rounded flex items-center justify-center">
                            <CreditCardIcon className="h-5 w-5 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {method.cardBrand} •••• {method.last4}
                        </div>
                        <div className="text-sm text-gray-500">
                          {method.expiryDate && `Expires ${method.expiryDate}`}
                          {method.isDefault && (
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-800">
                              <CheckCircleIcon className="h-3 w-3 mr-1" />
                              Default
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {!method.isDefault && (
                        <button
                          onClick={() => handleSetDefaultPaymentMethod(method.id)}
                          className="text-sm text-primary-600 hover:text-primary-700"
                          disabled={setDefaultPaymentMethodMutation.isLoading}
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDeletePaymentMethod(method.id)}
                        className="text-sm text-red-600 hover:text-red-700"
                        disabled={deletePaymentMethodMutation.isLoading}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Secure Payment Processing</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p>• All payment data is encrypted and secure</p>
              <p>• We never store your full card details</p>
              <p>• Powered by PayFast - South Africa's trusted payment gateway</p>
              <p>• PCI DSS compliant for maximum security</p>
            </div>
          </div>
        </div>
      )}
      {/* Add Payment Method Modal */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowAddCardModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleCardSubmit(onCardSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Add Payment Method</h3>
                    <button
                      type="button"
                      onClick={() => setShowAddCardModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Cardholder Name
                      </label>
                      <input
                        {...registerCard('cardholderName', { required: 'Cardholder name is required' })}
                        type="text"
                        className="input mt-1"
                        placeholder="John Doe"
                      />
                      {cardErrors.cardholderName && (
                        <p className="mt-1 text-sm text-red-600">{cardErrors.cardholderName.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Card Number
                      </label>
                      <input
                        {...registerCard('cardNumber', { 
                          required: 'Card number is required',
                          pattern: {
                            value: /^[0-9]{16}$/,
                            message: 'Please enter a valid 16-digit card number'
                          }
                        })}
                        type="text"
                        className="input mt-1"
                        placeholder="1234 5678 9012 3456"
                        maxLength={16}
                      />
                      {cardErrors.cardNumber && (
                        <p className="mt-1 text-sm text-red-600">{cardErrors.cardNumber.message}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Expiry Date
                        </label>
                        <input
                          {...registerCard('expiryDate', { 
                            required: 'Expiry date is required',
                            pattern: {
                              value: /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
                              message: 'Please enter MM/YY format'
                            }
                          })}
                          type="text"
                          className="input mt-1"
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                        {cardErrors.expiryDate && (
                          <p className="mt-1 text-sm text-red-600">{cardErrors.expiryDate.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          CVV
                        </label>
                        <input
                          {...registerCard('cvv', { 
                            required: 'CVV is required',
                            pattern: {
                              value: /^[0-9]{3,4}$/,
                              message: 'Please enter a valid CVV'
                            }
                          })}
                          type="text"
                          className="input mt-1"
                          placeholder="123"
                          maxLength={4}
                        />
                        {cardErrors.cvv && (
                          <p className="mt-1 text-sm text-red-600">{cardErrors.cvv.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center">
                      <input
                        {...registerCard('rememberCard')}
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Remember this card for future payments
                      </label>
                    </div>

                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <div className="flex">
                        <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                        <div className="ml-3">
                          <p className="text-sm text-yellow-800">
                            Your card details are encrypted and processed securely through PayFast.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={addPaymentMethodMutation.isLoading}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {addPaymentMethodMutation.isLoading ? 'Adding...' : 'Add Payment Method'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCardModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowTopUpModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleTopUpSubmit(onTopUpSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Add Credits</h3>
                    <button
                      type="button"
                      onClick={() => setShowTopUpModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Amount (R)
                      </label>
                      <input
                        {...registerTopUp('amount', { 
                          required: 'Amount is required',
                          min: { value: 10, message: 'Minimum amount is R10' },
                          max: { value: 10000, message: 'Maximum amount is R10,000' }
                        })}
                        type="number"
                        step="0.01"
                        className="input mt-1"
                        placeholder="100.00"
                      />
                      {topUpErrors.amount && (
                        <p className="mt-1 text-sm text-red-600">{topUpErrors.amount.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Payment Method
                      </label>
                      <select
                        {...registerTopUp('paymentMethodId', { required: 'Payment method is required' })}
                        className="input mt-1"
                      >
                        <option value="">Select payment method</option>
                        {paymentMethods?.map((method: PaymentMethod) => (
                          <option key={method.id} value={method.id}>
                            {method.display} {method.isDefault ? '(Default)' : ''}
                          </option>
                        ))}
                      </select>
                      {topUpErrors.paymentMethodId && (
                        <p className="mt-1 text-sm text-red-600">{topUpErrors.paymentMethodId.message}</p>
                      )}
                    </div>

                    {/* Quick Amount Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      {[100, 250, 500].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => resetTopUp({ amount, paymentMethodId: paymentMethods?.[0]?.id })}
                          className="btn btn-secondary text-sm py-2"
                        >
                          R{amount}
                        </button>
                      ))}
                    </div>

                    {selectedAmount && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="text-sm text-blue-800">
                          <div className="font-medium">Transaction Summary</div>
                          <div className="mt-1 space-y-1">
                            <div className="flex justify-between">
                              <span>Amount:</span>
                              <span>R{selectedAmount}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Processing Fee:</span>
                              <span>R0.00</span>
                            </div>
                            <div className="flex justify-between font-medium border-t pt-1">
                              <span>Total:</span>
                              <span>R{selectedAmount}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={initiatePaymentMutation.isLoading}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {initiatePaymentMutation.isLoading ? 'Processing...' : 'Proceed to Payment'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTopUpModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
