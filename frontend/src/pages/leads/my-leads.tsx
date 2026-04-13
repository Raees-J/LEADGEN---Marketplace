import { useState } from 'react';
import { useQuery } from 'react-query';
import { leadsApi } from '@/lib/api';
import { format } from 'date-fns';

export default function MyLeads() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: leadsData, isLoading } = useQuery(
    ['my-leads', statusFilter],
    () => leadsApi.getMyLeads(statusFilter || undefined),
    { refetchInterval: 30000 }
  );

  const leads = leadsData?.data?.leads || [];

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
      case 'VERIFIED':
        return 'badge-success';
      case 'PENDING_VERIFICATION':
      case 'SUBMITTED':
        return 'badge-warning';
      case 'REJECTED':
      case 'DISPUTED':
        return 'badge-danger';
      case 'SOLD':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'badge-gray';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 'Submitted';
      case 'PENDING_VERIFICATION':
        return 'Pending SMS';
      case 'VERIFIED':
        return 'Verified';
      case 'AVAILABLE':
        return 'Available';
      case 'SOLD':
        return 'Sold';
      case 'REJECTED':
        return 'Rejected';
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Leads</h1>
        <p className="text-gray-600">Track the status and performance of your submitted leads.</p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-auto"
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="PENDING_VERIFICATION">Pending SMS</option>
            <option value="VERIFIED">Verified</option>
            <option value="AVAILABLE">Available</option>
            <option value="SOLD">Sold</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="card">
        {leads.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No leads found</h3>
            <p className="text-gray-500">
              {statusFilter ? `No leads with status "${statusFilter}"` : 'You haven\'t submitted any leads yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dealership
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leads.map((lead: any) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {lead.customerName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {lead.phoneNumber}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.dealershipName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusBadgeClass(lead.status)}`}>
                        {getStatusText(lead.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">
                          {lead.completenessScore}%
                        </div>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${lead.completenessScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {lead.priceFrozen ? `R${lead.priceFrozen.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lead.createdAt && !isNaN(new Date(lead.createdAt).getTime()) 
                        ? format(new Date(lead.createdAt), 'MMM dd, yyyy') 
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {leads.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <div className="text-2xl font-bold text-gray-900">
              {leads.length}
            </div>
            <div className="text-sm text-gray-500">Total Leads</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-success-600">
              {leads.filter((l: any) => l.status === 'SOLD').length}
            </div>
            <div className="text-sm text-gray-500">Sold</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-warning-600">
              {leads.filter((l: any) => ['SUBMITTED', 'PENDING_VERIFICATION', 'VERIFIED', 'AVAILABLE'].includes(l.status)).length}
            </div>
            <div className="text-sm text-gray-500">Active</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600">
              R{leads.filter((l: any) => l.status === 'SOLD').reduce((sum: number, l: any) => sum + (l.priceFrozen || 0), 0).toFixed(2)}
            </div>
            <div className="text-sm text-gray-500">Total Earned</div>
          </div>
        </div>
      )}
    </div>
  );
}