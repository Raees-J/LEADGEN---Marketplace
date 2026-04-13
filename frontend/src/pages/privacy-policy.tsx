export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {new Date().toLocaleDateString('en-ZA')}
        </p>

        <div className="prose max-w-none">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Introduction</h2>
          <p className="mb-6 text-gray-700">
            DigiLead (Pty) Ltd ("we", "us", "our") operates the DigiLead platform, a lead generation marketplace 
            that connects agents with potential buyers. This Privacy Policy explains how we collect, use, disclose, 
            and safeguard your information when you use our services.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Information We Collect</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Personal Information</h3>
          <p className="mb-4 text-gray-700">We collect personal information that you provide directly to us:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Account Information:</strong> Name, email address, phone number, password</li>
            <li><strong>Profile Information:</strong> Company details, role, preferences</li>
            <li><strong>Lead Information:</strong> Customer details, financial information, contact data</li>
            <li><strong>Payment Information:</strong> Billing address, payment method details</li>
            <li><strong>Communication Data:</strong> Messages, support tickets, feedback</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Automatically Collected Information</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Usage Data:</strong> Pages visited, time spent, clicks, interactions</li>
            <li><strong>Device Information:</strong> IP address, browser type, operating system</li>
            <li><strong>Location Data:</strong> General geographic location based on IP address</li>
            <li><strong>Cookies and Tracking:</strong> See our Cookie Policy for details</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Your Information</h2>
          <p className="mb-4 text-gray-700">We use your information for the following purposes:</p>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Service Provision</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Create and manage your account</li>
            <li>Process lead submissions and purchases</li>
            <li>Facilitate payments and transactions</li>
            <li>Provide customer support</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Communication</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Send transactional emails and notifications</li>
            <li>Provide updates about our services</li>
            <li>Respond to inquiries and support requests</li>
            <li>Send marketing communications (with consent)</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Business Operations</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>Analyze usage patterns and improve our services</li>
            <li>Prevent fraud and ensure security</li>
            <li>Comply with legal obligations</li>
            <li>Conduct research and development</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Information Sharing and Disclosure</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Lead Buyers</h3>
          <p className="mb-4 text-gray-700">
            When you submit a lead as an agent, the lead information may be shared with potential buyers 
            (financial service providers) who purchase the lead. This is the core function of our marketplace.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Service Providers</h3>
          <p className="mb-4 text-gray-700">We share information with third-party service providers who help us operate our business:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li><strong>Payment Processors:</strong> PayFast, Stripe for payment processing</li>
            <li><strong>Communication Services:</strong> SMS Factory for SMS notifications</li>
            <li><strong>Cloud Services:</strong> Hosting and data storage providers</li>
            <li><strong>Analytics:</strong> Google Analytics for website analytics</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Legal Requirements</h3>
          <p className="mb-6 text-gray-700">
            We may disclose your information if required by law, court order, or government request, 
            or to protect our rights, property, or safety.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Security</h2>
          <p className="mb-4 text-gray-700">We implement comprehensive security measures to protect your information:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Encryption:</strong> Data encrypted in transit and at rest</li>
            <li><strong>Access Controls:</strong> Limited access on a need-to-know basis</li>
            <li><strong>Regular Audits:</strong> Security assessments and vulnerability testing</li>
            <li><strong>Secure Infrastructure:</strong> Industry-standard hosting and security practices</li>
            <li><strong>Employee Training:</strong> Regular security awareness training</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Retention</h2>
          <p className="mb-4 text-gray-700">We retain your information for different periods depending on the type:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Account Data:</strong> Until account deletion plus 30 days</li>
            <li><strong>Lead Data:</strong> 7 years for compliance and dispute resolution</li>
            <li><strong>Transaction Data:</strong> 7 years for financial record keeping</li>
            <li><strong>Marketing Data:</strong> Until consent is withdrawn</li>
            <li><strong>Analytics Data:</strong> 26 months (Google Analytics default)</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Rights and Choices</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Access and Control</h3>
          <p className="mb-4 text-gray-700">You have the right to:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Access your personal information</li>
            <li>Update or correct your information</li>
            <li>Delete your account and associated data</li>
            <li>Export your data in a portable format</li>
            <li>Restrict or object to certain processing</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Marketing Communications</h3>
          <p className="mb-4 text-gray-700">You can:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Unsubscribe from marketing emails using the link in each email</li>
            <li>Update your communication preferences in your account settings</li>
            <li>Opt out of SMS marketing by replying "STOP"</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">Cookies</h3>
          <p className="mb-6 text-gray-700">
            You can manage cookie preferences through our cookie consent banner or your browser settings. 
            See our Cookie Policy for detailed information.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">International Transfers</h2>
          <p className="mb-6 text-gray-700">
            Your information may be transferred to and processed in countries outside South Africa. 
            We ensure appropriate safeguards are in place, including standard contractual clauses 
            and adequacy decisions where applicable.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Children's Privacy</h2>
          <p className="mb-6 text-gray-700">
            Our services are not intended for individuals under 18 years of age. We do not knowingly 
            collect personal information from children under 18. If we become aware of such collection, 
            we will delete the information immediately.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Changes to This Policy</h2>
          <p className="mb-6 text-gray-700">
            We may update this Privacy Policy from time to time. We will notify you of material changes 
            by posting the new policy on our website and, where appropriate, sending you a notification. 
            Your continued use of our services after changes become effective constitutes acceptance of the new policy.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
          <div className="bg-gray-50 p-6 rounded-lg mb-6">
            <p className="text-gray-700 mb-4">
              If you have any questions about this Privacy Policy or our privacy practices, please contact us:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">General Inquiries:</h4>
                <p className="text-gray-700 mb-1">Email: privacy@digilead.co.za</p>
                <p className="text-gray-700 mb-1">Phone: +27 11 123 4567</p>
                <p className="text-gray-700">
                  Address: 123 Business Park, Sandton, Johannesburg, 2196, South Africa
                </p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Data Protection Officer:</h4>
                <p className="text-gray-700 mb-1">Email: dpo@digilead.co.za</p>
                <p className="text-gray-700 mb-3">Phone: +27 11 123 4568</p>
                
                <h4 className="font-medium text-gray-900 mb-2">Information Regulator:</h4>
                <p className="text-gray-700 mb-1">Email: inforeg@justice.gov.za</p>
                <p className="text-gray-700">Website: www.justice.gov.za/inforeg</p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Your Privacy Matters</h3>
            <p className="text-blue-800">
              We are committed to protecting your privacy and handling your personal information responsibly. 
              This policy is designed to be transparent about our practices and help you make informed decisions 
              about your personal information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}