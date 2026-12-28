import Invitation from '@/components/kit/Invitation';
import PageTitle from '@/components/kit/PageTitle';
import Catalogue from '@/components/kit/journal/Catalogue';
import { toRecords } from '@/components/kit/journal/format';
import { getPosts } from '@/lib/kit/data';

export const revalidate = 60;

export const metadata = {
  title: 'Financial Planning Articles & Insights',
  description:
    'Read expert articles on insurance, retirement planning, CPF strategies, and wealth management from SPARTANS Advisors — Singapore\'s AIA-affiliated financial advisory team.',
  openGraph: {
    title: 'Financial Planning Articles & Insights | SPARTANS Advisors',
    description:
      'Expert insights on insurance, CPF, retirement, and wealth management from Singapore financial advisors.',
  },
};

/** Kit library() (app.js:95): the journal, its topic tabs and search, then book(). */
export default async function ArticlesPage() {
  const records = toRecords(await getPosts());

  return (
    <>
      <section className="panel library">
        <div className="journalTop">
          <PageTitle s="SPARTANS journal" t={<>Worth <em>knowing.</em></>} />
          <p>Guides and perspectives from our advisors on the decisions Singapore families face.</p>
        </div>
        <Catalogue records={records} />
      </section>
      <Invitation />
    </>
  );
}
