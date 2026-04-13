export default function CookiePolicy() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Cookie Policy</h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {new Date().toLocaleDateString('en-ZA')}
        </p>

        <div className="prose max-w-none">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">What Are Cookies?</h2>
          <p className="mb-6 text-gray-700">
            Cookies are small text files that are stored on your device when you visit our website. They help us provide 
            you with a better experience by remembering your preferences, analyzing how you use our site, and enabling 
            certain functionality.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Types of Cookies We Use</h2>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">1. Necessary Cookies</h3>
          <p className="mb-4 text-gray-700">
            These cookies are essential for the website to function properly and cannot be disabled.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Cookie Name</th>
                  <th className="text-left py-2 font-medium">Purpose</th>
                  <th className="text-left py-2 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="py-2">digilead-session</td>
                  <td className="py-2">Maintains user session and authentication</td>
                  <td className="py-2">Session</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">digilead-csrf</td>
                  <td className="py-2">Security token to prevent cross-site attacks</td>
                  <td className="py-2">Session</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">digilead-consent</td>
                  <td className="py-2">Stores your cookie consent preferences</td>
                  <td className="py-2">1 year</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">2. Analytics Cookies</h3>
          <p className="mb-4 text-gray-700">
            These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Cookie Name</th>
                  <th className="text-left py-2 font-medium">Purpose</th>
                  <th className="text-left py-2 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="py-2">_ga</td>
                  <td className="py-2">Google Analytics - distinguishes users</td>
                  <td className="py-2">2 years</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">_ga_*</td>
                  <td className="py-2">Google Analytics - session information</td>
                  <td className="py-2">2 years</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">_gid</td>
                  <td className="py-2">Google Analytics - distinguishes users</td>
                  <td className="py-2">24 hours</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">3. Marketing Cookies</h3>
          <p className="mb-4 text-gray-700">
            These cookies are used to track visitors across websites to display relevant advertisements and measure campaign effectiveness.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Cookie Name</th>
                  <th className="text-left py-2 font-medium">Purpose</th>
                  <th className="text-left py-2 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="py-2">_fbp</td>
                  <td className="py-2">Facebook Pixel - tracks conversions</td>
                  <td className="py-2">3 months</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">_gcl_au</td>
                  <td className="py-2">Google Ads - conversion tracking</td>
                  <td className="py-2">3 months</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">digilead-utm</td>
                  <td className="py-2">Tracks marketing campaign sources</td>
                  <td className="py-2">30 days</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">4. Functional Cookies</h3>
          <p className="mb-4 text-gray-700">
            These cookies enable enhanced functionality and personalization, such as remembering your preferences.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Cookie Name</th>
                  <th className="text-left py-2 font-medium">Purpose</th>
                  <th className="text-left py-2 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="py-2">digilead-theme</td>
                  <td className="py-2">Remembers your theme preference</td>
                  <td className="py-2">1 year</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">digilead-lang</td>
                  <td className="py-2">Remembers your language preference</td>
                  <td className="py-2">1 year</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">digilead-filters</td>
                  <td className="py-2">Saves your search and filter preferences</td>
                  <td className="py-2">30 days</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Third-Party Cookies</h2>
          <p className="mb-4 text-gray-700">
            We also use third-party services that may set their own cookies:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 mb-6">
            <li><strong>Google Analytics:</strong> Web analytics service to understand user behavior</li>
            <li><strong>Facebook Pixel:</strong> Tracks conversions and enables targeted advertising</li>
            <li><strong>Google Ads:</strong> Conversion tracking and remarketing</li>
            <li><strong>PayFast:</strong> Payment processing (necessary for transactions)</li>
            <li><strong>Intercom/Zendesk:</strong> Customer support chat functionality</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Managing Your Cookie Preferences</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Cookie Consent Banner</h3>
          <p className="mb-4 text-gray-700">
            When you first visit our website, you'll see a cookie consent banner where you can:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>Accept all cookies</li>
            <li>Decline non-essential cookies</li>
            <li>Manage your preferences for different cookie categories</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Browser Settings</h3>
          <p className="mb-4 text-gray-700">
            You can also manage cookies through your browser settings:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Chrome:</strong> Settings → Privacy and security → Cookies and other site data</li>
            <li><strong>Firefox:</strong> Settings → Privacy & Security → Cookies and Site Data</li>
            <li><strong>Safari:</strong> Preferences → Privacy → Manage Website Data</li>
            <li><strong>Edge:</strong> Settings → Cookies and site permissions → Cookies and site data</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Opt-Out Links</h3>
          <p className="mb-4 text-gray-700">
            You can opt out of specific third-party cookies:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><a href="https://tools.google.com/dlpage/gaoptout" className="text-primary-600 hover:text-primary-700 underline" target="_blank" rel="noopener noreferrer">Google Analytics Opt-out</a></li>
            <li><a href="https://www.facebook.com/settings?tab=ads" className="text-primary-600 hover:text-primary-700 underline" target="_blank" rel="noopener noreferrer">Facebook Ad Preferences</a></li>
            <li><a href="https://adssettings.google.com/" className="text-primary-600 hover:text-primary-700 underline" target="_blank" rel="noopener noreferrer">Google Ads Settings</a></li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Impact of Disabling Cookies</h2>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h4 className="font-medium text-yellow-800 mb-2">Please Note:</h4>
            <p className="text-yellow-700 mb-2">
              Disabling certain cookies may impact your experience on our website:
            </p>
            <ul className="list-disc list-inside text-yellow-700 space-y-1">
              <li>You may need to re-enter information more frequently</li>
              <li>Some features may not work properly</li>
              <li>You may see less relevant advertisements</li>
              <li>We won't be able to remember your preferences</li>
            </ul>
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Updates to This Policy</h2>
          <p className="mb-6 text-gray-700">
            We may update this Cookie Policy from time to time to reflect changes in our practices or legal requirements. 
            We will notify you of significant changes through our website or the cookie consent banner.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
          <div className="bg-gray-50 p-6 rounded-lg">
            <p className="text-gray-700 mb-2">
              If you have any questions about our use of cookies, please contact us:
            </p>
            <p className="text-gray-700 mb-2">Email: privacy@digilead.co.za</p>
            <p className="text-gray-700 mb-2">Phone: +27 11 123 4567</p>
            <p className="text-gray-700">
              Address: 123 Business Park, Sandton, Johannesburg, 2196, South Africa
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}