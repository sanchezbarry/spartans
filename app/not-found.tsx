import type { Metadata } from 'next';
import Link from 'next/link';
import PageTitle from '@/components/kit/PageTitle';
import { NOT_FOUND_CSS } from '@/components/kit/journal/notFoundStyles';

export const metadata: Metadata = {
  title: 'Page not found',
};

/** Unmatched URLs and notFound(): a 404 in the kit's language, with a way back. */
export default function NotFound() {
  return (
    <section className="panel jr-lost">
      {/* Not a CSS import: see components/kit/journal/notFoundStyles.ts. */}
      <style href="jr-not-found" precedence="jr">{NOT_FOUND_CSS}</style>
      <div className="jr-lostMark" aria-hidden="true">404</div>
      <div className="jr-lostCopy">
        <PageTitle
          s={<>Error 404 &nbsp; / &nbsp; Page not found</>}
          t={<>Off the <em>map.</em></>}
          p="The page you’re looking for may have moved, or the link may be out of date."
        />
        <div className="actions">
          <Link className="primary" href="/">Back to home</Link>
          <Link className="under" href="/team">Meet our advisors</Link>
          <Link className="under" href="/articles">Read our articles</Link>
        </div>
      </div>
    </section>
  );
}
