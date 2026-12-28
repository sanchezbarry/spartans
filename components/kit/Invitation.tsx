import Link from 'next/link';

/** Kit book() (app.js:25). The space between the two links is the kit's. */
export default function Invitation() {
  return (
    <section className="invitation">
      <div className="kicker">Meet a SPARTANS advisor</div>
      <h2>What’s on <em>your mind?</em></h2>
      <Link className="primary" href="/coffee">Book a coffee</Link>{' '}<Link className="under" href="/team">Choose an advisor</Link>
    </section>
  );
}
