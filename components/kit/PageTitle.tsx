import type { ReactNode } from 'react';

interface PageTitleProps {
  /** Kicker text. Write the kit's "&nbsp; / &nbsp;" separators as JSX entities. */
  s: ReactNode;
  /** The <h1>. Pass <em> and <br /> as JSX. */
  t: ReactNode;
  /** Optional lead paragraph (p.lead). */
  p?: ReactNode;
}

/** Kit title(s,t,p) (app.js:8). Returns a fragment, like the kit's string. */
export default function PageTitle({ s, t, p }: PageTitleProps) {
  return (
    <>
      <span className="kicker">{s}</span>
      <h1>{t}</h1>
      {p ? <p className="lead">{p}</p> : null}
    </>
  );
}
