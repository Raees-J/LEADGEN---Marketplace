import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useQueryClient } from 'react-query';
import Link from 'next/link';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

export default function PaymentSuccess() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [transactionDetails, setTransactionDetails] = useState<any>(null);

  const { payment_id, amount, transaction_id } = router.query;

  useEffect(() => {
    if (payment_id) {
      // Verify payment with backend
      fetch(`/api/wallet/verify-payment?payment_id=${payment_id}`)
        .then(res => res.json())
        .then(data => {
          setTransactionDetails(data);
          // Refresh wallet balance
          queryClient.invalidateQueries('wallet-balance');
          queryClient.invalidateQueries('wallet-transactions');
        })
        .catch(err => {
          console.error('Payment verification failed:', err);
        });
    }
  }, [payment_id, queryClient]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <CheckCircleIcon className="mx-auto h-16 w-16 text-success-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Payment Successful!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Your wallet has been topped up successfully.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Transaction Details</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Amount:</span>
              <span className="font-medium">R{amount || '0.00'}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-500">Transaction ID:</span>
              <span className="font-medium text-sm">{transaction_id || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                Completed
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-500">Date:</span>
              <span className="font-medium">{new Date().toLocaleDateString()}</span>
            </div>
          </div>

          {transactionDetails && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>New Wallet Balance:</strong> R{transactionDetails.newBalance?.toFixed(2) || '0.00'}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-3">
          <Link
            href="/wallet"
            className="btn btn-primary w-full"
          >
            View Wallet
          </Link>
          
          <Link
            href="/leads/marketplace"
            className="btn btn-secondary w-full"
          >
            Browse Marketplace
          </Link>
          
          <Link
            href="/dashboard"
            className="text-center text-sm text-gray-600 hover:text-gray-900"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Important Notice
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Keep this transaction ID for your records. If you have any issues with your payment, 
                  please contact support with this reference number.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}