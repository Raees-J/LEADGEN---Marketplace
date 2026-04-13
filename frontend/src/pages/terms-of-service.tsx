export default function TermsOfService() {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms of Service</h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {new Date().toLocaleDateString('en-ZA')}
        </p>

        <div className="prose max-w-none">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
          <p className="mb-6 text-gray-700">
            By accessing and using the DigiLead platform ("Service"), you accept and agree to be bound by the terms 
            and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Description of Service</h2>
          <p className="mb-4 text-gray-700">
            DigiLead is a lead generation marketplace that connects:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li><strong>Agents:</strong> Individuals or businesses who submit customer leads</li>
            <li><strong>Buyers:</strong> Financial service providers who purchase leads</li>
            <li><strong>Customers:</strong> End consumers whose information is contained in leads</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Accounts and Registration</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">3.1 Account Creation</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>You must provide accurate and complete information during registration</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials</li>
            <li>You must be at least 18 years old to create an account</li>
            <li>One person or entity may only maintain one account</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">3.2 Account Verification</h3>
          <p className="mb-6 text-gray-700">
            We may require verification of your identity, business registration, or other credentials before 
            allowing full access to our services.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Agent Terms</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">4.1 Lead Submission</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>You warrant that all submitted lead information is accurate and complete</li>
            <li>You must have explicit consent from customers to share their information</li>
            <li>You may not submit duplicate, fraudulent, or misleading leads</li>
            <li>You must comply with all applicable data protection laws (POPIA, GDPR, etc.)</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">4.2 Lead Quality</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Leads must meet our quality standards and verification requirements</li>
            <li>We reserve the right to reject leads that don't meet our criteria</li>
            <li>Repeated submission of low-quality leads may result in account suspension</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">4.3 Compensation</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>You will be paid when your leads are successfully purchased by buyers</li>
            <li>Payment rates are determined by lead quality and completeness scores</li>
            <li>We reserve the right to adjust pricing based on market conditions</li>
            <li>Payments are subject to our verification and dispute resolution processes</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Buyer Terms</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">5.1 Lead Purchases</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>All purchases are final and non-refundable except in cases of proven fraud</li>
            <li>You must have sufficient wallet balance to complete purchases</li>
            <li>Lead information becomes available immediately after successful payment</li>
            <li>You may not share or resell purchased lead information</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">5.2 Use of Lead Information</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>You may only use lead information for legitimate business purposes</li>
            <li>You must comply with all applicable marketing and privacy laws</li>
            <li>You may not use leads for illegal or unethical purposes</li>
            <li>You must respect customer preferences and opt-out requests</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">5.3 Wallet and Payments</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>You must maintain a positive wallet balance to purchase leads</li>
            <li>Wallet top-ups are processed through secure payment gateways</li>
            <li>Refunds are only provided in exceptional circumstances</li>
            <li>We may suspend accounts with suspicious payment activity</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Prohibited Uses</h2>
          <p className="mb-4 text-gray-700">You may not use our service:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>For any unlawful purpose or to solicit others to perform unlawful acts</li>
            <li>To violate any international, federal, provincial, or state regulations, rules, laws, or local ordinances</li>
            <li>To infringe upon or violate our intellectual property rights or the intellectual property rights of others</li>
            <li>To harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate</li>
            <li>To submit false or misleading information</li>
            <li>To upload or transmit viruses or any other type of malicious code</li>
            <li>To spam, phish, pharm, pretext, spider, crawl, or scrape</li>
            <li>For any obscene or immoral purpose</li>
            <li>To interfere with or circumvent the security features of the service</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Intellectual Property Rights</h2>
          <p className="mb-4 text-gray-700">
            The service and its original content, features, and functionality are and will remain the exclusive 
            property of DigiLead (Pty) Ltd and its licensors. The service is protected by copyright, trademark, 
            and other laws.
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>You may not reproduce, distribute, modify, or create derivative works</li>
            <li>You may not reverse engineer or attempt to extract source code</li>
            <li>Our trademarks and trade dress may not be used without written permission</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Privacy and Data Protection</h2>
          <p className="mb-6 text-gray-700">
            Your privacy is important to us. Please review our Privacy Policy and POPIA Notice, which also 
            govern your use of the service, to understand our practices.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Dispute Resolution</h2>
          
          <h3 className="text-xl font-semibold text-gray-900 mb-3">9.1 Lead Disputes</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
            <li>Buyers may dispute leads within 48 hours of purchase</li>
            <li>Disputes must be based on data accuracy or consent issues</li>
            <li>We will investigate all disputes fairly and make final determinations</li>
            <li>Refunds may be issued for proven fraudulent or inaccurate leads</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mb-3">9.2 General Disputes</h3>
          <p className="mb-6 text-gray-700">
            Any disputes arising from these terms will be resolved through binding arbitration in 
            Johannesburg, South Africa, under South African law.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Termination</h2>
          <p className="mb-4 text-gray-700">
            We may terminate or suspend your account and bar access to the service immediately, without prior 
            notice or liability, under our sole discretion, for any reason whatsoever, including but not limited to:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
            <li>Breach of these Terms of Service</li>
            <li>Fraudulent or illegal activity</li>
            <li>Violation of our community standards</li>
            <li>Non-payment of fees</li>
            <li>Inactivity for extended periods</li>
          </ul>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Disclaimers</h2>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <p className="text-yellow-800 font-medium mb-2">Important Disclaimers:</p>
            <ul className="list-disc list-inside text-yellow-700 space-y-1">
              <li>The service is provided "as is" without warranties of any kind</li>
              <li>We do not guarantee the accuracy or quality of leads</li>
              <li>We are not responsible for the actions of agents or buyers</li>
              <li>Success in lead conversion is not guaranteed</li>
              <li>Service availability may be interrupted for maintenance or technical issues</li>
            </ul>
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Limitation of Liability</h2>
          <p className="mb-6 text-gray-700">
            In no event shall DigiLead (Pty) Ltd, nor its directors, employees, partners, agents, suppliers, 
            or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, 
            including without limitation, loss of profits, data, use, goodwill, or other intangible losses, 
            resulting from your use of the service.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Governing Law</h2>
          <p className="mb-6 text-gray-700">
            These Terms shall be interpreted and governed by the laws of South Africa, without regard to 
            conflict of law provisions. Any legal action or proceeding arising under these Terms will be 
            brought exclusively in the courts of Johannesburg, South Africa.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Changes to Terms</h2>
          <p className="mb-6 text-gray-700">
            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
            If a revision is material, we will provide at least 30 days notice prior to any new terms taking effect.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">15. Contact Information</h2>
          <div className="bg-gray-50 p-6 rounded-lg">
            <p className="text-gray-700 mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <p className="text-gray-700 mb-2">Email: legal@digilead.co.za</p>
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