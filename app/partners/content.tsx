import PageTitle from '@/components/kit/PageTitle';
import PartnerDirectory from '@/components/kit/member/PartnerDirectory';
import type { PartnerView } from '@/components/kit/member/types';

/**
 * Kit partnerList() (app.js:197). The kit's "Q2 2027 preview", "2027 line-up
 * is still being confirmed" and wallet-pass copy is rewritten for the launched
 * iSPARTANS app (owner decision 10), from facts the previous partners page
 * stated: partner benefits are exclusive to SPARTANS clients.
 */
export function PartnersContent({ partners }: { partners: PartnerView[] }) {
  return (
    <section className="panel directory">
      <PageTitle
        s={<>iSPARTANS &nbsp; / &nbsp; Partner offers</>}
        t={<>Member <em>privileges.</em></>}
        p="These offers are from our partner network. Partner benefits are exclusive to SPARTANS clients. Check each offer and its terms before you book or visit."
      />
      <PartnerDirectory partners={partners} />
    </section>
  );
}
