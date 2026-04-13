export default function PopiaNotice() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">POPIA Notice</h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {new Date().toLocaleDateString('en-ZA')}
        </p>

        <div className="prose max-w-none">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Protection of Personal Information Act (POPIA) Compliance Notice
          </h2>
          
          <p className="mb-6 text-gray-700">
            DigiLead (Pty) Ltd ("we", "us", "our") is committed to protecting your personal information in accordance with 
            South Africa's Protection of Personal Information Act, 2013 (Act No. 4 of 2013) ("POPIA").
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h3>
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-2">Personal Information:</h4>
            <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
              <li>Full name and contact details (phone, email, address)</li>
              <li>Identity number and date of birth</li>
              <li>Employment information and income details</li>
              <li>Financial information (bank details, debt amounts, credit score)</li>
              <li>Vehicle preferences and budget information</li>
              <li>Dealership and business information</li>
            </ul>

            <h4 className="font-medium text-gray-900 mb-2">Technical Information:</h4>
            <ul className="list-disc list-inside text-gray-700 space-y-1">
              <li>IP address and device information</li>
              <li>Browser type and version</li>
              <li>Usage data and website interactions</li>
              <li>Cookies and tracking technologies</li>
            </ul>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">2. Purpose of Processing</h3>
          <p className="mb-4 text-gray-700">We process your personal information for the following purposes:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Lead Generation Services:</strong> To facilitate the submission and sale of customer leads</li>
            <li><strong>Account Management:</strong> To create and manage user accounts and profiles</li>
            <li><strong>Payment Processing:</strong> To process payments and manage wallet transactions</li>
            <li><strong>Communication:</strong> To send notifications, updates, and marketing communications</li>
            <li><strong>Compliance:</strong> To comply with legal obligations and prevent fraud</li>
            <li><strong>Service Improvement:</strong> To analyze usage and improve our platform</li>
            <li><strong>Marketing:</strong> To provide targeted advertising and promotional content</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">3. Legal Basis for Processing</h3>
          <p className="mb-4 text-gray-700">We process your personal information based on:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Consent:</strong> Where you have given explicit consent</li>
            <li><strong>Contract:</strong> To fulfill our contractual obligations to you</li>
            <li><strong>Legitimate Interest:</strong> For business operations and service improvement</li>
            <li><strong>Legal Obligation:</strong> To comply with applicable laws and regulations</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">4. Information Sharing</h3>
          <p className="mb-4 text-gray-700">We may share your information with:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Lead Buyers:</strong> Financial service providers who purchase leads</li>
            <li><strong>Service Providers:</strong> Payment processors, SMS services, and technical support</li>
            <li><strong>Legal Authorities:</strong> When required by law or to protect our rights</li>
            <li><strong>Business Partners:</strong> With your consent for specific services</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">5. Data Security</h3>
          <p className="mb-6 text-gray-700">
            We implement appropriate technical and organizational measures to protect your personal information against 
            unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure servers, 
            access controls, and regular security assessments.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">6. Data Retention</h3>
          <p className="mb-6 text-gray-700">
            We retain your personal information for as long as necessary to fulfill the purposes outlined in this notice, 
            comply with legal obligations, resolve disputes, and enforce our agreements. Lead information is typically 
            retained for 7 years for compliance purposes.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">7. Your Rights Under POPIA</h3>
          <p className="mb-4 text-gray-700">You have the right to:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Access:</strong> Request access to your personal information</li>
            <li><strong>Correction:</strong> Request correction of inaccurate information</li>
            <li><strong>Deletion:</strong> Request deletion of your personal information</li>
            <li><strong>Objection:</strong> Object to the processing of your information</li>
            <li><strong>Restriction:</strong> Request restriction of processing</li>
            <li><strong>Portability:</strong> Request transfer of your information</li>
            <li><strong>Withdraw Consent:</strong> Withdraw consent at any time</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">8. Cookies and Tracking</h3>
          <p className="mb-6 text-gray-700">
            We use cookies and similar technologies to enhance your experience, analyze usage, and provide targeted content. 
            You can manage your cookie preferences through our cookie consent banner or browser settings. 
            See our Cookie Policy for detailed information.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">9. International Transfers</h3>
          <p className="mb-6 text-gray-700">
            Your personal information may be transferred to and processed in countries outside South Africa. 
            We ensure appropriate safeguards are in place to protect your information in accordance with POPIA requirements.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">10. Children's Privacy</h3>
          <p className="mb-6 text-gray-700">
            Our services are not intended for individuals under 18 years of age. We do not knowingly collect 
            personal information from children under 18. If we become aware of such collection, we will delete 
            the information immediately.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">11. Contact Information</h3>
          <div className="bg-gray-50 p-6 rounded-lg mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Information Officer:</h4>
            <p className="text-gray-700 mb-2">DigiLead (Pty) Ltd</p>
            <p className="text-gray-700 mb-2">Email: privacy@digilead.co.za</p>
            <p className="text-gray-700 mb-2">Phone: +27 11 123 4567</p>
            <p className="text-gray-700 mb-4">
              Address: 123 Business Park, Sandton, Johannesburg, 2196, South Africa
            </p>
            
            <h4 className="font-medium text-gray-900 mb-2">Information Regulator:</h4>
            <p className="text-gray-700 mb-1">If you are not satisfied with our response, you may lodge a complaint with:</p>
            <p className="text-gray-700 mb-2">The Information Regulator (South Africa)</p>
            <p className="text-gray-700 mb-2">Email: inforeg@justice.gov.za</p>
            <p className="text-gray-700">Website: www.justice.gov.za/inforeg</p>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">12. Updates to This Notice</h3>
          <p className="mb-6 text-gray-700">
            We may update this POPIA notice from time to time to reflect changes in our practices or legal requirements. 
            We will notify you of significant changes through our website or direct communication.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">13. Consent</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <p className="text-blue-800 font-medium mb-2">By using our services, you acknowledge that:</p>
            <ul className="list-disc list-inside text-blue-700 space-y-1">
              <li>You have read and understood this POPIA notice</li>
              <li>You consent to the collection, use, and disclosure of your personal information as described</li>
              <li>You understand your rights and how to exercise them</li>
              <li>You can withdraw your consent at any time by contacting us</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}