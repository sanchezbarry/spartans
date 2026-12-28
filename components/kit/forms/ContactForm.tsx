'use client';

import RecaptchaNotice from '@/components/kit/RecaptchaNotice';
import {
  COFFEE_TOPICS,
  ENQUIRY_LIMITS,
  TIMING_OPTIONS,
  type CoffeeTopic,
  type ContactEnquiry,
  type Timing,
} from '@/lib/kit/enquiry';
import Draft from './Draft';
import { useEnquiryForm } from './useEnquiryForm';
import './forms.css';

export interface ContactFormProps {
  kind: 'coffee' | 'apply';
  /** Kit data-request, e.g. "coffee with Dovanson Quah" or "a career conversation". */
  request: string;
  /** Label of the notes box. */
  notesLabel: string;
  /** Live advisor slug (/coffee/<advisor>); the server looks up the advisor. */
  advisor?: string;
  /** Goal (/coffee/<goal>); its label pre-fills the notes, as in the kit. */
  topic?: CoffeeTopic;
}

/** Payload fields the server may name in an error, and the kit control for each. */
const CONTROLS: Record<string, string> = {
  name: 'customer',
  reply: 'reply',
  timing: 'timing',
  notes: 'notes',
};

const value = (form: HTMLFormElement, id: string) =>
  (form.elements.namedItem(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value ?? '';

/**
 * Kit contact() form (app.js:202): <form id="contact"> with the kit's ids, required fields,
 * maxlengths and consent box. It is sent to /api/enquiry instead of opening a mail draft.
 */
export default function ContactForm({ kind, request, notesLabel, advisor, topic }: ContactFormProps) {
  const { status, sending, draft, formProps } = useEnquiryForm<ContactEnquiry>({
    read: (form) => {
      const notes = value(form, 'notes').trim();
      return {
        kind,
        name: value(form, 'customer').trim(),
        reply: value(form, 'reply').trim(),
        timing: value(form, 'timing') as Timing,
        ...(notes ? { notes } : {}),
        ...(advisor ? { advisor } : {}),
        ...(topic ? { topic } : {}),
        consent: true,
      };
    },
    control: (form, field) => {
      if (field === 'consent') return form.querySelector<HTMLElement>('.check input');
      const id = CONTROLS[field];
      return id ? (form.elements.namedItem(id) as HTMLElement | null) : null;
    },
    sent: (payload) =>
      kind === 'apply'
        ? `Your message has been sent. Our team will contact you at ${payload.reply}.`
        : `Your request has been sent. Your advisor will contact you at ${payload.reply} to confirm the appointment.`,
  });

  return (
    <form id="contact" data-request={request} {...formProps}>
      <label>
        Your name
        <input id="customer" required autoComplete="name" maxLength={ENQUIRY_LIMITS.name} placeholder="Name" disabled={sending} />
      </label>
      <label>
        Mobile or email
        <input id="reply" required maxLength={ENQUIRY_LIMITS.reply} placeholder="How can we reach you?" disabled={sending} />
      </label>
      <label>
        When works for you?
        <select id="timing" disabled={sending}>
          {TIMING_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label>
        {notesLabel}
        <textarea
          id="notes"
          maxLength={ENQUIRY_LIMITS.notes}
          placeholder="Optional"
          defaultValue={topic ? COFFEE_TOPICS[topic] : ''}
          disabled={sending}
        />
      </label>
      <label className="check">
        <input type="checkbox" required disabled={sending} />I agree that SPARTANS Advisors may contact me about this request.
      </label>
      <button className="primary" disabled={sending}>Send request</button>
      <RecaptchaNotice />
      <Draft status={status} sending="Sending your request…" ref={draft} />
    </form>
  );
}
