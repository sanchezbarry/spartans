import PageTitle from '@/components/kit/PageTitle';
import type { CoffeeTopic } from '@/lib/kit/enquiry';
import ContactForm from './ContactForm';

/** The SPARTANS Instagram (kit app.js:3 `insta`). */
const INSTAGRAM = 'https://www.instagram.com/spartansadvisors/';

interface ContactSectionProps {
  /** Kit contact(page): /coffee and /coffee/<slug>, /careers/apply, /community. */
  page: 'coffee' | 'apply' | 'community';
  /** /coffee/<advisor slug>. */
  advisor?: { slug: string; name: string };
  /** /coffee/<goal>. */
  topic?: CoffeeTopic;
}

/**
 * Kit contact(page, slug) (app.js:199-202): <section class="band contact"> with the copy column
 * (address and email as in the kit, owner decision 11) and either the coffee/careers form or,
 * for the community page, the .social block. Server component; only the form is client code.
 */
export default function ContactSection({ page, advisor, topic }: ContactSectionProps) {
  const apply = page === 'apply';
  const community = page === 'community';
  return (
    <section className="band contact">
      <div className="copy">
        <PageTitle
          s={apply ? 'Careers' : community ? 'Stay connected' : `Meet ${advisor?.name || 'our team'}`}
          t={
            apply ? (
              <>Start a <em>conversation.</em></>
            ) : community ? (
              <>Join our <em>community.</em></>
            ) : (
              <>Coffee’s <em>on us.</em></>
            )
          }
          p={
            apply
              ? 'Tell us a little about yourself and what you would like to learn about the role.'
              : community
                ? 'Ask your advisor for the SPARTANS Telegram invitation. You can also follow our latest events and stories on Instagram.'
                : 'Share a question and a time that works. Your advisor will confirm the appointment with you directly.'
          }
        />
        <p>AIA Tampines<br />3 Tampines Grande, Singapore 528799</p>
        <a className="under" href="mailto:info@spartansadvisors.com" target="_blank" rel="noopener">info@spartansadvisors.com</a>
      </div>
      {community ? (
        <div className="social">
          <div className="mark"></div>
          <h3>SPARTANS Advisors</h3>
          <div className="actions">
            <a className="primary" href="mailto:info@spartansadvisors.com?subject=SPARTANS%20Telegram%20invitation">Ask for a Telegram invite</a>
            <a className="under" href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>
          </div>
        </div>
      ) : (
        <ContactForm
          kind={apply ? 'apply' : 'coffee'}
          request={apply ? 'a career conversation' : `coffee with ${advisor?.name || 'a SPARTANS advisor'}`}
          notesLabel={apply ? 'What interests you about the role?' : 'What would you like to discuss?'}
          advisor={advisor?.slug}
          topic={topic}
        />
      )}
    </section>
  );
}
