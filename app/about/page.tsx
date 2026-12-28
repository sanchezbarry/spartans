import type { Metadata } from 'next';
import Link from 'next/link';
import { storyChapters, values } from '@/lib/kit/engine/story-copy';
import AboutEngine from './_components/AboutEngine';
import StoryPlates from './_components/StoryPlates';

export const metadata: Metadata = {
  title: 'Our Story',
};

/** Chapter kicker, kit story.js:16-46: "0{n} &nbsp; / &nbsp; {name}". */
function chapterKicker(i: number) {
  return `0${i + 1} \u00a0 / \u00a0 ${storyChapters[i]}`;
}

/**
 * Our Story: the kit's about() = storyPage() (story.js:2-68), server-rendered.
 * React renders this markup once; AboutEngine then drives the index buttons'
 * aria-current, the canvases, the <details> open states and #ourStandard.
 */
export default function AboutPage() {
  return (
    <>
      <section className="spTale" aria-label="Our story">
        <div className="spScreen">
          <div className="storyWindow" aria-hidden="true">
            <StoryPlates />
            <canvas className="spPlate"></canvas>
            <canvas className="spCosmos"></canvas>
          </div>
          <div className="spIndex" role="group" aria-label="Story chapters">
            {storyChapters.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-label={`Chapter ${i + 1}, ${name}`}
                title={name}
                data-step={i}
                aria-current={i ? undefined : 'step'}
              >
                {`0${i + 1}`}
              </button>
            ))}
          </div>
        </div>
        <div className="spChapters">
          <article>
            <div className="kicker">{chapterKicker(0)}</div>
            <h1>The SPARTANS<br /><em>Story.</em></h1>
            <p className="lead">We are a team of financial advisors in Singapore. We help families protect the people who depend on them and plan for the years ahead.</p>
            <button type="button" className="spNext" data-step="1">Why SPARTANS? <span aria-hidden="true">↓</span></button>
          </article>
          <article>
            <div className="kicker">{chapterKicker(1)}</div>
            <h2>The person<br /><em>beside you.</em></h2>
            <p>Our name comes from the story of the 300 Spartans at Thermopylae. In that narrow pass, they faced a far larger force.</p>
            <p>In the phalanx, each soldier’s shield helped protect the person beside him. They showed what a small group could accomplish when every person was skilled, disciplined, prepared and able to depend on the person beside them.</p>
            <p><strong>That is the team we set out to build.</strong></p>
          </article>
          <article>
            <div className="kicker">{chapterKicker(2)}</div>
            <h2>Where every<br />person <em>counts.</em></h2>
            <ul>
              <li>Where we take our craft seriously.</li>
              <li>Where we prepare beyond what you see in an appointment.</li>
              <li>Where knowledge is shared and we raise each other’s standards.</li>
            </ul>
            <p><strong>Because when you entrust us with your family, your finances and your future, the work had better be done right.</strong></p>
          </article>
          <article>
            <div className="kicker">{chapterKicker(3)}</div>
            <h2>A difference<br />you can <em>feel.</em></h2>
            <p>Over the years, we have served clients who had already met many advisors. Some came skeptical, wondering what another financial advisor could possibly do differently.</p>
            <p>Yet many told us there was something refreshing about our approach to planning and the service they experienced.</p>
            <p>That means a lot. Because being different should never be something we claim. <strong>It should be something you experience.</strong></p>
          </article>
          <article>
            <div className="kicker">{chapterKicker(4)}</div>
            <h2>Where you’ll<br /><em>see it.</em></h2>
            <ul>
              <li>In the work behind a recommendation.</li>
              <li>In helping you understand not just what you can do, but why.</li>
              <li>In how we show up long after the first conversation.</li>
            </ul>
            <p><strong>SPARTANS is not just a name on a wall. It is a standard we have to keep earning. And for us, it is about being worthy of standing beside you.</strong></p>
            <div className="actions"><Link className="primary" href="/team">Meet the team</Link><button type="button" className="under" id="ourStandard">Our values</button></div>
          </article>
        </div>
      </section>
      <section className="commitment panel">
        <div><span className="kicker">Our mission</span><h2>Care through <em>every stage.</em></h2><p>Our mission is to ensure that every client is well taken care of in their life journey, by the proficiency of our financial advisors.</p></div>
        <div><span className="kicker">Our vision</span><h2>Planning that <em>stays relevant.</em></h2><p>Efficient and relevant financial planning for all our clients at every stage in life, powered by financial advisors with the highest standards in the industry.</p></div>
      </section>
      <section className="principles panel" id="values">
        <div className="constellation">
          <div className="kicker">Our six values</div>
          <h2>What we<br /><em>stand for.</em></h2>
          <canvas id="orbits" aria-hidden="true"></canvas>
        </div>
        <div className="principleList">
          {values.map(([name, description], i) => (
            <details key={name} className="standard" open={!i} data-id={i}>
              <summary><span>{`0${i + 1}`}</span>{name}</summary>
              <p>{description}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="promise invitation">
        <div className="kicker">SPARTANS Advisors</div>
        <h2>Disciplined today.<br /><em>Confident tomorrow.</em></h2>
        <Link className="primary" href="/#framework">How we plan</Link><Link className="under" href="/coffee">Book a coffee</Link>
      </section>
      <AboutEngine />
    </>
  );
}
