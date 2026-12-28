import type { Metadata } from 'next';
import ContactSection from '@/components/kit/forms/ContactSection';

export const metadata: Metadata = {
  title: 'Join our community',
};

/** Kit contact('community') (app.js:199-202, route #community): no form, only the .social block. */
export default function CommunityPage() {
  return <ContactSection page="community" />;
}
