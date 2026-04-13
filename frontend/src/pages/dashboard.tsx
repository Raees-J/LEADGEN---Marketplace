import { useAuth } from '@/hooks/useAuth';
import { useQuery } from 'react-query';
import { adminApi, walletApi, leadsApi } from '@/lib/api';
import {
  DocumentPlusIcon,
  ShoppingCartIcon,
  WalletIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  BanknotesIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useAuth();

  const { data: walletData } = useQuery(
    'wallet-balance',
    () => walletApi.getBalance(),
    { enabled: user?.role !== 'ADMIN' }
  );

  const { data: myLeads } = useQuery(
    'my-leads',
    () => leadsApi.getMyLeads(),
    { enabled: user?.role === 'AGENT' }
  );

  const { data: availableLeads } = useQuery(
    'available-leads',
    () => leadsApi.getAvailable(),
    { enabled: user?.role === 'BUYER' }
  );

  const { data: adminStats } = useQuery(
    'admin-stats',
    () => adminApi.getStats(),
    { enabled: user?.role === 'ADMIN' }
  );

  const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 ${colorClass}`} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-lg font-semibold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAgentDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-gray-900">Agent Overview</h2>
         <Link href="/leads/submit" className="btn btn-primary">Submit New Lead</Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Leads" value={myLeads?.data?.leads?.length || 0} icon={DocumentPlusIcon} colorClass="text-primary-600" />
        <StatCard title="Wallet Balance" value={`R${walletData?.data?.balance?.toFixed(2) || '0.00'}`} icon={WalletIcon} colorClass="text-success-600" />
        <StatCard title="Sold Leads" value={myLeads?.data?.leads?.filter((l: any) => l.status === 'SOLD').length || 0} icon={CheckBadgeIcon} colorClass="text-success-600" />
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {myLeads?.data?.leads?.slice(0, 5).map((lead: any) => (
                <tr key={lead.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lead.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R{lead.price}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      lead.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
                      lead.status === 'SOLD' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {lead.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!myLeads?.data?.leads?.length && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No leads submitted yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderBuyerDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-gray-900">Buyer Hub</h2>
         <Link href="/leads/marketplace" className="btn btn-primary">Browse Marketplace</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <StatCard title="Wallet Balance" value={`R${walletData?.data?.balance?.toFixed(2) || '0.00'}`} icon={WalletIcon} colorClass="text-success-600" />
         <StatCard title="Marketplace Leads" value={availableLeads?.data?.leads?.length || 0} icon={ShoppingCartIcon} colorClass="text-primary-600" />
      </div>
      
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Top Picks For You</h3>
        <div className="text-center py-8">
            <p className="text-gray-500 mb-4">Discover premium leads tailored to your industry.</p>
            <Link href="/leads/marketplace" className="text-primary-600 hover:text-primary-700 font-medium">
                Go to Marketplace →
            </Link>
        </div>
      </div>
    </div>
  );

  const renderAdminDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Users" value={adminStats?.data?.totalUsers || 0} icon={UserGroupIcon} colorClass="text-primary-600" />
        <StatCard title="Total Leads" value={adminStats?.data?.totalLeads || 0} icon={DocumentPlusIcon} colorClass="text-primary-600" />
        <StatCard title="Total Revenue" value={`R${adminStats?.data?.totalRevenue?.toFixed(2) || '0.00'}`} icon={BanknotesIcon} colorClass="text-success-600" />
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto">
      {user.role === 'AGENT' && renderAgentDashboard()}
      {user.role === 'BUYER' && renderBuyerDashboard()}
      {user.role === 'ADMIN' && renderAdminDashboard()}
    </div>
  );
}
