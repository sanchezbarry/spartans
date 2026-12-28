import Invitation from '@/components/kit/Invitation';
import { getAdvisors, getPosts } from '@/lib/kit/data';
import CorporateInvite from './_home/CorporateInvite';
import Formation from './_home/Formation';
import HomeEngine from './_home/HomeEngine';
import Journey from './_home/Journey';
import LatestReads from './_home/LatestReads';
import Reviews from './_home/Reviews';
import './home.css';

export const revalidate = 60;

export const metadata = {
  title: {
    absolute: 'SPARTANS Advisors — Financial Planning & Insurance Singapore',
  },
  description:
    'SPARTANS Advisors is an AIA-affiliated financial advisory team in Tampines, Singapore. We help individuals and families plan their insurance, CPF, retirement, and wealth — with honesty and no hard sell.',
  openGraph: {
    title: 'SPARTANS Advisors — Financial Planning & Insurance Singapore',
    description:
      'AIA-affiliated financial advisors in Singapore. Expert guidance on insurance, CPF, retirement planning, and wealth management. Book a free coffee consultation.',
    type: 'website',
  },
};

/**
 * The kit's home() (app.js:39-61). Its top-level elements are direct children
 * of the layout's <main>: the journey must start at the top of the document,
 * and the kit CSS styles main>section. The client reviews (owner decision 2)
 * sit between the advisor line-up and Latest reads.
 */
export default async function Home() {
  const [advisors, posts] = await Promise.all([getAdvisors(), getPosts()]);
  return (
    <>
      <Journey />
      <Formation advisors={advisors} />
      <Reviews />
      <LatestReads posts={posts} />
      <CorporateInvite />
      <Invitation />
      <HomeEngine />
    </>
  );
}
