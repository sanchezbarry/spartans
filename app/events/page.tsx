import Link from 'next/link';
import PageTitle from '@/components/kit/PageTitle';
import { EVENT_FORMATS } from '@/lib/kit/enquiry';
import { getEvents, resizeImage, type KitEvent } from '@/lib/kit/data';
import EventsEngine from './_components/EventsEngine';
import EventStory from './_components/EventStory';
import Frames from './_components/Frames';
import {
  EVENT_TYPE_LABELS,
  INSTAGRAM,
  dateParts,
  eventPhotos,
  kindClass,
  singaporeToday,
  type PastEvent,
} from './_lib/view';
import './events.css';

export const revalidate = 60;

/** Only claims the page makes (its hero and formats): an HR corporate-events page. */
export const metadata = {
  title: 'Corporate Events for HR Teams in Singapore',
  description:
    'Events for your people. SPARTANS Advisors works with HR teams in Singapore to plan company family days, staff wellness days and financial wellness talks.',
  openGraph: {
    title: 'Corporate Events for HR Teams in Singapore | SPARTANS Advisors',
    description:
      'We work with HR teams in Singapore to plan family days, staff wellness events and financial talks.',
  },
};

/** Kit `formats` (app.js:116-121): the first three are shown, the fourth is the form's default. */
const FORMAT_INFO = [
  'Bring colleagues and their families together for games, carnival activities and a shared family wall.',
  'Give employees time for a health screening and a conversation about looking after themselves and their families.',
  'Choose a topic your colleagues have asked about, from budgeting for a first home to planning for retirement.',
];

function toPastEvent(event: KitEvent): PastEvent {
  const photo = (image: { url: string; alt: string; caption?: string }) => ({
    url: image.url,
    thumb: resizeImage(image.url, { w: 1000 }),
    alt: image.alt,
    ...(image.caption ? { caption: image.caption } : {}),
  });
  return {
    id: event._id,
    title: event.title,
    description: event.description,
    year: event.year,
    month: event.month,
    kind: event.kind,
    kindClass: kindClass(event.kind),
    photos: eventPhotos(event.cover && photo(event.cover), event.gallery.map(photo)),
    reelUrl: event.reelUrl,
  };
}

/** Kit showYear() (app.js:157-161), server-rendered: one section.reelYear per year, newest
    first, each holding that year's .gig articles. data-show indexes `past` for the dialog. */
function YearSections({ past }: { past: PastEvent[] }) {
  const years = [...new Set(past.map((e) => e.year))];
  return (
    <div id="eventContent">
      {years.map((y) => (
        <section className="reelYear" id={`y${y}`} key={y}>
          <h3>{y}</h3>
          <div>
            {past.map((e, i) =>
              e.year === y ? (
                <article className={e.kindClass ? `gig ${e.kindClass}` : 'gig'} key={e.id}>
                  <button data-show={i} className="album" aria-label={`View ${e.title} ${y}`}>
                    <Frames event={e} />
                  </button>
                  <div>
                    <div className="kicker">
                      {e.month} {y}
                      {e.kind ? <> &nbsp; / &nbsp; {e.kind}</> : null}
                    </div>
                    <h2>{e.title}</h2>
                    <p>{e.description}</p>
                    <div className="actions">
                      <button data-show={i} className="under">Open story</button>
                      {e.reelUrl ? (
                        <a className="under" href={e.reelUrl} target="_blank" rel="noopener">Watch Reel</a>
                      ) : null}
                    </div>
                  </div>
                </article>
              ) : null,
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

/** New UI: events dated today or later, soonest first. Hidden when there are none. */
function Upcoming({ events }: { events: KitEvent[] }) {
  if (!events.length) return null;
  return (
    <section className="panel ev-upcoming" aria-labelledby="ev-upcoming-title">
      <div className="kicker">Coming up</div>
      <h2 id="ev-upcoming-title">Upcoming <em>events.</em></h2>
      <ol className="ev-list">
        {events.map((e) => {
          const { day, weekday } = dateParts(e.date);
          const label = (e.type && EVENT_TYPE_LABELS[e.type]) || e.kind;
          return (
            <li className="ev-item" key={e._id}>
              <time className="ev-date" dateTime={e.date}>
                <span className="ev-day">{day}</span>
                <span className="meta">{`${e.month} ${e.year}`}</span>
                <span className="meta">{weekday}</span>
              </time>
              <div className="ev-body">
                <span className="meta ev-tags">
                  {label ? <>{label} &nbsp; / &nbsp; </> : null}
                  <span className={e.isFree ? 'ev-free' : undefined}>{e.isFree ? 'Free' : 'Paid'}</span>
                </span>
                <h3>{e.title}</h3>
                {e.description ? <p>{e.description}</p> : null}
                {e.time || e.location ? (
                  <dl className="ev-facts">
                    {e.time ? (
                      <div>
                        <dt>Time</dt>
                        <dd>{e.time}</dd>
                      </div>
                    ) : null}
                    {e.location ? (
                      <div>
                        <dt>Location</dt>
                        <dd>{e.location}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
              </div>
              {e.registerUrl ? (
                <div className="ev-act">
                  <a
                    className="primary"
                    href={e.registerUrl}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Register for ${e.title}`}
                  >
                    Register
                  </a>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Kit eventHub() (app.js:107-115) with events from Sanity. */
export default async function EventsPage() {
  const events = await getEvents();
  const today = singaporeToday();
  const upcoming = events.filter((e) => e.date >= today).reverse();
  const past = events.filter((e) => e.date < today).map(toPastEvent);
  const years = [...new Set(past.map((e) => e.year))];

  return (
    <>
      <section className="workplace band">
        <div className="copy">
          <PageTitle
            s={<>Corporate events &nbsp; / &nbsp; Singapore</>}
            t={<>Events for <em>your people.</em></>}
            p="We work with HR teams in Singapore to plan family days, staff wellness events and financial talks."
          />
          <div className="actions">
            <Link className="primary" href="/events/enquiry">Plan a company event</Link>
            {/* With no past events yet, #past holds the "Event stories to come" empty state. */}
            <button className="under" id="seeEvents">{past.length ? 'See past events' : 'See event stories'}</button>
          </div>
        </div>
        <div className="sgArt"><canvas id="event-glow" aria-hidden="true"></canvas></div>
      </section>

      <section className="formats panel">
        <div className="kicker">For HR and employee engagement teams</div>
        <h2>Choose a <em>format.</em></h2>
        <div className="thirds">
          {FORMAT_INFO.map((info, i) => (
            <div key={EVENT_FORMATS[i]}>
              <h3>{EVENT_FORMATS[i]}</h3>
              <p>{info}</p>
              <Link className="under" href={`/events/enquiry?format=${i}`}>Enquire about this event</Link>
            </div>
          ))}
        </div>
      </section>

      <Upcoming events={upcoming} />

      <section className="panel events" id="past">
        <div className="kicker">Companies &amp; community</div>
        <h2>Past <em>events.</em></h2>
        {past.length ? (
          <>
            <p>Explore company events and gatherings for our clients.</p>
            <div className="tabs" id="years">
              {years.map((y, i) => (
                <button aria-pressed={i === 0} data-key={i} data-year={y} key={y}>{y}</button>
              ))}
            </div>
            <YearSections past={past} />
          </>
        ) : (
          <div className="ev-empty">
            <div className="frames">
              <div className="poster ev-poster" aria-hidden="true">
                <span>Event</span>
                <b>stories</b>
                <div></div>
              </div>
            </div>
            <div>
              <h3>Event stories to come</h3>
              <p>
                We’ll share photos and stories from our company events and client gatherings here. Until
                then, you can follow our latest events and stories on Instagram.
              </p>
              <a className="under" href={INSTAGRAM} target="_blank" rel="noopener">SPARTANS on Instagram</a>
            </div>
          </div>
        )}
      </section>

      {past.length ? <EventStory events={past} /> : null}
      <EventsEngine />
    </>
  );
}
