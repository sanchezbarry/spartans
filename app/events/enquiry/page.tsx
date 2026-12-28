import type { Metadata } from 'next';
import Link from 'next/link';
import PageTitle from '@/components/kit/PageTitle';
import EventBriefForm from '@/components/kit/forms/EventBriefForm';

export const metadata: Metadata = {
  title: 'Corporate event enquiry',
};

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/** Kit companyBrief(slug) (app.js:122-133, route #event-enquiry/<n>, now ?format=<n>).
    Formats 0-2 are preselected; anything else selects "Help us choose a format". */
export default async function EventEnquiryPage({ searchParams }: Props) {
  const { format } = await searchParams;
  const preset = typeof format === 'string' && ['0', '1', '2'].includes(format) ? Number(format) : 3;
  return (
    <section className="band contact company">
      <div className="copy">
        <PageTitle
          s={<>Corporate events &nbsp; / &nbsp; HR enquiry</>}
          t={<>Tell us about<br /><em>your event.</em></>}
          p="A rough headcount and a preferred month are enough to get started. We’ll discuss the format and what will work at your venue."
        />
        <p><a href="mailto:info@spartansadvisors.com?subject=Corporate%20event%20enquiry" className="under">info@spartansadvisors.com</a></p>
        <Link className="under" href="/events">Back to events</Link>
      </div>
      <EventBriefForm key={preset} format={preset} />
    </section>
  );
}
