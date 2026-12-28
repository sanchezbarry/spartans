import Link from 'next/link';

/** content.disclosure from the kit's data.js, identical to the old footer. */
const DISCLOSURE =
  '© 2020 Spartans Advisors. All rights reserved. SP-DOVANSON is an Authorised Representative of AIA Singapore Pte Ltd. (Reg. No. 201106386R). This is not the official website of AIA Singapore Private Limited (Company Registration No. 201106386R) (AIA). AIA disclaims all warranties of merchantability and fitness for purpose of the materials on this website. AIA makes no warranties or representations as to the results of the use of the materials on this website in terms of their correctness, accuracy and reliability. Nothing on this website should be regarded as an offer or solicitation to sell insurance products in any country to any person to whom it is unlawful to make such an invitation or solicitation in such a country. Terms of Use. (1) All trademarks, service marks, trade names, product names, icons and logos of AIA are owned by AIA and may not be used without prior written permission from AIA. (2) All AIA products and services referred to in this website (or linked thereto to the website) known as www.spartansadvisors.com (the “Agency Website”) are offered only in countries where such products and services may lawfully be offered by AIA Singapore and the materials on the said Agency Website are not intended for use by persons located in or resident in, countries that restrict the distribution of such materials. (3) Neither the Agency Website nor the link to the products or services on AIA’s corporate website should be regarded as an offer to sell or a solicitation to buy any insurance product or other products or services of AIA in any country to any person to whom it is unlawful to make such invitation or solicitation in such country. (4) No warranties regarding non-infringement of third party rights, security, accuracy, fitness for purpose, merchantability or freedom from computer viruses in the Agency Website or the AIA corporate website (linked thereto) are given by AIA.';

/** Kit index.html:17-20, with internal routes. The kit's "Design preview"
    note is dropped and the year is the current one. */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="between"><Link className="brand" href="/"><span className="mark" aria-hidden="true"></span> SPARTANS</Link><a href="mailto:info@spartansadvisors.com">info@spartansadvisors.com</a></div>
      <div className="footerlinks"><Link href="/about">Our Story</Link><Link href="/events">Corporate events</Link><Link href="/team">Our team</Link><Link href="/partners">Partners</Link><Link href="/coffee">Book a coffee</Link><a target="_blank" rel="noopener" href="https://portal.spartansadvisors.com/">Client sign-in</a><a href="https://www.instagram.com/spartansadvisors/">Instagram</a><Link href="/pdpa">PDPA policy</Link><Link href="/terms">Terms of use</Link></div>
      <details><summary>AIA disclosure and terms</summary><p id="legal">{DISCLOSURE}</p></details>
      {/* The kit's second span ("Design preview") carries the permit number
          from the old footer instead, so the regulatory line is not lost. */}
      <div className="footnote between"><span>{`© ${year} SPARTANS Advisors`}</span><span>Permit No: CC-MH-176-2020</span></div>
    </footer>
  );
}
