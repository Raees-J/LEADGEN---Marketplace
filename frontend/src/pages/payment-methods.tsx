import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { CreditCardIcon, BanknotesIcon, TrashIcon } from '@heroicons/react/24/outline';

interface PaymentMethod {
  id: string;
  type: 'CARD' | 'BANK_ACCOUNT';
  isDefault: boolean;
  cardLast4?: string;
  cardBrand?: string;
  bankName?: string;
  accountLast4?: string;
  createdAt: string;
}

interface CardForm {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardholderName: string;
}

interface BankForm {
  bankName: string;
  accountNumber: string;
  accountType: string;
  branchCode: string;
  accountHolder: string;
}

export default function PaymentMethods() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'card' | 'bank'>('card');
  
  const { register: registerCard, handleSubmit: handleCardSubmit, reset: resetCard, formState: { errors: cardErrors } } = useForm<CardForm>();
  const { register: registerBank, handleSubmit: handleBankSubmit, reset: resetBank, formState: { errors: bankErrors } } = useForm<BankForm>();

  // Mock data - replace with real API calls
  const { data: paymentMethods, isLoading } = useQuery('payment-methods', () => 
    Promise.resolve([
      {
        id: '1',
        type: 'CARD' as const,
        isDefault: true,
        cardLast4: '4242',
        cardBrand: 'Visa',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        type: 'BANK_ACCOUNT' as const,
        isDefault: false,
        bankName: 'Standard Bank',
        accountLast4: '1234',
        createdAt: new Date().toISOString()
      }
    ])
  );

  const addCardMutation = useMutation(
    (data: CardForm) => {
      // Mock API call - integrate with PayFast/Stripe
      return new Promise((resolve) => {
        setTimeout(() => resolve({ success: true }), 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Card added successfully');
        resetCard();
        queryClient.invalidateQueries('payment-methods');
      },
      onError: () => {
        toast.error('Failed to add card');
      }
    }
  );

  const addBankMutation = useMutation(
    (data: BankForm) => {
      // Mock API call
      return new Promise((resolve) => {
        setTimeout(() => resolve({ success: true }), 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Bank account added successfully');
        resetBank();
        queryClient.invalidateQueries('payment-methods');
      },
      onError: () => {
        toast.error('Failed to add bank account');
      }
    }
  );

  const onCardSubmit = (data: CardForm) => {
    addCardMutation.mutate(data);
  };

  const onBankSubmit = (data: BankForm) => {
    addBankMutation.mutate(data);
  };

  const methods = paymentMethods || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Payment Methods</h1>
        <p className="text-gray-600">Manage your payment methods for wallet top-ups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Existing Payment Methods */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Your Payment Methods</h2>
            
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="bg-gray-200 rounded h-8 w-8"></div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                      <div className="bg-gray-200 h-3 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : methods.length === 0 ? (
              <div className="text-center py-8">
                <CreditCardIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mt-4">No payment methods</h3>
                <p className="text-gray-500">Add a payment method to start topping up your wallet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {methods.map((method) => (
                  <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      {method.type === 'CARD' ? (
                        <CreditCardIcon className="h-8 w-8 text-blue-600" />
                      ) : (
                        <BanknotesIcon className="h-8 w-8 text-green-600" />
                      )}
                      <div>
                        <div className="font-medium text-gray-900">
                          {method.type === 'CARD' 
                            ? `${method.cardBrand} •••• ${method.cardLast4}`
                            : `${method.bankName} •••• ${method.accountLast4}`
                          }
                        </div>
                        <div className="text-sm text-gray-500">
                          {method.isDefault && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                              Default
                            </span>
                          )}
                          Added {new Date(method.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {!method.isDefault && (
                        <button className="text-sm text-blue-600 hover:text-blue-700">
                          Set as Default
                        </button>
                      )}
                      <button className="text-danger-600 hover:text-danger-700">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add New Payment Method */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Add Payment Method</h3>
            
            {/* Tab Navigation */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('card')}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'card'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Credit Card
              </button>
              <button
                onClick={() => setActiveTab('bank')}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'bank'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Bank Account
              </button>
            </div>

            {/* Card Form */}
            {activeTab === 'card' && (
              <form onSubmit={handleCardSubmit(onCardSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Card Number</label>
                  <input
                    {...registerCard('cardNumber', { 
                      required: 'Card number is required',
                      pattern: { value: /^\d{16}$/, message: 'Invalid card number' }
                    })}
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    className="input mt-1"
                    maxLength={19}
                  />
                  {cardErrors.cardNumber && (
                    <p className="mt-1 text-sm text-red-600">{cardErrors.cardNumber.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Expiry Month</label>
                    <select {...registerCard('expiryMonth', { required: 'Required' })} className="input mt-1">
                      <option value="">Month</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                          {String(i + 1).padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Expiry Year</label>
                    <select {...registerCard('expiryYear', { required: 'Required' })} className="input mt-1">
                      <option value="">Year</option>
                      {Array.from({ length: 10 }, (_, i) => (
                        <option key={i} value={new Date().getFullYear() + i}>
                          {new Date().getFullYear() + i}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">CVV</label>
                  <input
                    {...registerCard('cvv', { 
                      required: 'CVV is required',
                      pattern: { value: /^\d{3,4}$/, message: 'Invalid CVV' }
                    })}
                    type="text"
                    placeholder="123"
                    className="input mt-1"
                    maxLength={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Cardholder Name</label>
                  <input
                    {...registerCard('cardholderName', { required: 'Name is required' })}
                    type="text"
                    placeholder="John Doe"
                    className="input mt-1"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addCardMutation.isLoading}
                  className="btn btn-primary w-full"
                >
                  {addCardMutation.isLoading ? 'Adding...' : 'Add Card'}
                </button>
              </form>
            )}

            {/* Bank Form */}
            {activeTab === 'bank' && (
              <form onSubmit={handleBankSubmit(onBankSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bank Name</label>
                  <select {...registerBank('bankName', { required: 'Bank is required' })} className="input mt-1">
                    <option value="">Select Bank</option>
                    <option value="Standard Bank">Standard Bank</option>
                    <option value="FNB">FNB</option>
                    <option value="ABSA">ABSA</option>
                    <option value="Nedbank">Nedbank</option>
                    <option value="Capitec">Capitec</option>
                    <option value="Discovery Bank">Discovery Bank</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Number</label>
                  <input
                    {...registerBank('accountNumber', { 
                      required: 'Account number is required',
                      minLength: { value: 8, message: 'Account number too short' }
                    })}
                    type="text"
                    placeholder="12345678901"
                    className="input mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Type</label>
                  <select {...registerBank('accountType', { required: 'Account type is required' })} className="input mt-1">
                    <option value="">Select Type</option>
                    <option value="CURRENT">Current Account</option>
                    <option value="SAVINGS">Savings Account</option>
                    <option value="CHEQUE">Cheque Account</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Branch Code</label>
                  <input
                    {...registerBank('branchCode', { 
                      required: 'Branch code is required',
                      pattern: { value: /^\d{6}$/, message: 'Invalid branch code' }
                    })}
                    type="text"
                    placeholder="123456"
                    className="input mt-1"
                    maxLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Holder</label>
                  <input
                    {...registerBank('accountHolder', { required: 'Account holder name is required' })}
                    type="text"
                    placeholder="John Doe"
                    className="input mt-1"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addBankMutation.isLoading}
                  className="btn btn-primary w-full"
                >
                  {addBankMutation.isLoading ? 'Adding...' : 'Add Bank Account'}
                </button>
              </form>
            )}

            <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Security Notice</p>
                <p>Your payment information is encrypted and securely stored. We never store your full card details.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}