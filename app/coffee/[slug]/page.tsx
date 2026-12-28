import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactSection from '@/components/kit/forms/ContactSection';
import { getAdvisor, getAdvisors } from '@/lib/kit/data';
import { COFFEE_TOPICS, type CoffeeTopic } from '@/lib/kit/enquiry';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const isTopic = (slug: string): slug is CoffeeTopic => Object.hasOwn(COFFEE_TOPICS, slug);

/** Every advisor (live slugs, e.g. assuredbydovanson) and the four goals of the home page. */
export async function generateStaticParams() {
  const advisors = await getAdvisors();
  return [
    ...advisors.map((advisor) => ({ slug: advisor.slug })),
    ...Object.keys(COFFEE_TOPICS).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (isTopic(slug)) return { title: `${COFFEE_TOPICS[slug]}: book a coffee` };
  const advisor = await getAdvisor(slug);
  return advisor ? { title: `Coffee with ${advisor.name}` } : {};
}

/** Kit contact('coffee', slug) (app.js:199-202, route #coffee/<advisor|goal>). An advisor
    slug names the advisor; a goal pre-fills the notes. Anything else is a 404. */
export default async function CoffeeSlugPage({ params }: Props) {
  const { slug } = await params;
  if (isTopic(slug)) return <ContactSection page="coffee" topic={slug} />;
  const advisor = await getAdvisor(slug);
  if (!advisor) notFound();
  return <ContactSection page="coffee" advisor={{ slug: advisor.slug, name: advisor.name }} />;
}
