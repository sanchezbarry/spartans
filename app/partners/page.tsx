import type { Metadata } from 'next';
import { getPartners } from '@/lib/kit/data';
import { toPartnerView } from '@/components/kit/member/toPartnerView';
import { PartnersContent } from './content';
import './partners.css';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Client Partner Benefits',
  description:
    'SPARTANS Advisors clients enjoy exclusive perks from our trusted partner network — dining, lifestyle, home services and more across Singapore.',
  openGraph: {
    title: 'Client Partner Benefits | SPARTANS Advisors',
    description:
      'Become a SPARTANS client and unlock exclusive deals from our network of partner businesses across Singapore.',
  },
};

export default async function PartnersPage() {
  const partners = await getPartners();
  return <PartnersContent partners={partners.map(toPartnerView)} />;
}
