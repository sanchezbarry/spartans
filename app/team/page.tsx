import { notFound } from 'next/navigation'

import AdvisorView from '@/components/kit/advisor/AdvisorView'
import { getAdvisors } from '@/lib/kit/data'

export const revalidate = 60

export const metadata = {
  title: 'Meet Our Financial Advisors',
  description:
    'Meet the SPARTANS Advisors team — AIA-accredited financial consultants based in Tampines, Singapore. Find the right advisor for insurance, retirement planning, CPF strategies, and wealth management.',
  openGraph: {
    title: 'Meet Our Financial Advisors | SPARTANS Advisors',
    description:
      'AIA-accredited financial consultants in Singapore. Expert guidance on insurance, CPF, retirement, and wealth management. Find your advisor.',
  },
}

/** Kit #team: the people() view of the first advisor in roster order. */
export default async function TeamPage() {
  const advisors = await getAdvisors()
  if (advisors.length === 0) notFound()
  return <AdvisorView advisors={advisors} index={0} fullProfileHref={`/advisor/${advisors[0].slug}#profile`} />
}
