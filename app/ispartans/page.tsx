import type { Metadata } from 'next';
import { IspartansContent } from './content';

export const metadata: Metadata = {
  title: 'iSPARTANS Rewards App',
  // Only claims the page makes (content.tsx): no points, vouchers or tracking.
  description:
    'The SPARTANS members app for iOS and Android: your membership in one app, with curated deals on health, dining, retail and services. Free to join for existing clients.',
  openGraph: {
    title: 'iSPARTANS Rewards App | SPARTANS Advisors',
    description:
      'Your SPARTANS membership, in one app, with curated deals on health, dining, retail and services. Free to join for existing clients.',
  },
};

export default function ISpartansPage() {
  return <IspartansContent />;
}
