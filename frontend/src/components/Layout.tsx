import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import {
  HomeIcon,
  DocumentPlusIcon,
  BuildingStorefrontIcon,
  WalletIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ClockIcon,
  CreditCardIcon,
  ShoppingBagIcon,
} from '@heroicons/react/24/outline';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const publicPages = ['/', '/leads/marketplace', '/cart', '/login', '/register'];
  const isPublicPage = publicPages.includes(router.pathname);

  if (!user && !isPublicPage) {
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['AGENT', 'BUYER', 'ADMIN'] },
    { name: 'Submit Lead', href: '/leads/submit', icon: DocumentPlusIcon, roles: ['AGENT'] },
    { name: 'My Leads', href: '/leads/my-leads', icon: ClockIcon, roles: ['AGENT'] },
    { name: 'Marketplace', href: '/leads/marketplace', icon: BuildingStorefrontIcon, roles: ['BUYER', 'ADMIN', 'PUBLIC'] },
    { name: 'Bulk Purchase', href: '/leads/bulk-purchase', icon: ShoppingBagIcon, roles: ['BUYER', 'ADMIN'] },
    { name: 'Cart', href: '/cart', icon: ShoppingBagIcon, roles: ['BUYER', 'PUBLIC'] },
    { name: 'Purchased', href: '/leads/purchased', icon: CreditCardIcon, roles: ['BUYER'] },
    { name: 'Wallet', href: '/wallet', icon: WalletIcon, roles: ['AGENT', 'BUYER'] },
    { name: 'Settings', href: '/settings', icon: Cog6ToothIcon, roles: ['AGENT', 'BUYER', 'ADMIN'] },
    { name: 'Users', href: '/admin/users', icon: UserGroupIcon, roles: ['ADMIN'] },
    { name: 'Disputes', href: '/admin/disputes', icon: Cog6ToothIcon, roles: ['ADMIN'] },
  ];

  const filteredNavigation = navigation.filter(item => 
    user ? item.roles.includes(user.role) : item.roles.includes('PUBLIC')
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600/75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white border-r border-gray-200 shadow-xl">
          <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-primary-600">
              DigiLead
            </h1>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
            {filteredNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                  router.pathname === item.href
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className={`mr-3 h-5 w-5 ${router.pathname === item.href ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200 overflow-y-auto">
          <div className="flex h-16 items-center px-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-primary-600">
              DigiLead
            </h1>
          </div>
          
          <nav className="flex-1 space-y-1 px-3 py-4">
            {filteredNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                  router.pathname === item.href
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className={`mr-3 h-5 w-5 ${
                  router.pathname === item.href ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                {item.name}
              </Link>
            ))}
          </nav>
          
          {user ? (
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center mb-3">
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-600">
                    {user.firstName?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700">
                    {user.firstName && user.lastName 
                      ? `${user.firstName} ${user.lastName}` 
                      : user.email}
                  </p>
                  <p className="text-xs text-gray-500">{user.role}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <ArrowRightOnRectangleIcon className="mr-2 h-5 w-5 text-gray-400" />
                Sign Out
              </button>
            </div>
          ) : (
             <div className="p-4 border-t border-gray-200">
                <Link href="/login" className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">
                  Sign In
                </Link>
             </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 lg:hidden flex h-16 flex-shrink-0 bg-white border-b border-gray-200 shadow-sm">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
             <h1 className="text-xl font-bold text-primary-600">DigiLead</h1>
             {!user && (
               <Link href="/login" className="text-sm font-medium text-primary-600 hover:text-primary-700">Sign In</Link>
             )}
          </div>
        </div>

        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
