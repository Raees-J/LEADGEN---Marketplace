import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { leadsApi, walletApi } from '@/lib/api';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import Link from 'next/link';

export default function Marketplace() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToCart, removeFromCart, isInCart, itemCount, totalAmount } = useCart();
  const [filters, setFilters] = useState({
    minScore: '',
    maxPrice: '',
  });

  const { data: leadsData, isLoading } = useQuery(
    ['available-leads', filters],
    () => leadsApi.getAvailable(filters),
    { refetchInterval: 30000 }
  );

  const { data: walletData } = useQuery('wallet-balance', walletApi.getBalance, {
    enabled: !!user // Only fetch wallet data if user is authenticated
  });

  const leads = leadsData?.data?.leads || [];
  const balance = walletData?.data?.balance || 0;

  const handleAddToCart = async (leadId: string) => {
    if (!user) {
      toast.error('Please sign in to add leads to cart');
      return;
    }
    try {
      await addToCart(leadId);
    } catch (error) {
      // Error handling is done in the cart context
    }
  };

  const handleRemoveFromCart = async (leadId: string) => {
    if (!user) {
      return;
    }
    try {
      await removeFromCart(leadId);
    } catch (error) {
      // Error handling is done in the cart context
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
            <h1 className="text-2xl font-bold text-gray-900">Lead Marketplace</h1>
            <p className="text-gray-600">Browse and purchase verified leads.</p>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <div className="text-right">
                <div className="text-sm text-gray-500">Wallet Balance</div>
                <div className="text-2xl font-bold text-success-600">R{balance.toFixed(2)}</div>
              </div>
            )}
            {user && itemCount > 0 && (
              <Link href="/cart" className="btn btn-primary relative">
                <ShoppingBagIcon className="h-5 w-5 mr-2" />
                Cart ({itemCount})
                <span className="absolute -top-2 -right-2 bg-danger-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              </Link>
            )}
            {!user && (
              <div className="flex items-center space-x-2">
                <Link href="/login" className="btn btn-secondary">
                  Sign In
                </Link>
                <Link href="/register" className="btn btn-primary">
                  Sign Up to Buy Leads
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Minimum Score
            </label>
            <select
              value={filters.minScore}
              onChange={(e) => setFilters({ ...filters, minScore: e.target.value })}
              className="input mt-1"
            >
              <option value="">Any Score</option>
              <option value="90">90% and above (Excellent)</option>
              <option value="80">80% and above (Premium)</option>
              <option value="70">70% and above (Good)</option>
              <option value="60">60% and above (Fair)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Maximum Price
            </label>
            <select
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="input mt-1"
            >
              <option value="">Any Price</option>
              <option value="200">Up to R200</option>
              <option value="300">Up to R300</option>
              <option value="400">Up to R400</option>
              <option value="500">Up to R500</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ minScore: '', maxPrice: '' })}
              className="btn btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Leads Grid */}
      {leads.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No leads available</h3>
          <p className="text-gray-500">
            No leads match your current filters. Try adjusting your search criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leads.map((lead: any) => (
            <div key={lead.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {lead.customerName}
                  </h3>
                  <p className="text-sm text-gray-500">{lead.customerEmail}</p>
                </div>
                <span className={`badge ${getScoreBadge(lead.qualityScore || 0)}`}>
                  {lead.qualityScore || 0}%
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Phone:</span>
                  <span className="font-medium text-gray-400">{lead.customerPhone}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Email:</span>
                  <span className="font-medium text-gray-400">{lead.customerEmail}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Debt Amount:</span>
                  <span className="font-medium">R{lead.debtAmount?.toLocaleString() || '0'}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Monthly Income:</span>
                  <span className="font-medium">R{lead.monthlyIncome?.toLocaleString() || '0'}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Quality Score:</span>
                  <div className="flex items-center">
                    <span className={`font-medium ${getScoreColor(lead.qualityScore || 0)}`}>
                      {lead.qualityScore || 0}%
                    </span>
                    <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          (lead.qualityScore || 0) >= 80 ? 'bg-success-500' :
                          (lead.qualityScore || 0) >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                        }`}
                        style={{ width: `${lead.qualityScore || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Submitted:</span>
                  <span className="font-medium">
                    {lead.createdAt && !isNaN(new Date(lead.createdAt).getTime()) 
                      ? format(new Date(lead.createdAt), 'MMM dd, yyyy') 
                      : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
                <div className="flex items-center">
                  <svg className="h-4 w-4 text-yellow-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <span className="text-sm text-yellow-800">
                    Full contact details available after purchase
                  </span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold text-primary-600">
                      R{(lead.price || 0).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">Price frozen</div>
                  </div>
                  <div className="flex space-x-2">
                    {!user ? (
                      <Link
                        href="/register"
                        className="btn btn-primary"
                      >
                        Sign Up to Buy
                      </Link>
                    ) : isInCart(lead.id) ? (
                      <button
                        onClick={() => handleRemoveFromCart(lead.id)}
                        className="btn bg-danger-600 text-white hover:bg-danger-700"
                      >
                        Remove from Cart
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(lead.id)}
                        className="btn btn-secondary"
                      >
                        <ShoppingBagIcon className="h-4 w-4 mr-1" />
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {leads.length > 0 && (
        <div className="mt-8 card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
              <div className="text-sm text-gray-500">Available Leads</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success-600">
                {leads.filter((l: any) => (l.qualityScore || 0) >= 80).length}
              </div>
              <div className="text-sm text-gray-500">Premium Quality</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">
                R{Math.min(...leads.map((l: any) => l.price || 0)).toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Lowest Price</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">
                R{Math.max(...leads.map((l: any) => l.price || 0)).toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Highest Price</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}