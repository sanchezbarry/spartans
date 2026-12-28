'use client';

import Link from 'next/link';
import { useState } from 'react';
import PartnerVendor from './PartnerVendor';
import { PARTNER_GROUPS, type PartnerView } from './types';

/**
 * The kit's empty group (app.js:198), e.g. Health while no Health partner is
 * listed. The kit wrote it for Health only; any empty group gets its name.
 */
function EmptyGroup({ group }: { group: string | null }) {
  const subject = encodeURIComponent(`${group ? `${group} partnership` : 'Partnership'}`);
  return (
    <div className="steps">
      <h3>{group ? `${group} partners to come` : 'Partners to come'}</h3>
      <p>We’ll list participating providers and their terms here once confirmed.</p>
      <a className="under" href={`mailto:info@spartansadvisors.com?subject=${subject}`}>Enquire about a partnership</a>
    </div>
  );
}

/**
 * The filterable part of the kit's partnerList() (app.js:197-198): the #filter
 * tabs, the membership links and the #shops list. The kit bound #filter with
 * bindTabs and rewrote #shops on each click; here React keeps the pressed tab.
 */
export default function PartnerDirectory({ partners }: { partners: PartnerView[] }) {
  const [active, setActive] = useState(0);
  const shown = active ? partners.filter((p) => p.category === PARTNER_GROUPS[active]) : partners;
  return (
    <>
      <div className="between search">
        <div className="tabs" id="filter">
          {PARTNER_GROUPS.map((name, i) => (
            <button key={name} aria-pressed={i === active} data-key={i} onClick={() => setActive(i)}>
              {name}
            </button>
          ))}
        </div>
        <Link className="under" href="/ispartans">How membership works</Link>
      </div>
      <div className="memberAsk">Don’t have the app yet? <Link className="under" href="/team">Contact your advisor</Link></div>
      <div id="shops">
        {shown.length
          ? shown.map((p) => <PartnerVendor key={p.id} partner={p} />)
          : <EmptyGroup group={active ? PARTNER_GROUPS[active] : null} />}
      </div>
    </>
  );
}
