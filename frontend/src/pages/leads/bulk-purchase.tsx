import { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { api } from '@/lib/api';
import { useRouter } from 'next/router';

export default function BulkPurchase() {
  const router = useRouter();
  const [filters, setFilters] = useState({
    minScore: 70,
    maxPrice: 200,
    provinces: [] as string[],
    cities: [] as string[],
    dealerships: [] as string[],
    vehicleInterest: undefined as boolean | undefined,
    minIncome: undefined as number | undefined,
    maxIncome: undefined as number | undefined,
    minCreditScore: undefined as number | undefined,
    employmentStatus: [] as string[],
    submittedWithin: undefined as number | undefined,
    limit: 50,
  });

  // Get filter options
  const { data: filterOptions } = useQuery('bulk-filter-options', () =>
    api.get('/leads/bulk/filter-options').then(res => res.data)
  );

  // Preview mutation
  const previewMutation = useMutation(
    (filters: any) => api.post('/leads/bulk/preview', filters).then(res => res.data),
    {
      onError: (error: any) => {
        alert(error.response?.data?.error || 'Failed to preview bulk purchase');
      }
    }
  );

  // Purchase mutation
  const purchaseMutation = useMutation(
    (filters: any) => api.post('/leads/bulk/purchase', filters).then(res => res.data),
    {
      onSuccess: (data) => {
        alert('Bulk purchase initiated! You will be notified when complete.');
        router.push(`/leads/bulk-history`);
      },
      onError: (error: any) => {
        alert(error.response?.data?.error || 'Failed to execute bulk purchase');
      }
    }
  );

  const handlePreview = () => {
    previewMutation.mutate(filters);
  };

  const handlePurchase = () => {
    if (!previewMutation.data) {
      alert('Please preview the purchase first');
      return;
    }

    if (confirm(`Purchase ${previewMutation.data.matchingLeads} leads for R${previewMutation.data.finalPrice.toFixed(2)}?`)) {
      purchaseMutation.mutate(filters);
    }
  };

  const preview = previewMutation.data;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Bulk Lead Purchase</h1>
        <p className="text-gray-600">Purchase multiple leads at once with volume discounts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters Panel */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Score Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Score
                </label>
                <input
                  type="number"
                  value={filters.minScore}
                  onChange={(e) => setFilters({ ...filters, minScore: Number(e.target.value) })}
                  className="input"
                  min="0"
                  max="100"
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price per Lead (R)
                </label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                  className="input"
                  min="0"
                />
              </div>

              {/* Limit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Leads
                </label>
                <input
                  type="number"
                  value={filters.limit}
                  onChange={(e) => setFilters({ ...filters, limit: Number(e.target.value) })}
                  className="input"
                  min="1"
                  max="500"
                />
              </div>

              {/* Submitted Within */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Submitted Within (days)
                </label>
                <select
                  value={filters.submittedWithin || ''}
                  onChange={(e) => setFilters({ ...filters, submittedWithin: e.target.value ? Number(e.target.value) : undefined })}
                  className="input"
                >
                  <option value="">Any time</option>
                  <option value="1">Last 24 hours</option>
                  <option value="3">Last 3 days</option>
                  <option value="7">Last 7 days</option>
                  <option value="14">Last 14 days</option>
                  <option value="30">Last 30 days</option>
                </select>
              </div>

              {/* Vehicle Interest */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vehicle Interest
                </label>
                <select
                  value={filters.vehicleInterest === undefined ? '' : filters.vehicleInterest.toString()}
                  onChange={(e) => setFilters({ ...filters, vehicleInterest: e.target.value === '' ? undefined : e.target.value === 'true' })}
                  className="input"
                >
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>

              {/* Min Income */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Monthly Income (R)
                </label>
                <input
                  type="number"
                  value={filters.minIncome || ''}
                  onChange={(e) => setFilters({ ...filters, minIncome: e.target.value ? Number(e.target.value) : undefined })}
                  className="input"
                  placeholder="e.g., 15000"
                />
              </div>

              {/* Min Credit Score */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Credit Score
                </label>
                <input
                  type="number"
                  value={filters.minCreditScore || ''}
                  onChange={(e) => setFilters({ ...filters, minCreditScore: e.target.value ? Number(e.target.value) : undefined })}
                  className="input"
                  placeholder="e.g., 600"
                  min="300"
                  max="850"
                />
              </div>

              {/* Provinces */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Provinces
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape'].map(province => (
                    <label key={province} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.provinces.includes(province)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFilters({ ...filters, provinces: [...filters.provinces, province] });
                          } else {
                            setFilters({ ...filters, provinces: filters.provinces.filter(p => p !== province) });
                          }
                        }}
                        className="mr-1"
                      />
                      <span className="text-sm text-gray-700">{province}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={handlePreview}
                disabled={previewMutation.isLoading}
                className="btn-secondary"
              >
                {previewMutation.isLoading ? 'Loading...' : 'Preview Purchase'}
              </button>
            </div>
          </div>

          {/* Preview Results */}
          {preview && (
            <div className="card mt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Sample Leads</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dealership</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {preview.leads.map((lead: any) => (
                      <tr key={lead.id}>
                        <td className="px-4 py-3 text-sm text-gray-900">{lead.customerName}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{lead.dealershipName}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{lead.city}, {lead.province}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{lead.completenessScore}%</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">R{Number(lead.priceFrozen).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {preview.matchingLeads > 10 && (
                <p className="mt-3 text-sm text-gray-500">
                  Showing 10 of {preview.matchingLeads} matching leads
                </p>
              )}
            </div>
          )}
        </div>

        {/* Summary Panel */}
        <div>
          <div className="card sticky top-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Purchase Summary</h2>
            
            {preview ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Matching Leads</span>
                  <span className="text-lg font-semibold text-gray-900">{preview.matchingLeads}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Subtotal</span>
                  <span className="text-sm text-gray-900">R{preview.totalPrice.toFixed(2)}</span>
                </div>

                {preview.discount.percent > 0 && (
                  <div className="flex justify-between items-center text-success-600">
                    <span className="text-sm font-medium">
                      Volume Discount ({preview.discount.percent}%)
                    </span>
                    <span className="text-sm font-medium">-R{preview.discount.amount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                  <span className="text-base font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-primary-600">R{preview.finalPrice.toFixed(2)}</span>
                </div>

                <button
                  onClick={handlePurchase}
                  disabled={purchaseMutation.isLoading || preview.matchingLeads === 0}
                  className="btn-primary w-full"
                >
                  {purchaseMutation.isLoading ? 'Processing...' : 'Purchase All Leads'}
                </button>

                {/* Discount Tiers */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Volume Discounts</h3>
                  <div className="space-y-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>5-9 leads</span>
                      <span className="font-medium">5% off</span>
                    </div>
                    <div className="flex justify-between">
                      <span>10-24 leads</span>
                      <span className="font-medium">10% off</span>
                    </div>
                    <div className="flex justify-between">
                      <span>25-49 leads</span>
                      <span className="font-medium">15% off</span>
                    </div>
                    <div className="flex justify-between">
                      <span>50-99 leads</span>
                      <span className="font-medium">20% off</span>
                    </div>
                    <div className="flex justify-between">
                      <span>100+ leads</span>
                      <span className="font-medium text-success-600">25% off</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  Set your filters and click "Preview Purchase" to see matching leads
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
