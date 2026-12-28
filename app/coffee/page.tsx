import type { Metadata } from 'next';
import ContactSection from '@/components/kit/forms/ContactSection';

export const metadata: Metadata = {
  title: 'Book a coffee',
};

/** Kit contact('coffee') (app.js:199-202, route #coffee). */
export default function CoffeePage() {
  return <ContactSection page="coffee" />;
}
