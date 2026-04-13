
# ============================================================================
# 1. LAYOUT.TSX - Futuristic Dark Mode Sidebar with Glassmorphism
# ============================================================================
$layoutContent = @'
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
  SparklesIcon,
} from '@heroicons/react/24/outline';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const publicPages = ['/leads/marketplace', '/cart', '/login', '/register'];
  const isPublicPage = publicPages.includes(router.pathname);

  if (!user && !isPublicPage) {
    return <div>{children}</div>;
  }

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['AGENT', 'BUYER', 'ADMIN'] },
    { name: 'Submit Lead', href: '/leads/submit', icon: DocumentPlusIcon, roles: ['AGENT'] },
    { name: 'My Leads', href: '/leads/my-leads', icon: ClockIcon, roles: ['AGENT'] },
    { name: 'Marketplace', href: '/leads/marketplace', icon: BuildingStorefrontIcon, roles: ['BUYER', 'ADMIN', 'PUBLIC'] },
    { name: 'Cart', href: '/cart', icon: ShoppingBagIcon, roles: ['BUYER', 'PUBLIC'] },
    { name: 'Payment History', href: '/leads/purchased', icon: CreditCardIcon, roles: ['BUYER'] },
    { name: 'Wallet', href: '/wallet', icon: WalletIcon, roles: ['AGENT', 'BUYER'] },
    { name: 'Settings', href: '/settings', icon: Cog6ToothIcon, roles: ['AGENT', 'BUYER', 'ADMIN'] },
    { name: 'Users', href: '/admin/users', icon: UserGroupIcon, roles: ['ADMIN'] },
    { name: 'Disputes', href: '/admin/disputes', icon: Cog6ToothIcon, roles: ['ADMIN'] },
  ];

  const filteredNavigation = navigation.filter(item => 
    user ? item.roles.includes(user.role) : item.roles.includes('PUBLIC')
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900">
      {/* Mobile sidebar */}
      <div className={