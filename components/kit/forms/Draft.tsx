import type { Ref } from 'react';
import type { EnquiryStatus } from './useEnquiryForm';

/** The kit's <div id="draft" aria-live="polite">, now showing the send status. Empty (and
    hidden by main.css `#draft:empty`) until the visitor submits. */
export default function Draft({
  status,
  sending,
  ref,
}: {
  status: EnquiryStatus;
  /** The sending line, e.g. "Sending your request…". */
  sending: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div id="draft" aria-live="polite" ref={ref}>
      {status.state === 'sending' ? <p className="fm-status">{sending}</p> : null}
      {status.state === 'sent' ? (
        <p className="fm-status">
          <strong>Thank you.</strong> {status.message}
        </p>
      ) : null}
      {status.state === 'error' ? <p className="fm-status fm-error">{status.message}</p> : null}
    </div>
  );
}
