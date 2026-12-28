import Link from 'next/link';
import PageTitle from '@/components/kit/PageTitle';
import MembershipEngine from './MembershipEngine';

/**
 * Kit wallet() (app.js:194-195): the iSPARTANS band with the pass card, then
 * "How it works".
 *
 * iSPARTANS is a launched app (owner decision 10), so the kit's "Membership
 * preview / Q2 2027", wallet-pass and "no app to download" copy is rewritten
 * from facts on the previous version of this page: who can join, what members
 * get and how it works. There are no store buttons until the real App Store
 * and Google Play links exist (docs/redesign/NOTES.md).
 *
 * The membership engine owns .passStage (--turn, --pitch, .onBack) and
 * #passFlip (its text and aria-pressed), so both stay static markup here. The
 * flip labels ("Turn pass over" / "View front") are fixed in the engine.
 */
export function IspartansContent() {
  return (
    <>
      <section className="band wallet">
        <div className="copy">
          <PageTitle
            s={<>The members app &nbsp; / &nbsp; iOS and Android</>}
            t={<>Meet <em>iSPARTANS.</em></>}
            p="Your SPARTANS membership, in one app, with curated deals on health, dining, retail and services. Free to join for existing clients."
          />
          <div className="actions">
            <Link className="primary" href="/partners">Browse partners</Link>
            <Link className="under" href="/team">Ask your advisor</Link>
          </div>
        </div>
        <div className="passStage">
          <div className="pass">
            <div className="between"><span className="kicker">SPARTANS Advisors</span><span>SG</span></div>
            <span className="emboss"></span>
            <strong>iSPARTANS</strong>
            <div className="between"><span>Exclusive access</span><span>Active member</span></div>
          </div>
          <div className="reverse">
            <div className="kicker">Member perks</div>
            <h3>One app. Three kinds of perks.</h3>
            <p>Health &nbsp; · &nbsp; F&amp;B &nbsp; · &nbsp; Services</p>
            <strong>Show your membership before you pay.</strong>
          </div>
          <button className="under" id="passFlip" aria-pressed="false">Turn pass over</button>
        </div>
      </section>
      <section className="panel sequence">
        <h2>How it <em>works.</em></h2>
        <div className="thirds">
          <div>
            <h3>Download the app</h3>
            <p>Get iSPARTANS on iOS or Android and sign in with your SPARTANS client account.</p>
          </div>
          <div>
            <h3>Find a benefit</h3>
            <p>Browse member deals in the app. Check the offer and its conditions before you book or visit.</p>
          </div>
          <div>
            <h3>Show your membership</h3>
            <p>Show your iSPARTANS membership at a participating partner before payment to unlock member rates.</p>
          </div>
        </div>
      </section>
      <MembershipEngine />
    </>
  );
}
