import Link from 'next/link';
import { XCircleIcon } from '@heroicons/react/24/solid';

export default function PaymentCancelled() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <XCircleIcon className="mx-auto h-16 w-16 text-danger-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Payment Cancelled
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Your payment was cancelled and no charges were made.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">What happened?</h3>
          
          <div className="text-sm text-gray-600 space-y-2">
            <p>Your payment was cancelled. This could be because:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>You clicked the cancel button</li>
              <li>You closed the payment window</li>
              <li>The payment session expired</li>
              <li>There was an issue with your payment method</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col space-y-3">
          <Link
            href="/wallet"
            className="btn btn-primary w-full"
          >
            Try Again
          </Link>
          
          <Link
            href="/payment-methods"
            className="btn btn-secondary w-full"
          >
            Manage Payment Methods
          </Link>
          
          <Link
            href="/dashboard"
            className="text-center text-sm text-gray-600 hover:text-gray-900"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Need Help?
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  If you're having trouble with payments, please contact our support team. 
                  We're here to help you get your wallet topped up quickly and securely.
                </p>
                <div className="mt-2">
                  <a href="mailto:support@digilead.co.za" className="font-medium underline">
                    support@digilead.co.za
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}