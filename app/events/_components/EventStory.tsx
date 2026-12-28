'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Frames from './Frames';
import { INSTAGRAM, type PastEvent } from '../_lib/view';

/**
 * The kit's <dialog id="film" aria-label="Event story"> (index.html:16) and openStory()
 * (app.js:162-183). The .gig "Open story" and .album buttons are server markup with
 * data-show="<index into events>"; one delegated listener on #eventContent opens the story.
 * Previous/Next page through the photos (kit #screen [data-step]); × and a backdrop click
 * close it. The kit's "Preview event media" demo form is a designer preview and is not ported.
 */
export default function EventStory({ events }: { events: PastEvent[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [story, setStory] = useState<{ i: number; ix: number } | null>(null);

  useEffect(() => {
    const content = document.getElementById('eventContent');
    const film = dialog.current;
    if (!content || !film) return;
    const onClick = (e: MouseEvent) => {
      const button = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-show]') : null;
      if (!button) return;
      const i = Number(button.dataset.show);
      if (!events[i]) return;
      // Render the story before showModal(), so the dialog opens with its content and
      // focuses its close button, as the kit's innerHTML + showModal() does.
      flushSync(() => setStory({ i, ix: 0 }));
      if (!film.open) film.showModal();
    };
    content.addEventListener('click', onClick);
    return () => {
      content.removeEventListener('click', onClick);
      if (film.open) film.close();
    };
  }, [events]);

  const event = story ? events[story.i] : undefined;
  const count = event?.photos.length ?? 0;
  const ix = story && count ? ((story.ix % count) + count) % count : 0;
  const caption = event?.photos[ix]?.caption;

  return (
    <dialog
      id="film"
      aria-label="Event story"
      ref={dialog}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {event && story ? (
        <>
          <div className="between">
            <span className="kicker">
              {event.month} {event.year}
              {event.kind ? <> &nbsp; / &nbsp; {event.kind}</> : null}
            </span>
            <button className="close" aria-label="Close story" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <div className="storySplit">
            <div id="screen">
              <Frames
                event={event}
                open
                index={ix}
                onStep={(step) => setStory({ i: story.i, ix: (ix + step + count) % count })}
              />
              {caption ? <p className="ev-caption">{caption}</p> : null}
            </div>
            <div>
              <h2>{event.title}</h2>
              <p>{event.description}</p>
              <div className="actions">
                {event.reelUrl ? (
                  <a className="under" href={event.reelUrl} target="_blank" rel="noopener">Watch Reel on Instagram</a>
                ) : (
                  <a className="under" href={INSTAGRAM} target="_blank" rel="noopener">SPARTANS on Instagram</a>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
