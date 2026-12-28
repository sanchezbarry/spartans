import PageTitle from '@/components/kit/PageTitle';
import '../kit/prose.css';

export const metadata = {
  title: 'PDPA Policy | SPARTANS Advisors',
  description: 'Personal Data Protection Act policy governing how SPARTANS Advisors collects, uses, and protects your personal data.',
};

export default function PdpaPage() {
  return (
    <section className="panel jr-legal">
      <div className="jr-legalTitle">
        <PageTitle s="Legal" t={<>PDPA <em>Policy</em></>} p="Personal Data Protection Act — Last updated: 2020" />
      </div>

      <div className="jr-prose">
        <h2>Collection and Use of Personal Data</h2>
        <p>
          By submitting your personal information to SP-ARTANS-WIN (&ldquo;SA&rdquo;) and its affiliated entities, you authorise us to collect, use, and process your personal data for recruitment, administrative, and operational purposes in accordance with the Personal Data Protection Act 2012 of Singapore (PDPA).
        </p>

        <h2>Marketing and Communications Consent</h2>
        <p>
          We may request your consent to gather and utilise your personal information for consumer, marketing-related, or other similar research and analysis. Where consent is provided, we may contact you with promotional and informational content through the following channels:
        </p>
        <ul>
          <li>Postal correspondence</li>
          <li>Email and social media channels</li>
          <li>Phone communications, including voice calls and text messages</li>
        </ul>
        <p>
          You may withdraw your marketing consent at any time by contacting us at{' '}
          <a href="mailto:info@spartansadvisors.com">info@spartansadvisors.com</a>
          . Withdrawal of consent does not affect the lawfulness of processing that occurred prior to withdrawal.
        </p>

        <h2>Disclosure to Third Parties</h2>
        <p>
          Your personal information may be disclosed to authorised third-party organisations engaged by SPARTANS Advisors to process data on our behalf and in connection with the purposes described in this policy. Such third parties are contractually required to handle your data in compliance with the PDPA and with appropriate data protection safeguards in place.
        </p>

        <h2>Your Rights</h2>
        <p>Under the PDPA, you have the right to:</p>
        <ul>
          <li>Request access to personal data we hold about you</li>
          <li>Request correction of any inaccurate personal data</li>
          <li>Withdraw consent for the collection, use, or disclosure of your personal data</li>
        </ul>

        <h2>Contact Us</h2>
        <p>
          For any queries, access requests, or concerns relating to your personal data, please contact our Data Protection Officer at:
        </p>
        <address>
          <p>SPARTANS Advisors (SP-ARTANS-WIN)</p>
          <p>AIA Tampines, 3 Tampines Grande, #03-69</p>
          <p>Singapore 528799</p>
          <p className="jr-addressMail">
            <a href="mailto:info@spartansadvisors.com">info@spartansadvisors.com</a>
          </p>
        </address>
      </div>
    </section>
  );
}
