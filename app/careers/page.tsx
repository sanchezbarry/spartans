import type { Metadata } from 'next';
import Link from 'next/link';
import PageTitle from '@/components/kit/PageTitle';
import { getAdvisors } from '@/lib/kit/data';
import { careerTestimonials } from '@/lib/testimonials';
import CareersEngine from './_components/CareersEngine';
import ExploreLink from './_components/ExploreLink';
import SpartyImage from './_components/SpartyImage';
import './careers.css';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Financial Advisor Career in Singapore',
  description:
    'Start or grow your financial advisory career with SPARTANS Advisors — an AIA-affiliated agency in Tampines, Singapore. We sponsor your MAS exams, mentor your growth, and build careers built on purpose.',
  openGraph: {
    title: 'Financial Advisor Career in Singapore | SPARTANS Advisors',
    description:
      'Join SPARTANS Advisors. Exam sponsorship, mentorship, uncapped commission, and a culture where purpose comes before the sale. Open roles in Tampines, Singapore.',
  },
  keywords: [
    'become financial advisor Singapore',
    'join insurance agency Singapore',
    'AIA career Singapore',
    'financial advisor job Singapore',
    'insurance agent recruitment Singapore',
    'MAS licensing Singapore',
  ],
};

/** The six reasons from the previous careers page ("Why join us?"), verbatim. */
const reasons = [
  ['Leadership culture', 'Every SPARTAN is a leader in their own right. You are encouraged to always think in a position of leadership regardless of rank and position.'],
  ['Dedicated mentorship', 'Training includes classroom and field experiences with a strong focus on relationship-building and client service development — you are never left alone.'],
  ['Structured learning', 'Our exhaustive training program covers everything from the first approach to servicing your clients, and nothing will be left to chance.'],
  ['Purpose over commission', 'Yes, we earn commissions. But every advisor on our team joined because they care about making a real difference in clients’ lives.'],
  ['Growth is built in', 'We sponsor your exams, fund your training, and give you a clear roadmap — from associate to senior to partner.'],
  ['Recognised excellence', 'Top performers get featured in team spotlights, access to exclusive events, and are fast-tracked to AIA’s elite advisor tiers.'],
] as const;

/** id of the first section below the kit band; "Explore careers" scrolls here. */
const FIRST_SECTION = 'life';

/**
 * Careers: the kit's careers() band (app.js:193), then the previous careers
 * page's content (reasons, culture, career testimonials, call to action)
 * restyled in the kit's language (careers.css, classes prefixed cr-).
 */
export default async function CareersPage() {
  // The live advisor count replaces the old page's stale "6 advisors". It is
  // decorative, so a Sanity error drops it instead of failing the page.
  const advisors = await getAdvisors().catch((error: unknown) => {
    console.error('careers: advisor count unavailable', error);
    return [];
  });
  const facts = ['AIA Tampines', 'Est. 2019', ...(advisors.length ? [`${advisors.length} advisors`] : [])];

  return (
    <>
      <section className="band careers">
        <figure className="portrait sparty"><div className="character"><SpartyImage /><canvas aria-hidden="true"></canvas></div></figure>
        <div className="copy">
          <PageTitle
            s="Careers at SPARTANS"
            t={<>Learn the craft.<br /><em>Join the team.</em></>}
            p="Start by sitting down with a leader. Ask what the first year looks like, how training works and how you’ll be supported."
          />
          <div className="steps"><strong>What to expect</strong><p>A first conversation, an introduction to our ARCHE learning programme and a chance to practise a client conversation with feedback.</p></div>
          <div className="actions"><Link className="primary" href="/careers/apply">Contact our team</Link><ExploreLink target={FIRST_SECTION}>Explore careers</ExploreLink></div>
        </div>
      </section>

      <section className="panel cr-life" id={FIRST_SECTION} tabIndex={-1} aria-labelledby="cr-life-title">
        <div className="cr-head">
          <div>
            <div className="kicker">Life at SPARTANS</div>
            <h2 id="cr-life-title">Why join <em>us?</em></h2>
          </div>
          <div>
            <p>Become a SPARTAN. Build a career that makes a real difference in people’s lives, with a team that has your back every step of the way.</p>
            <p className="meta cr-facts">
              {facts.map((fact) => <span key={fact}>{fact}</span>)}
            </p>
          </div>
        </div>
        <div className="thirds cr-reasons">
          {reasons.map(([title, text], i) => (
            <div key={title}>
              <span className="cr-ord" aria-hidden="true">{`0${i + 1}`}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The kicker is this section's heading (h2), so it sits in the outline between
          "Why join us?" and "In their words."; .kicker styles it exactly as the div was. */}
      <section className="panel cr-family" aria-labelledby="cr-family-title">
        <h2 className="kicker" id="cr-family-title">Our culture</h2>
        <blockquote className="cr-motto"><p>“We are not just colleagues,<br /><em>We are Family.</em>”</p></blockquote>
        <p className="lead">Together, we leave nobody behind. Together, we succeed. Together, we set new milestones.</p>
      </section>

      {careerTestimonials.length ? (
        <section className="panel cr-voices" aria-labelledby="cr-voices-title">
          <div className="kicker">From former advisors and trainees</div>
          <h2 id="cr-voices-title">In their <em>words.</em></h2>
          <div className="cr-voiceList">
            {careerTestimonials.map((t) => (
              <figure className="cr-voice" key={t.name}>
                <figcaption><h3>{t.name}</h3></figcaption>
                <blockquote><p>{t.text}</p></blockquote>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="invitation cr-join">
        <div className="kicker">Ready to join?</div>
        <h2>Have a chat <em>with us.</em></h2>
        <p>No formal application required. Drop us a message and one of our leaders will reach out to schedule a casual conversation about your goals.</p>
        <Link className="primary" href="/careers/apply">Get in touch</Link>
      </section>

      <CareersEngine />
    </>
  );
}
