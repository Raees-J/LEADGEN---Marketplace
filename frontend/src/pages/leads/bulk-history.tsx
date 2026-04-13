import { useState } from 'react';
import { useQuery } from 'react-query';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import Link from 'next/link';

export default function BulkHistory() {
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null);

  const { data: historyData, isLoading } = useQuery(
    'bulk-purchase-history',
    () => api.get('/leads/bulk/history').then(res => res.data),
    { refetchInterval: 10000 }
  );

  const bulkPurchases = historyData?.bulkPurchases || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'badge-success';
      case 'PROCESSING':
        return 'badge-warning';
      case 'FAILED':
        return 'badge-danger';
      default:
        return 'badge-gray';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Completed';
      case 'PROCESSING':
        return 'Processing';
      case 'FAILED':
        return 'Failed';
      case 'PENDING':
        return 'Pending';
      default:
        return status;
    }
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
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bulk Purchase History</h1>
          <p className="text-gray-600">View your bulk lead purchase transactions</p>
        </div>
        <Link href="/leads/bulk-purchase" className="btn-primary">
          New Bulk Purchase
        </Link>
      </div>

      {bulkPurchases.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bulk purchases yet</h3>
          <p className="text-gray-500 mb-4">Start by creating your first bulk purchase</p>
          <Link href="/leads/bulk-purchase" className="btn-primary inline-block">
            Create Bulk Purchase
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leads
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bulkPurchases.map((purchase: any) => (
                  <tr key={purchase.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {purchase.createdAt && !isNaN(new Date(purchase.createdAt).getTime())
                        ? format(new Date(purchase.createdAt), 'MMM dd, yyyy HH:mm')
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusBadge(purchase.status)}`}>
                        {getStatusText(purchase.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {purchase.processedLeads} / {purchase.totalLeads}
                      {purchase.failedLeads > 0 && (
                        <span className="text-danger-600 ml-1">
                          ({purchase.failedLeads} failed)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-success-600 font-medium">
                      {Number(purchase.discountPercent)}% 
                      <span className="text-gray-500 ml-1">
                        (-R{Number(purchase.discountAmount).toFixed(2)})
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div>
                        <div className="text-gray-500 line-through text-xs">
                          R{Number(purchase.totalAmount).toFixed(2)}
                        </div>
                        <div className="text-primary-600">
                          R{Number(purchase.finalAmount).toFixed(2)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedPurchase(purchase)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedPurchase && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Bulk Purchase Details</h2>
                  <p className="text-sm text-gray-500">ID: {selectedPurchase.id}</p>
                </div>
                <button
                  onClick={() => setSelectedPurchase(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className={`badge ${getStatusBadge(selectedPurchase.status)}`}>
                      {getStatusText(selectedPurchase.status)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedPurchase.createdAt && !isNaN(new Date(selectedPurchase.createdAt).getTime())
                        ? format(new Date(selectedPurchase.createdAt), 'MMM dd, yyyy HH:mm')
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Leads</p>
                    <p className="text-sm font-medium text-gray-900">{selectedPurchase.totalLeads}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Processed</p>
                    <p className="text-sm font-medium text-gray-900">{selectedPurchase.processedLeads}</p>
                  </div>
                  {selectedPurchase.failedLeads > 0 && (
                    <div>
                      <p className="text-sm text-gray-500">Failed</p>
                      <p className="text-sm font-medium text-danger-600">{selectedPurchase.failedLeads}</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Pricing</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="text-gray-900">R{Number(selectedPurchase.totalAmount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-success-600">
                      <span>Discount ({Number(selectedPurchase.discountPercent)}%)</span>
                      <span>-R{Number(selectedPurchase.discountAmount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-base font-semibold border-t border-gray-200 pt-2">
                      <span className="text-gray-900">Total Paid</span>
                      <span className="text-primary-600">R{Number(selectedPurchase.finalAmount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {selectedPurchase.filters && (
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-2">Filters Applied</h3>
                    <div className="bg-gray-50 rounded p-3">
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(selectedPurchase.filters, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {selectedPurchase.errorMessage && (
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-danger-600 mb-2">Error</h3>
                    <p className="text-sm text-gray-700">{selectedPurchase.errorMessage}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedPurchase(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
