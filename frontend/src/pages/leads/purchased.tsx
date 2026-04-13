import { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { leadsApi } from '@/lib/api';
import { format } from 'date-fns';
import Link from 'next/link';
import { 
  MagnifyingGlassIcon, 
  DocumentArrowDownIcon,
  TableCellsIcon,
  FunnelIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface Lead {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  dealershipName: string;
  debtAmount: number;
  monthlyIncome: number;
  employmentStatus: string;
  qualityScore: number;
  price: number;
  purchasedAt: string;
  additionalData?: {
    idNumber?: string;
    dateOfBirth?: string;
    maritalStatus?: string;
    dependents?: number;
    employerName?: string;
    workPhoneNumber?: string;
    homeAddress?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    bankName?: string;
    accountType?: string;
    creditScore?: number;
    existingLoans?: boolean;
    vehicleInterest?: boolean;
    vehicleType?: string;
    vehicleBudget?: number;
    tradeInVehicle?: boolean;
    additionalInfo?: string;
  };
}

export default function PurchasedLeads() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortField, setSortField] = useState<keyof Lead>('purchasedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Helper function to safely format dates
  const formatDate = (dateString: string, formatStr: string) => {
    if (!dateString || isNaN(new Date(dateString).getTime())) {
      return 'N/A';
    }
    return format(new Date(dateString), formatStr);
  };

  const { data: leadsData, isLoading } = useQuery(
    'purchased-leads',
    () => leadsApi.getPurchased(),
    { refetchInterval: 30000 }
  );

  const leads = leadsData?.data?.leads || [];

  // Filter and sort leads
  const filteredLeads = useMemo(() => {
    let filtered = leads.filter((lead: Lead) => {
      const matchesSearch = 
        lead.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.customerPhone.includes(searchTerm) ||
        lead.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.dealershipName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = selectedCategory === 'All' || 
        (selectedCategory === 'High Value' && lead.debtAmount > 100000) ||
        (selectedCategory === 'Premium Quality' && lead.qualityScore >= 80) ||
        (selectedCategory === 'Vehicle Interest' && lead.additionalData?.vehicleInterest) ||
        (selectedCategory === 'Recent' && new Date(lead.purchasedAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));

      return matchesSearch && matchesCategory;
    });

    // Sort leads
    filtered.sort((a: Lead, b: Lead) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [leads, searchTerm, selectedCategory, sortField, sortDirection]);

  const handleSort = (field: keyof Lead) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectLead = (leadId: string) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleSelectAll = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map((lead: Lead) => lead.id));
    }
  };

  const exportToCSV = () => {
    const leadsToExport = selectedLeads.length > 0 
      ? filteredLeads.filter((lead: Lead) => selectedLeads.includes(lead.id))
      : filteredLeads;

    const headers = [
      'Customer Name', 'Phone', 'Email', 'ID Number', 'Date of Birth',
      'Marital Status', 'Dependents', 'Employment Status', 'Employer',
      'Work Phone', 'Monthly Income', 'Total Debt', 'Home Address',
      'City', 'Province', 'Postal Code', 'Bank Name', 'Account Type',
      'Credit Score', 'Existing Loans', 'Vehicle Interest', 'Vehicle Type',
      'Vehicle Budget', 'Trade In', 'Quality Score', 'Price Paid',
      'Purchase Date', 'Dealership', 'Additional Info'
    ];

    const csvContent = [
      headers.join(','),
      ...leadsToExport.map((lead: Lead) => [
        `"${lead.customerName}"`,
        `"${lead.customerPhone}"`,
        `"${lead.customerEmail}"`,
        `"${lead.additionalData?.idNumber || ''}"`,
        `"${lead.additionalData?.dateOfBirth || ''}"`,
        `"${lead.additionalData?.maritalStatus || ''}"`,
        `"${lead.additionalData?.dependents || ''}"`,
        `"${lead.employmentStatus}"`,
        `"${lead.additionalData?.employerName || ''}"`,
        `"${lead.additionalData?.workPhoneNumber || ''}"`,
        `"${lead.monthlyIncome}"`,
        `"${lead.debtAmount}"`,
        `"${lead.additionalData?.homeAddress || ''}"`,
        `"${lead.additionalData?.city || ''}"`,
        `"${lead.additionalData?.province || ''}"`,
        `"${lead.additionalData?.postalCode || ''}"`,
        `"${lead.additionalData?.bankName || ''}"`,
        `"${lead.additionalData?.accountType || ''}"`,
        `"${lead.additionalData?.creditScore || ''}"`,
        `"${lead.additionalData?.existingLoans ? 'Yes' : 'No'}"`,
        `"${lead.additionalData?.vehicleInterest ? 'Yes' : 'No'}"`,
        `"${lead.additionalData?.vehicleType || ''}"`,
        `"${lead.additionalData?.vehicleBudget || ''}"`,
        `"${lead.additionalData?.tradeInVehicle ? 'Yes' : 'No'}"`,
        `"${lead.qualityScore}%"`,
        `"R${lead.price}"`,
        `"${formatDate(lead.purchasedAt, 'yyyy-MM-dd HH:mm')}"`,
        `"${lead.dealershipName}"`,
        `"${lead.additionalData?.additionalInfo || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `digilead-purchased-leads-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success(`Exported ${leadsToExport.length} leads to CSV`);
  };

  const exportToPDF = async () => {
    toast('PDF export feature coming soon', { icon: 'ℹ️' });
  };

  const categories = ['All', 'High Value', 'Premium Quality', 'Vehicle Interest', 'Recent'];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'bg-success-100 text-success-800';
    if (score >= 60) return 'bg-warning-100 text-warning-800';
    return 'bg-danger-100 text-danger-800';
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
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {filteredLeads.length} Purchased Leads
            </h1>
            <p className="text-gray-600">Manage and export your purchased lead data.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setViewMode(viewMode === 'table' ? 'cards' : 'table')}
              className="btn btn-secondary"
            >
              {viewMode === 'table' ? 'Card View' : 'Table View'}
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-secondary"
            >
              <FunnelIcon className="h-4 w-4 mr-2" />
              Filters
            </button>
            <button
              onClick={exportToCSV}
              className="btn btn-secondary"
            >
              <TableCellsIcon className="h-4 w-4 mr-2" />
              Export CSV
            </button>
            <button
              onClick={exportToPDF}
              className="btn btn-secondary"
            >
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              Export PDF
            </button>
          </div>
        </div>
      </div>
      {/* Filters */}
      {showFilters && (
        <div className="mb-6 card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Filters</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selected: {selectedLeads.length} leads
              </label>
              <button
                onClick={() => setSelectedLeads([])}
                className="btn btn-secondary w-full"
                disabled={selectedLeads.length === 0}
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
          <div className="text-sm text-gray-500">Total Leads</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-success-600">
            {leads.filter((l: any) => (l.qualityScore || 0) >= 80).length}
          </div>
          <div className="text-sm text-gray-500">Premium Quality</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-primary-600">
            R{leads.reduce((sum: number, l: any) => sum + (l.price || 0), 0).toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">Total Invested</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-warning-600">
            {selectedLeads.length}
          </div>
          <div className="text-sm text-gray-500">Selected</div>
        </div>
      </div>

      {/* Main Content */}
      {leads.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No purchased leads</h3>
          <p className="text-gray-500 mb-4">
            You haven't purchased any leads yet. Browse the marketplace to find quality leads.
          </p>
          <Link href="/leads/marketplace" className="btn btn-primary">
            Browse Marketplace
          </Link>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                      onChange={handleSelectAll}
                      className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                    />
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('customerName')}
                  >
                    <div className="flex items-center">
                      Name
                      {sortField === 'customerName' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Financial
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('qualityScore')}
                  >
                    <div className="flex items-center">
                      Quality
                      {sortField === 'qualityScore' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center">
                      Price
                      {sortField === 'price' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('purchasedAt')}
                  >
                    <div className="flex items-center">
                      Purchase Date
                      {sortField === 'purchasedAt' && (
                        sortDirection === 'asc' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLeads.map((lead: Lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => handleSelectLead(lead.id)}
                        className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600">
                              {lead.customerName.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {lead.customerName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {lead.dealershipName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="flex items-center mb-1">
                          <PhoneIcon className="h-4 w-4 text-gray-400 mr-2" />
                          {lead.customerPhone}
                        </div>
                        <div className="flex items-center">
                          <EnvelopeIcon className="h-4 w-4 text-gray-400 mr-2" />
                          {lead.customerEmail}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>Income: R{lead.monthlyIncome?.toLocaleString() || '0'}</div>
                        <div>Debt: R{lead.debtAmount?.toLocaleString() || '0'}</div>
                        <div className="text-xs text-gray-500">{lead.employmentStatus}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreBadge(lead.qualityScore || 0)}`}>
                        {lead.qualityScore || 0}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        R{(lead.price || 0).toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(lead.purchasedAt, 'MMM dd, yyyy')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(lead.purchasedAt, 'HH:mm')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="text-primary-600 hover:text-primary-900 mr-3"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <a
                        href={`tel:${lead.customerPhone}`}
                        className="text-success-600 hover:text-success-900 mr-3"
                      >
                        <PhoneIcon className="h-4 w-4" />
                      </a>
                      <a
                        href={`mailto:${lead.customerEmail}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <EnvelopeIcon className="h-4 w-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card View - Original Implementation */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead: Lead) => (
            <div key={lead.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedLeads.includes(lead.id)}
                    onChange={() => handleSelectLead(lead.id)}
                    className="h-4 w-4 text-primary-600 border-gray-300 rounded mr-3"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {lead.customerName}
                    </h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreBadge(lead.qualityScore || 0)}`}>
                      {lead.qualityScore || 0}% Quality
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary-600">
                    R{(lead.price || 0).toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">Paid</div>
                </div>
              </div>

              {/* Full Contact Details */}
              <div className="bg-success-50 border border-success-200 rounded-md p-3 mb-4">
                <div className="flex items-center mb-2">
                  <svg className="h-4 w-4 text-success-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-success-800">
                    Full Contact Details
                  </span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-success-700">Phone:</span>
                    <span className="font-medium text-success-900">{lead.customerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-success-700">Email:</span>
                    <span className="font-medium text-success-900">{lead.customerEmail}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Debt Amount:</span>
                  <span className="font-medium">R{lead.debtAmount?.toLocaleString() || '0'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Monthly Income:</span>
                  <span className="font-medium">R{lead.monthlyIncome?.toLocaleString() || '0'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Employment:</span>
                  <span className="font-medium">{lead.employmentStatus || 'Not specified'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Purchase Date:</span>
                  <span className="font-medium">
                    {formatDate(lead.purchasedAt, 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <button 
                    onClick={() => setSelectedLead(lead)}
                    className="btn btn-secondary text-sm"
                  >
                    View Details
                  </button>
                  <div className="flex space-x-2">
                    <a
                      href={`tel:${lead.customerPhone}`}
                      className="btn btn-primary text-sm"
                    >
                      Call
                    </a>
                    <a
                      href={`mailto:${lead.customerEmail}`}
                      className="btn btn-primary text-sm"
                    >
                      Email
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setSelectedLead(null)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Lead Details: {selectedLead.customerName}</h3>
                  <button
                    onClick={() => setSelectedLead(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Information */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Personal Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Full Name:</span>
                        <span className="font-medium">{selectedLead.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Phone:</span>
                        <span className="font-medium">{selectedLead.customerPhone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Email:</span>
                        <span className="font-medium">{selectedLead.customerEmail}</span>
                      </div>
                      {selectedLead.additionalData?.idNumber && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">ID Number:</span>
                          <span className="font-medium">{selectedLead.additionalData.idNumber}</span>
                        </div>
                      )}
                      {selectedLead.additionalData?.dateOfBirth && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Date of Birth:</span>
                          <span className="font-medium">{selectedLead.additionalData.dateOfBirth}</span>
                        </div>
                      )}
                      {selectedLead.additionalData?.maritalStatus && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Marital Status:</span>
                          <span className="font-medium">{selectedLead.additionalData.maritalStatus}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Financial Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Monthly Income:</span>
                        <span className="font-medium">R{selectedLead.monthlyIncome?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Total Debt:</span>
                        <span className="font-medium">R{selectedLead.debtAmount?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Employment:</span>
                        <span className="font-medium">{selectedLead.employmentStatus}</span>
                      </div>
                      {selectedLead.additionalData?.creditScore && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Credit Score:</span>
                          <span className="font-medium">{selectedLead.additionalData.creditScore}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-500">Quality Score:</span>
                        <span className={`font-medium ${getScoreColor(selectedLead.qualityScore || 0)}`}>
                          {selectedLead.qualityScore || 0}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Price Paid:</span>
                        <span className="font-medium text-primary-600">R{selectedLead.price?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                {selectedLead.additionalData?.additionalInfo && (
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-3">Additional Notes</h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                      {selectedLead.additionalData.additionalInfo}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <a
                  href={`tel:${selectedLead.customerPhone}`}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-success-600 text-base font-medium text-white hover:bg-success-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-success-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Call Customer
                </a>
                <a
                  href={`mailto:${selectedLead.customerEmail}`}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Send Email
                </a>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm"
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