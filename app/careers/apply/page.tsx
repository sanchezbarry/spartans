import type { Metadata } from 'next';
import ContactSection from '@/components/kit/forms/ContactSection';

export const metadata: Metadata = {
  title: 'Careers enquiry',
};

/** Kit contact('apply') (app.js:199-202, route #apply), sent with kind "apply". */
export default function CareersApplyPage() {
  return <ContactSection page="apply" />;
}
