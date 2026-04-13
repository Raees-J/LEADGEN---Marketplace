import { useState, useEffect } from 'react';
import Link from 'next/link';
import { XMarkIcon, CogIcon } from '@heroicons/react/24/outline';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true, // Always required
    analytics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('digilead-cookie-consent');
    const popiaConsent = localStorage.getItem('digilead-popia-consent');
    
    if (!consent || !popiaConsent) {
      // Show banner after a short delay
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
    };
    
    saveConsent(allAccepted);
    setShowBanner(false);
  };

  const handleDeclineAll = () => {
    const onlyNecessary = {
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false,
    };
    
    saveConsent(onlyNecessary);
    setShowBanner(false);
  };

  const handleSavePreferences = () => {
    saveConsent(preferences);
    setShowBanner(false);
    setShowPreferences(false);
  };

  const saveConsent = (prefs: CookiePreferences) => {
    localStorage.setItem('digilead-cookie-consent', JSON.stringify(prefs));
    localStorage.setItem('digilead-popia-consent', 'true');
    localStorage.setItem('digilead-consent-date', new Date().toISOString());
    
    // Initialize analytics if accepted
    if (prefs.analytics) {
      // Initialize Google Analytics or other analytics
      console.log('Analytics initialized');
    }
    
    // Initialize marketing cookies if accepted
    if (prefs.marketing) {
      // Initialize marketing pixels, Facebook Pixel, etc.
      console.log('Marketing cookies initialized');
    }
    
    // Initialize functional cookies if accepted
    if (prefs.functional) {
      // Initialize chat widgets, preference storage, etc.
      console.log('Functional cookies initialized');
    }
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Cookie Consent Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-primary-600 shadow-2xl">
        <div className="max-w-7xl mx-auto p-4">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Cookie & Privacy Notice (POPIA Compliance)
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    We use cookies and collect personal information to improve your experience, analyze site usage, and assist with marketing efforts. 
                    By using DigiLead, you consent to our data processing practices in accordance with South Africa's Protection of Personal Information Act (POPIA).
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Link href="/privacy-policy" className="text-primary-600 hover:text-primary-700 underline">
                      Privacy Policy
                    </Link>
                    <span className="text-gray-400">•</span>
                    <Link href="/cookie-policy" className="text-primary-600 hover:text-primary-700 underline">
                      Cookie Policy
                    </Link>
                    <span className="text-gray-400">•</span>
                    <Link href="/terms-of-service" className="text-primary-600 hover:text-primary-700 underline">
                      Terms of Service
                    </Link>
                    <span className="text-gray-400">•</span>
                    <Link href="/popia-notice" className="text-primary-600 hover:text-primary-700 underline">
                      POPIA Notice
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 min-w-fit">
              <button
                onClick={() => setShowPreferences(true)}
                className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                <CogIcon className="h-4 w-4 mr-2" />
                Manage Preferences
              </button>
              <button
                onClick={handleDeclineAll}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Decline All
              </button>
              <button
                onClick={handleAcceptAll}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md transition-colors"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cookie Preferences Modal */}
      {showPreferences && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowPreferences(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Cookie Preferences</h3>
                  <button
                    onClick={() => setShowPreferences(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <p className="text-sm text-gray-600">
                    Choose which cookies you want to accept. You can change these settings at any time.
                  </p>
                  
                  {/* Necessary Cookies */}
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Necessary Cookies</h4>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={true}
                          disabled={true}
                          className="h-4 w-4 text-primary-600 border-gray-300 rounded opacity-50"
                        />
                        <span className="ml-2 text-sm text-gray-500">Always Active</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Essential for the website to function properly. These cookies enable basic features like page navigation, 
                      access to secure areas, and authentication. The website cannot function properly without these cookies.
                    </p>
                  </div>

                  {/* Analytics Cookies */}
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Analytics Cookies</h4>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={preferences.analytics}
                          onChange={(e) => setPreferences(prev => ({ ...prev, analytics: e.target.checked }))}
                          className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Enable</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-600">
                      Help us understand how visitors interact with our website by collecting and reporting information anonymously. 
                      This includes Google Analytics and similar services.
                    </p>
                  </div>

                  {/* Marketing Cookies */}
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Marketing Cookies</h4>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={preferences.marketing}
                          onChange={(e) => setPreferences(prev => ({ ...prev, marketing: e.target.checked }))}
                          className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Enable</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-600">
                      Used to track visitors across websites to display relevant advertisements and measure campaign effectiveness. 
                      This includes Facebook Pixel, Google Ads, and retargeting pixels.
                    </p>
                  </div>

                  {/* Functional Cookies */}
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Functional Cookies</h4>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={preferences.functional}
                          onChange={(e) => setPreferences(prev => ({ ...prev, functional: e.target.checked }))}
                          className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Enable</span>
                      </label>
                    </div>
                    <p className="text-sm text-gray-600">
                      Enable enhanced functionality and personalization, such as live chat, social media features, 
                      and remembering your preferences and settings.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={handleSavePreferences}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Save Preferences
                </button>
                <button
                  onClick={() => setShowPreferences(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}