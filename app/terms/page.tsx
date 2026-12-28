import PageTitle from '@/components/kit/PageTitle';
import '../kit/prose.css';

export const metadata = {
  title: 'Terms of Use | SPARTANS Advisors',
  description: 'Terms and conditions governing the use of the SPARTANS Advisors website.',
};

export default function TermsPage() {
  return (
    <section className="panel jr-legal">
      <div className="jr-legalTitle">
        <PageTitle s="Legal" t={<>Terms of <em>Use</em></>} p="Last updated: 2020" />
      </div>

      <div className="jr-prose">
        <p className="jr-callout">
          This is not the official website of AIA Singapore Private Limited. AIA disclaims warranties and makes no representations about the accuracy or reliability of material on this site.
        </p>

        <h2>Conditions of Use</h2>
        <p>
          By accessing and using this website, you agree to be bound by these Terms of Use. SPARTANS Advisors reserves the right to update or modify these terms at any time without prior notice. Your continued use of the website after any changes constitutes your acceptance of the revised terms. If you do not agree to these terms, please discontinue use of this website immediately.
        </p>

        <h2>Indemnity</h2>
        <p>
          You agree to indemnify, defend, and hold harmless SPARTANS Advisors and its officers, directors, employees, and agents from and against any claims, liabilities, damages, losses, costs, or expenses (including reasonable legal fees) arising out of or in any way connected with your access to or use of this website, or your breach of these Terms of Use.
        </p>

        <h2>Third Party Links</h2>
        <p>
          This website may contain links to third-party websites as a convenience to users. SPARTANS Advisors does not endorse, control, or accept responsibility for any third-party websites or their content, accuracy, or availability. Access to any linked website is at your own risk.
        </p>

        <h2>Limitation of Liability</h2>
        <p>
          Access to and use of this website is at your own risk. To the fullest extent permitted by law, SPARTANS Advisors excludes all liability for any indirect, incidental, or consequential loss or damage, including but not limited to loss of data, loss of profits, or damage to computer equipment arising from your use of this website or its content.
        </p>

        <h2>Jurisdictional Issues</h2>
        <p>
          Products and services described on this website may not be available in all jurisdictions. Nothing on this website constitutes an offer to sell or a solicitation of any offer to buy securities in any jurisdiction where such an offer or solicitation would be unlawful.
        </p>

        <h2>Ownership of Information</h2>
        <p>
          Any non-personal information or material you transmit to this website shall be considered non-confidential and non-proprietary. By transmitting such information, you grant SPARTANS Advisors an unrestricted, irrevocable licence to use, reproduce, display, modify, and distribute that material for any purpose.
        </p>

        <h2>Intellectual Property</h2>
        <p>
          All copyright and other intellectual property rights in the content of this website — including text, graphics, logos, images, and software — are proprietary to SPARTANS Advisors and its licensors. You may not reproduce, distribute, or create derivative works from any content on this site without prior written permission. All AIA trademarks and branding require separate written authorisation to use.
        </p>

        <h2>Website Performance</h2>
        <p>
          While SPARTANS Advisors uses reasonable efforts to maintain availability of this website, we do not guarantee continuous, uninterrupted, or error-free access. Information presented may be subject to delays or omissions. We reserve the right to suspend or discontinue any feature of the website at any time without notice.
        </p>

        <h2>Security</h2>
        <p>
          You are responsible for maintaining up-to-date virus protection software on any device used to access this website. SPARTANS Advisors does not warrant that this website is free from viruses or other harmful components.
        </p>

        <h2>Third Party Rights</h2>
        <p>
          These Terms of Use are entered into between you and SPARTANS Advisors. No third party shall have any right to enforce any of these terms under applicable contract law.
        </p>

        <h2>Governing Law</h2>
        <p>
          These Terms of Use are governed by and construed in accordance with the laws of Singapore. You submit to the exclusive jurisdiction of the courts of Singapore in respect of any dispute arising from or in connection with these terms.
        </p>

        <h2>Defined Terms</h2>
        <ul>
          <li><strong>SPARTANS Advisors</strong> — refers to SP-ARTANS-WIN and its subsidiaries and affiliated entities.</li>
          <li><strong>Device</strong> — any internet-enabled equipment compatible with accessing this website.</li>
          <li><strong>Loss</strong> — includes all liabilities, damages, claims, and associated costs and expenses.</li>
        </ul>
      </div>
    </section>
  );
}
