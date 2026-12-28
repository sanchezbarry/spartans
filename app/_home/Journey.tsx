import Link from 'next/link';
import MotionToggle from '@/components/kit/MotionToggle';
import {
  answerMarkup,
  coverTabs,
  goalMarkup,
  goalTabs,
  journeyLabels,
  phaseCopy,
  stageNames,
} from '@/lib/kit/engine/home-copy';

const intro = 'https://www.instagram.com/reel/DfCr7kpBh7V/?jplx=MXFleXJhMWZ4d2Ruag==';
const portal = 'https://portal.spartansadvisors.com/';
const preview = portal + 'r/dovansonquah-qv98v';

/** Kit tabs(id,names,active): the first button starts pressed. */
function Tabs({ id, names }: { id: string; names: string[] }) {
  return (
    <div className="tabs" id={id}>
      {names.map((name, i) => (
        <button key={name} aria-pressed={i === 0} data-key={i}>{name}</button>
      ))}
    </div>
  );
}

/** Kit linkout(url,label). */
function Linkout({ href, children }: { href: string; children: string }) {
  return <a className="under" href={href} target="_blank" rel="noopener">{children}</a>;
}

/**
 * The kit's home() journey (app.js:39-61) and portalBlock() (app.js:30-35),
 * followed by dialog#planDetail.
 *
 * The home engine (lib/kit/engine/home.js) drives every node in here after
 * mount: it writes the panels' styles and inert, .goLabel, #phaseText,
 * .journeyFill, the tab states, #goal, #answer and #planDetail, and swaps the
 * canvases for clones. This is a server component with static props, so React
 * never re-renders those nodes. #goal and #answer start with the markup the
 * kit shows at load (goal 0, the Tan family's life cover); the engine
 * rewrites both at mount.
 */
export default function Journey() {
  return (
    <>
      <div id="journey">
        <div className="sticky">
          <div id="scene">
            <canvas id="field" aria-hidden="true"></canvas>
            <canvas aria-hidden="true" id="lightTrail"></canvas>
            {/* fetchPriority="low" keeps React from emitting preload hints for
                these hidden textures (3.7 MB). Without it, every page whose
                links prefetch "/" (the header brand) preloads both images. */}
            <div id="artwork" hidden>
              {/* eslint-disable-next-line @next/next/no-img-element -- WebGL texture, read by the engine */}
              <img src="/kit/media/spartia.png" alt="" fetchPriority="low" />
              {/* eslint-disable-next-line @next/next/no-img-element -- 2D fallback image, read by the engine */}
              <img src="/kit/media/solar.jpg" alt="" fetchPriority="low" />
            </div>
          </div>
          <section className="hero chapter">
            <span className="skyTitle">Financial Advisory you can count on</span>
            <div className="caption">
              <h1>Protection <b>·</b> <em>Wealth</em> <b>·</b> Community</h1>
              <div className="actions">
                <Link className="under" href="/team">Meet our Advisors</Link>
                <span aria-hidden="true">✦</span>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a same-page journey link: the home engine scrolls it to stop 10 */}
                <a href="/#portal" className="under">Meet SPARTIA<span className="guide"><span>, </span>SPARTANS Portfolio Guide</span></a>
              </div>
            </div>
          </section>
          <section className="approach chapter" inert>
            <div className="caption">
              <h2>Our SPARTANS<br /><em>Planning Approach.</em></h2>
              <div id="phases" role="group" aria-label="Our planning process">
                {stageNames.map((name, i) => (
                  <button key={name} className="phase" aria-pressed={i === 0} data-key={i} aria-controls="phaseText"><span className="ord">{`0${i + 1}`}</span>{name}</button>
                ))}
              </div>
              <p id="phaseText" aria-live="polite">{phaseCopy[0]}</p>
            </div>
          </section>
          <section className="bridge chapter" inert>
            <div className="caption"><h2>With you at every<br /><em>stage of your life.</em></h2></div>
          </section>
          <section className="goals chapter" inert>
            <div className="caption">
              <div className="goalbody" id="goal" aria-live="polite" dangerouslySetInnerHTML={{ __html: goalMarkup(0) }}></div>
              <Tabs id="goals" names={goalTabs} />
            </div>
          </section>
          <section className="portal chapter" id="intel" inert>
            <div className="caption">
              <span className="kicker">SPARTANS Portfolio Guide</span>
              <h2>Meet <em>SPARTIA.</em></h2>
              <p className="explain">See your family’s cover in one place. Bring your questions to your advisor.</p>
              <div className="sample">
                <span className="meta">The Tan family · Fictional example</span>
                <Tabs id="cover" names={coverTabs} />
                <div id="answer" aria-live="polite" dangerouslySetInnerHTML={{ __html: answerMarkup(0) }}></div>
              </div>
              <div className="actions">
                <Linkout href={intro}>Watch the SPARTIA Intro</Linkout>
                <Linkout href={preview}>Try the demo</Linkout>
                <Linkout href={portal}>Client sign-in</Linkout>
              </div>
            </div>
          </section>
          <div className="base between">
            <button className="advance"><span className="mouse"></span><span className="goLabel">{journeyLabels[0]}</span></button>
            <button className="playStory" type="button" aria-pressed="false" aria-label="Play the journey automatically"><span>Play journey</span></button>
            <MotionToggle />
            <div className="journeyLine" aria-hidden="true"><div className="journeyFill"></div></div>
          </div>
        </div>
      </div>
      <dialog id="planDetail" className="example" aria-label="Planning for your goal"></dialog>
    </>
  );
}
