import { notFound } from 'next/navigation'

import AdvisorProfile from '@/components/kit/advisor/AdvisorProfile'
import AdvisorTestimonials from '@/components/kit/advisor/AdvisorTestimonials'
import AdvisorView from '@/components/kit/advisor/AdvisorView'
import TestimonialForm from '@/components/kit/advisor/TestimonialForm'
import { getAdvisor, getAdvisors, getApprovedTestimonials } from '@/lib/kit/data'

import './profile.css'

export const revalidate = 60

export async function generateStaticParams() {
  const advisors = await getAdvisors()
  return advisors.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const advisor = await getAdvisor(slug)
  if (!advisor) return {}
  const description = `${advisor.focus ? `${advisor.focus}. ` : ''}Book a consultation with ${advisor.name}, an AIA-affiliated financial consultant at SPARTANS Advisors in Singapore.`
  return {
    title: `${advisor.name} — Financial Advisor Singapore`,
    description,
    openGraph: {
      title: `${advisor.name} | SPARTANS Advisors`,
      description,
      ...(advisor.photo.url ? { images: [{ url: advisor.photo.url }] } : {}),
    },
  }
}

/**
 * Kit #team/<short>: the people() view for this advisor, then the full profile (#profile),
 * approved testimonials and the testimonial form, which the kit did not design.
 */
export default async function AdvisorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const advisors = await getAdvisors()
  const index = advisors.findIndex((a) => a.slug === slug)
  if (index < 0) notFound()
  const advisor = advisors[index]
  const testimonials = await getApprovedTestimonials(slug)

  return (
    <>
      <AdvisorView advisors={advisors} index={index} fullProfileHref="#profile" />
      <AdvisorProfile advisor={advisor} />
      <AdvisorTestimonials advisor={advisor} testimonials={testimonials} />
      <section className="panel contact adv-write" id="leave-testimonial" aria-labelledby="adv-write-title">
        <div className="adv-writeCopy">
          <span className="kicker">Share your experience</span>
          <h2 id="adv-write-title">Leave a <em>testimonial.</em></h2>
          <p>
            Worked with {advisor.name}? We’d love to hear about your experience. Submissions are
            reviewed before publishing.
          </p>
        </div>
        <TestimonialForm advisorSlug={advisor.slug} advisorName={advisor.name} />
      </section>
    </>
  )
}
