'use client';

import RecaptchaNotice from '@/components/kit/RecaptchaNotice';
import { ENQUIRY_LIMITS, EVENT_FORMATS, type EventEnquiry, type EventFormat } from '@/lib/kit/enquiry';
import Draft from './Draft';
import { useEnquiryForm } from './useEnquiryForm';
import './forms.css';

/** Payload fields the server may name in an error, and the kit control (name) for each. */
const CONTROLS: Record<string, string> = {
  org: 'org',
  who: 'who',
  email: 'email',
  eventType: 'kind',
  size: 'size',
  date: 'date',
  more: 'more',
};

const value = (form: HTMLFormElement, name: string) =>
  (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value ?? '';

/**
 * Kit companyBrief() form (app.js:125-132): <form id="brief"> with the kit's names, required
 * fields, maxlengths and consent box. `format` (0-3) is the preselected event type
 * (/events/enquiry?format=<n>). It is sent to /api/enquiry instead of opening a mail draft.
 */
export default function EventBriefForm({ format }: { format: number }) {
  const { status, sending, draft, formProps } = useEnquiryForm<EventEnquiry>({
    read: (form) => {
      const optional = (name: string) => {
        const text = value(form, name).trim();
        return text ? { [name]: text } : {};
      };
      return {
        kind: 'event',
        org: value(form, 'org').trim(),
        who: value(form, 'who').trim(),
        email: value(form, 'email').trim(),
        eventType: value(form, 'kind') as EventFormat,
        ...optional('size'),
        ...optional('date'),
        ...optional('more'),
        consent: true,
      };
    },
    control: (form, field) => {
      if (field === 'consent') return form.querySelector<HTMLElement>('.check input');
      const name = CONTROLS[field];
      return name ? (form.elements.namedItem(name) as HTMLElement | null) : null;
    },
    sent: (payload) => `Your event enquiry has been sent. We’ll contact you at ${payload.email} about your event.`,
  });

  return (
    <form id="brief" {...formProps}>
      <label>
        Company
        <input name="org" required maxLength={ENQUIRY_LIMITS.org} autoComplete="organization" placeholder="Company name" disabled={sending} />
      </label>
      <label>
        Contact name
        <input name="who" required maxLength={ENQUIRY_LIMITS.who} autoComplete="name" placeholder="Your name" disabled={sending} />
      </label>
      <label>
        Work email
        <input name="email" type="email" required maxLength={ENQUIRY_LIMITS.email} autoComplete="email" placeholder="you@company.com" disabled={sending} />
      </label>
      <label>
        Event type
        <select name="kind" defaultValue={EVENT_FORMATS[format] ?? EVENT_FORMATS[3]} disabled={sending}>
          {EVENT_FORMATS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="briefRow">
        <label>
          Estimated attendance
          <input name="size" maxLength={ENQUIRY_LIMITS.size} placeholder="e.g. 80–100" disabled={sending} />
        </label>
        <label>
          Preferred date
          <input name="date" maxLength={ENQUIRY_LIMITS.date} placeholder="Month or date" disabled={sending} />
        </label>
      </div>
      <label>
        Venue or special requests
        <textarea name="more" maxLength={ENQUIRY_LIMITS.more} placeholder="Optional" disabled={sending} />
      </label>
      <label className="check">
        <input required type="checkbox" disabled={sending} />I agree that SPARTANS Advisors may contact me about this company event.
      </label>
      <button className="primary" disabled={sending}>Send event enquiry</button>
      <RecaptchaNotice />
      <Draft status={status} sending="Sending your enquiry…" ref={draft} />
    </form>
  );
}
