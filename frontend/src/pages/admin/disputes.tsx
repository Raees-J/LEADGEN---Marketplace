import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminDisputes() {
  const queryClient = useQueryClient();
  const [selectedDispute, setSelectedDispute] = useState<any>(null);
  const [resolution, setResolution] = useState('');
  const [refund, setRefund] = useState(false);

  const { data: disputesData, isLoading } = useQuery(
    'admin-disputes',
    adminApi.getDisputes
  );

  const resolveDisputeMutation = useMutation(
    ({ disputeId, data }: { disputeId: string; data: any }) => 
      adminApi.resolveDispute(disputeId, data),
    {
      onSuccess: () => {
        toast.success('Dispute resolved successfully!');
        setSelectedDispute(null);
        setResolution('');
        setRefund(false);
        queryClient.invalidateQueries('admin-disputes');
      },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to resolve dispute');
    },
  });

  const disputes = disputesData?.data?.disputes || [];

  const handleResolveDispute = () => {
    if (!resolution.trim()) {
      toast.error('Please provide a resolution');
      return;
    }

    resolveDisputeMutation.mutate({
      disputeId: selectedDispute.id,
      data: {
        resolution,
        refund,
      }
    });
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'open':
        return 'badge-warning';
      case 'resolved':
        return 'badge-success';
      default:
        return 'badge-gray';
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dispute Management</h1>
        <p className="text-gray-600">Review and resolve customer disputes.</p>
      </div>

      {/* Disputes List */}
      <div className="card">
        {disputes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No disputes</h3>
            <p className="text-gray-500">All disputes have been resolved.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Lead ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Raised By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {disputes.map((dispute: any) => (
                  <tr key={dispute.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {dispute.leadId.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {dispute.raiser?.firstName} {dispute.raiser?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{dispute.raiser?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {dispute.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusBadgeClass(dispute.status)}`}>
                        {dispute.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dispute.createdAt && !isNaN(new Date(dispute.createdAt).getTime()) 
                        ? format(new Date(dispute.createdAt), 'MMM dd, yyyy') 
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {dispute.status === 'open' && (
                        <button
                          onClick={() => setSelectedDispute(dispute)}
                          className="btn btn-primary text-xs"
                        >
                          Resolve
                        </button>
                      )}
                      {dispute.status === 'resolved' && (
                        <span className="text-success-600">Resolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resolve Dispute Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Resolve Dispute
            </h3>
            
            <div className="mb-4">
              <div className="text-sm text-gray-500 mb-2">Dispute Details:</div>
              <div className="bg-gray-50 p-3 rounded text-sm">
                <div><strong>Lead ID:</strong> {selectedDispute.leadId}</div>
                <div><strong>Raised by:</strong> {selectedDispute.raiser?.firstName} {selectedDispute.raiser?.lastName}</div>
                <div><strong>Reason:</strong> {selectedDispute.reason}</div>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resolution
              </label>
              <textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                rows={3}
                className="input"
                placeholder="Describe how this dispute was resolved..."
              />
            </div>

            <div className="mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={refund}
                  onChange={(e) => setRefund(e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Issue refund to buyer
                </span>
              </label>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setSelectedDispute(null);
                  setResolution('');
                  setRefund(false);
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleResolveDispute}
                disabled={resolveDisputeMutation.isLoading}
                className="btn btn-primary"
              >
                {resolveDisputeMutation.isLoading ? 'Resolving...' : 'Resolve Dispute'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {disputes.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">{disputes.length}</div>
            <div className="text-sm text-gray-500">Total Disputes</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-warning-600">
              {disputes.filter((d: any) => d.status === 'open').length}
            </div>
            <div className="text-sm text-gray-500">Open Disputes</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-success-600">
              {disputes.filter((d: any) => d.status === 'resolved').length}
            </div>
            <div className="text-sm text-gray-500">Resolved</div>
          </div>
        </div>
      )}
    </div>
  );
}