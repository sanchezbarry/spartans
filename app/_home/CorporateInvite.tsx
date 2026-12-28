import Link from 'next/link';

/** The kit's corporate invitation panel (app.js:60). */
export default function CorporateInvite() {
  return (
    <section className="corporateInvite panel">
      <div className="kicker">For companies and HR teams</div>
      <div className="between">
        <h2>Bring your<br /><em>team together.</em></h2>
        <div>
          <p>From a lunchtime financial talk to a family day, we’ll help you shape an event your colleagues will look forward to.</p>
          <div className="actions">
            <Link className="primary" href="/events">Explore events</Link>
            <Link className="under" href="/events/enquiry">Plan an event</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
