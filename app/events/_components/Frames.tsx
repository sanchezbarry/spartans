import type { PastEvent } from '../_lib/view';

interface FramesProps {
  event: PastEvent;
  /** The story dialog's larger view (kit `open`): .expanded, with Previous/Next. */
  open?: boolean;
  /** The photo to show; wraps around like the kit's `ix`. */
  index?: number;
  /** Previous (-1) / Next (1), only used when `open`. */
  onStep?: (step: number) => void;
}

/** Kit fieldMedia(i, open, index) (app.js:153-156), with real photos. An event with no photo
    shows a typographic poster (the kit's .poster pattern, main.css:118) instead of the kit's
    concept-art crop, and no stamp. No hooks, so the server list and the client dialog share it. */
export default function Frames({ event, open = false, index = 0, onStep }: FramesProps) {
  const pics = event.photos;
  const ix = pics.length ? ((index % pics.length) + pics.length) % pics.length : 0;
  const pic = pics[ix];
  return (
    <div className={`frames ${open ? 'expanded' : ''}`} data-ix={ix}>
      {pic ? (
        // eslint-disable-next-line @next/next/no-img-element -- sized by the kit's .frames CSS
        <img src={open ? pic.url : pic.thumb} alt={pic.alt} loading={open ? undefined : 'lazy'} />
      ) : (
        <div className="poster ev-poster" aria-hidden="true">
          <span>{event.month.slice(0, 3)}</span>
          <b>{event.year}</b>
          <div></div>
        </div>
      )}
      {pic ? <span className="stamp">{`PHOTO ${ix + 1} / ${pics.length}`}</span> : null}
      {pics.length > 1 && open ? (
        <div className="frameActions">
          <button data-step="-1" onClick={() => onStep?.(-1)}>Previous</button>
          <button data-step="1" onClick={() => onStep?.(1)}>Next</button>
        </div>
      ) : null}
    </div>
  );
}
