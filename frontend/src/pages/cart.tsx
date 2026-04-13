import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from 'react-query';
import { walletApi } from '@/lib/api';
import { format } from 'date-fns';
import Link from 'next/link';

export default function Cart() {
  const { user } = useAuth();
  const { items, totalAmount, itemCount, removeFromCart, clearCart, checkout, isLoading } = useCart();
  const { data: walletData } = useQuery('wallet-balance', walletApi.getBalance, {
    enabled: !!user
  });
  
  const balance = walletData?.data?.balance || 0;
  const canAfford = balance >= totalAmount;

  const handleRemoveItem = async (leadId: string) => {
    try {
      await removeFromCart(leadId);
    } catch (error) {
      // Error handling is done in the cart context
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      try {
        await clearCart();
      } catch (error) {
        // Error handling is done in the cart context
      }
    }
  };

  const handleCheckout = async () => {
    if (!canAfford) {
      return;
    }
    
    if (window.confirm(`Purchase ${itemCount} leads for R${totalAmount.toFixed(2)}?`)) {
      try {
        await checkout();
      } catch (error) {
        // Error handling is done in the cart context
      }
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'badge-success';
    if (score >= 60) return 'badge-warning';
    return 'badge-danger';
  };

  // Show login prompt for non-authenticated users
  if (!user) {
    return (
      <div className="card text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Sign in to view your cart</h3>
        <p className="text-gray-500 mb-4">
          You need to be signed in to add leads to your cart and make purchases.
        </p>
        <div className="flex justify-center space-x-4">
          <Link href="/login" className="btn btn-secondary">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-primary">
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="text-gray-600">Review your selected leads before checkout.</p>
          </div>
          <Link href="/leads/marketplace" className="btn btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5-6m0 0h15M17 21a2 2 0 100-4 2 2 0 000 4zM9 21a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
          <p className="text-gray-500 mb-4">
            Browse the marketplace to find quality leads for your business.
          </p>
          <Link href="/leads/marketplace" className="btn btn-primary">
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Cart Items ({itemCount})
                </h2>
                <button
                  onClick={handleClearCart}
                  className="text-sm text-danger-600 hover:text-danger-700"
                >
                  Clear Cart
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {item.lead.customerName}
                            </h3>
                            <span className={`badge ${getScoreBadge(item.lead.qualityScore || 0)} mt-1`}>
                              {item.lead.qualityScore || 0}% Quality
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-primary-600">
                              R{(item.lead.price || 0).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                          <div>
                            <span className="font-medium">Phone:</span> {item.lead.customerPhone}
                          </div>
                          <div>
                            <span className="font-medium">Email:</span> {item.lead.customerEmail}
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-500">
                            Added {item.addedAt && !isNaN(new Date(item.addedAt).getTime()) 
                              ? format(new Date(item.addedAt), 'MMM dd, yyyy HH:mm') 
                              : 'Recently'}
                          </div>
                          <button
                            onClick={() => handleRemoveItem(item.leadId)}
                            className="text-sm text-danger-600 hover:text-danger-700 font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card sticky top-4">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Items ({itemCount})</span>
                  <span className="font-medium">R{totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Processing Fee</span>
                  <span className="font-medium">R0.00</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-base font-medium text-gray-900">Total</span>
                    <span className="text-lg font-bold text-primary-600">R{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="mb-6 p-3 bg-gray-50 rounded-md">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Wallet Balance</span>
                  <span className={`font-medium ${canAfford ? 'text-success-600' : 'text-danger-600'}`}>
                    R{balance.toFixed(2)}
                  </span>
                </div>
                {!canAfford && (
                  <div className="mt-2 text-sm text-danger-600">
                    Insufficient balance. Need R{(totalAmount - balance).toFixed(2)} more.
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {!canAfford && (
                  <Link href="/wallet" className="btn btn-secondary w-full">
                    Add Credits
                  </Link>
                )}
                
                <button
                  onClick={handleCheckout}
                  disabled={!canAfford || itemCount === 0}
                  className={`btn w-full ${
                    canAfford && itemCount > 0
                      ? 'btn-primary'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {!canAfford ? 'Insufficient Balance' : `Checkout (${itemCount} leads)`}
                </button>
              </div>

              <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-start">
                  <svg className="h-4 w-4 text-blue-600 mt-0.5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <div className="font-medium">Secure Payment</div>
                    <div>Full contact details will be available immediately after payment.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}