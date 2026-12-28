'use client';

import { useState } from 'react';

/** Kit #shareBio / #shareNote (app.js:152, 252): copy the link, or show it if the clipboard is blocked. */
export default function CopyLink({ url }: { url: string }) {
  const [note, setNote] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNote('Link copied');
    } catch {
      setNote(url);
    }
  }

  return (
    <>
      <button type="button" className="jr-shareRow" onClick={copy}>Copy link</button>
      <span role="status" className="jr-shareNote">{note}</span>
    </>
  );
}
