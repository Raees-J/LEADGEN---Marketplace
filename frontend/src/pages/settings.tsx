import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { settingsApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { 
  UserIcon, 
  CreditCardIcon, 
  BellIcon,
  ShieldCheckIcon,
  KeyIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'AGENT' | 'BUYER' | 'ADMIN';
  phone?: string;
  company?: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    branchCode: string;
    accountType: string;
  };
  preferences: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    marketingEmails: boolean;
    leadAlerts: boolean;
    weeklyReports: boolean;
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: string;
    loginSessions: number;
  };
}

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
  company: string;
}

interface BankDetailsForm {
  bankName: string;
  accountNumber: string;
  branchCode: string;
  accountType: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function Settings() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'profile' | 'payment' | 'notifications' | 'security' | 'privacy'>('profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // User profile data from API
  const { data: userProfile, isLoading } = useQuery<UserProfile>('user-profile', () => 
    settingsApi.getProfile().then(res => res.data.data)
  );

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm<ProfileForm>();
  const { register: registerBank, handleSubmit: handleBankSubmit, formState: { errors: bankErrors } } = useForm<BankDetailsForm>();
  const { register: registerPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword, formState: { errors: passwordErrors } } = useForm<PasswordForm>();

  const updateProfileMutation = useMutation(
    async (data: ProfileForm) => {
      // Mock API call
      return new Promise((resolve) => {
        setTimeout(() => resolve(data), 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Profile updated successfully!');
        queryClient.invalidateQueries('user-profile');
      },
      onError: () => {
        toast.error('Failed to update profile');
      },
    }
  );
  const updateBankDetailsMutation = useMutation(
    async (data: BankDetailsForm) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(data), 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Bank details updated successfully!');
        queryClient.invalidateQueries('user-profile');
      },
      onError: () => {
        toast.error('Failed to update bank details');
      },
    }
  );

  const changePasswordMutation = useMutation(
    async (data: PasswordForm) => {
      if (data.newPassword !== data.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      return new Promise((resolve) => {
        setTimeout(() => resolve(data), 1000);
      });
    },
    {
      onSuccess: () => {
        toast.success('Password changed successfully!');
        resetPassword();
      },
      onError: (error: any) => {
        toast.error(error.message || 'Failed to change password');
      },
    }
  );

  const updatePreferencesMutation = useMutation(
    async (preferences: any) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(preferences), 500);
      });
    },
    {
      onSuccess: () => {
        toast.success('Preferences updated successfully!');
        queryClient.invalidateQueries('user-profile');
      },
      onError: () => {
        toast.error('Failed to update preferences');
      },
    }
  );

  const toggleTwoFactorMutation = useMutation(
    async (enabled: boolean) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(enabled), 1000);
      });
    },
    {
      onSuccess: (enabled) => {
        toast.success(`Two-factor authentication ${enabled ? 'enabled' : 'disabled'}!`);
        queryClient.invalidateQueries('user-profile');
      },
      onError: () => {
        toast.error('Failed to update two-factor authentication');
      },
    }
  );
  const onProfileSubmit = (data: ProfileForm) => {
    updateProfileMutation.mutate(data);
  };

  const onBankSubmit = (data: BankDetailsForm) => {
    updateBankDetailsMutation.mutate(data);
  };

  const onPasswordSubmit = (data: PasswordForm) => {
    changePasswordMutation.mutate(data);
  };

  const handlePreferenceChange = (key: string, value: boolean) => {
    const newPreferences = {
      ...userProfile?.preferences,
      [key]: value
    };
    updatePreferencesMutation.mutate(newPreferences);
  };

  const handleToggleTwoFactor = () => {
    const newValue = !userProfile?.security.twoFactorEnabled;
    toggleTwoFactorMutation.mutate(newValue);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: UserIcon },
    { id: 'payment', name: 'Payment & Banking', icon: CreditCardIcon },
    { id: 'notifications', name: 'Notifications', icon: BellIcon },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon },
    { id: 'privacy', name: 'Privacy', icon: KeyIcon },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:w-64 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-3" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
        {/* Main Content */}
        <div className="flex-1">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Profile Information</h3>
              <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      {...registerProfile('name', { required: 'Name is required' })}
                      type="text"
                      defaultValue={userProfile?.name}
                      className="input mt-1"
                    />
                    {profileErrors.name && (
                      <p className="mt-1 text-sm text-red-600">{profileErrors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      {...registerProfile('email', { 
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      type="email"
                      defaultValue={userProfile?.email}
                      className="input mt-1"
                    />
                    {profileErrors.email && (
                      <p className="mt-1 text-sm text-red-600">{profileErrors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      {...registerProfile('phone')}
                      type="tel"
                      defaultValue={userProfile?.phone}
                      className="input mt-1"
                      placeholder="+27123456789"
                    />
                  </div>

                  {userProfile?.role === 'BUYER' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Company Name
                      </label>
                      <input
                        {...registerProfile('company')}
                        type="text"
                        defaultValue={userProfile?.company}
                        className="input mt-1"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isLoading}
                    className="btn btn-primary"
                  >
                    {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}
          {/* Payment & Banking Tab */}
          {activeTab === 'payment' && (
            <div className="space-y-8">
              {/* Payment Methods */}
              <div className="card">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium text-gray-900">Payment Methods</h3>
                  <button className="btn btn-primary">
                    Add Payment Method
                  </button>
                </div>
                <div className="text-sm text-gray-600 mb-4">
                  Manage your saved payment methods for wallet top-ups.
                </div>
                <div className="text-center py-8 text-gray-500">
                  <CreditCardIcon className="mx-auto h-12 w-12 mb-4" />
                  <p>No payment methods saved yet.</p>
                  <p className="text-sm">Add a payment method to get started.</p>
                </div>
              </div>

              {/* Bank Details (for Agents) */}
              {userProfile?.role === 'AGENT' && (
                <div className="card">
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Bank Details</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Your bank details are used for commission payments.
                  </p>
                  <form onSubmit={handleBankSubmit(onBankSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Bank Name
                        </label>
                        <select
                          {...registerBank('bankName', { required: 'Bank name is required' })}
                          defaultValue={userProfile?.bankDetails?.bankName}
                          className="input mt-1"
                        >
                          <option value="">Select Bank</option>
                          <option value="Standard Bank">Standard Bank</option>
                          <option value="FNB">FNB</option>
                          <option value="ABSA">ABSA</option>
                          <option value="Nedbank">Nedbank</option>
                          <option value="Capitec">Capitec</option>
                        </select>
                        {bankErrors.bankName && (
                          <p className="mt-1 text-sm text-red-600">{bankErrors.bankName.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Account Type
                        </label>
                        <select
                          {...registerBank('accountType', { required: 'Account type is required' })}
                          defaultValue={userProfile?.bankDetails?.accountType}
                          className="input mt-1"
                        >
                          <option value="">Select Account Type</option>
                          <option value="Savings">Savings</option>
                          <option value="Cheque">Cheque</option>
                          <option value="Business Cheque">Business Cheque</option>
                        </select>
                        {bankErrors.accountType && (
                          <p className="mt-1 text-sm text-red-600">{bankErrors.accountType.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Account Number
                        </label>
                        <input
                          {...registerBank('accountNumber', { 
                            required: 'Account number is required',
                            pattern: {
                              value: /^[0-9]{10,11}$/,
                              message: 'Please enter a valid account number'
                            }
                          })}
                          type="text"
                          defaultValue={userProfile?.bankDetails?.accountNumber}
                          className="input mt-1"
                          placeholder="1234567890"
                        />
                        {bankErrors.accountNumber && (
                          <p className="mt-1 text-sm text-red-600">{bankErrors.accountNumber.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Branch Code
                        </label>
                        <input
                          {...registerBank('branchCode', { 
                            required: 'Branch code is required',
                            pattern: {
                              value: /^[0-9]{6}$/,
                              message: 'Please enter a valid 6-digit branch code'
                            }
                          })}
                          type="text"
                          defaultValue={userProfile?.bankDetails?.branchCode}
                          className="input mt-1"
                          placeholder="051001"
                        />
                        {bankErrors.branchCode && (
                          <p className="mt-1 text-sm text-red-600">{bankErrors.branchCode.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={updateBankDetailsMutation.isLoading}
                        className="btn btn-primary"
                      >
                        {updateBankDetailsMutation.isLoading ? 'Saving...' : 'Save Bank Details'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Notification Preferences</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>
                    <p className="text-sm text-gray-500">Receive important updates via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userProfile?.preferences.emailNotifications}
                      onChange={(e) => handlePreferenceChange('emailNotifications', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">SMS Notifications</h4>
                    <p className="text-sm text-gray-500">Receive urgent alerts via SMS</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userProfile?.preferences.smsNotifications}
                      onChange={(e) => handlePreferenceChange('smsNotifications', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Marketing Emails</h4>
                    <p className="text-sm text-gray-500">Receive promotional content and tips</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userProfile?.preferences.marketingEmails}
                      onChange={(e) => handlePreferenceChange('marketingEmails', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Lead Alerts</h4>
                    <p className="text-sm text-gray-500">Get notified about new leads and updates</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userProfile?.preferences.leadAlerts}
                      onChange={(e) => handlePreferenceChange('leadAlerts', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Weekly Reports</h4>
                    <p className="text-sm text-gray-500">Receive weekly performance summaries</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userProfile?.preferences.weeklyReports}
                      onChange={(e) => handlePreferenceChange('weeklyReports', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}
          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-8">
              {/* Change Password */}
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Change Password</h3>
                <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Current Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        {...registerPassword('currentPassword', { required: 'Current password is required' })}
                        type={showCurrentPassword ? 'text' : 'password'}
                        className="input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showCurrentPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {passwordErrors.currentPassword && (
                      <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      New Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        {...registerPassword('newPassword', { 
                          required: 'New password is required',
                          minLength: {
                            value: 8,
                            message: 'Password must be at least 8 characters'
                          }
                        })}
                        type={showNewPassword ? 'text' : 'password'}
                        className="input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showNewPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Confirm New Password
                    </label>
                    <div className="relative mt-1">
                      <input
                        {...registerPassword('confirmPassword', { required: 'Please confirm your password' })}
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showConfirmPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmPassword.message}</p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={changePasswordMutation.isLoading}
                      className="btn btn-primary"
                    >
                      {changePasswordMutation.isLoading ? 'Changing...' : 'Change Password'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Two-Factor Authentication */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Two-Factor Authentication</h3>
                    <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    {userProfile?.security.twoFactorEnabled ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Enabled
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
                        Disabled
                      </span>
                    )}
                    <button
                      onClick={handleToggleTwoFactor}
                      disabled={toggleTwoFactorMutation.isLoading}
                      className={`btn ${userProfile?.security.twoFactorEnabled ? 'btn-secondary' : 'btn-primary'}`}
                    >
                      {toggleTwoFactorMutation.isLoading 
                        ? 'Processing...' 
                        : userProfile?.security.twoFactorEnabled 
                          ? 'Disable' 
                          : 'Enable'
                      }
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  Two-factor authentication adds an extra layer of security by requiring a code from your phone in addition to your password.
                </p>
              </div>

              {/* Login Sessions */}
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Active Sessions</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-900">You have {userProfile?.security.loginSessions} active sessions</p>
                    <p className="text-sm text-gray-500">Last password change: {userProfile?.security.lastPasswordChange}</p>
                  </div>
                  <button className="btn btn-secondary">
                    Sign Out All Devices
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="space-y-8">
              {/* Data Privacy */}
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Data Privacy</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">POPIA Compliance</h4>
                    <p className="text-sm text-blue-700">
                      We are committed to protecting your personal information in accordance with the Protection of Personal Information Act (POPIA).
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Data Processing Consent</span>
                      <span className="text-sm text-green-600">✓ Granted</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Marketing Communications</span>
                      <span className="text-sm text-gray-600">Configurable in Notifications</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Data Retention Period</span>
                      <span className="text-sm text-gray-600">7 years (as per POPIA)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Export */}
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Data Export</h3>
                <p className="text-sm text-gray-600 mb-4">
                  You have the right to request a copy of all personal data we hold about you.
                </p>
                <button className="btn btn-secondary">
                  Request Data Export
                </button>
              </div>

              {/* Account Deletion */}
              <div className="card border-red-200">
                <h3 className="text-lg font-medium text-red-900 mb-6">Delete Account</h3>
                <div className="p-4 bg-red-50 border border-red-200 rounded-md mb-4">
                  <div className="flex">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h4 className="text-sm font-medium text-red-800">Warning</h4>
                      <p className="text-sm text-red-700 mt-1">
                        This action cannot be undone. All your data will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="btn bg-red-600 hover:bg-red-700 text-white">
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}