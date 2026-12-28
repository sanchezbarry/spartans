'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { preloadRecaptcha, sendEnquiry, type EnquiryPayload } from '@/lib/kit/enquiry';

/** What the form's #draft area shows (kit app.js:139 and :203 wrote the mail draft there). */
export type EnquiryStatus =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent'; message: string }
  | { state: 'error'; message: string };

interface Options<P extends EnquiryPayload> {
  /** Reads the payload from the (valid) form. */
  read: (form: HTMLFormElement) => P;
  /** The control for a payload field the server named in an error, if the form has one. */
  control: (form: HTMLFormElement, field: string) => HTMLElement | null;
  /** The thank-you text for a sent enquiry. */
  sent: (payload: P) => string;
}

/** Scrolls so the field (with its label) and the #draft message below it are both in view,
    below the fixed header; when they do not fit together, the field wins. */
function reveal(field: HTMLElement, message: HTMLElement) {
  const bar = document.getElementById('header')?.offsetHeight ?? 0;
  const gap = 16;
  const box = (field.closest('label') ?? field).getBoundingClientRect(); // with its label
  const top = box.top - gap;
  const bottom = Math.max(box.bottom, message.getBoundingClientRect().bottom) + gap;
  let delta = 0;
  if (bottom - top > window.innerHeight - bar || top < bar) delta = top - bar;
  else if (bottom > window.innerHeight) delta = bottom - window.innerHeight;
  if (delta) window.scrollBy({ top: delta, behavior: 'auto' });
}

/**
 * The submit flow shared by the kit forms. The kit's mail draft (owner decision 7) is replaced by
 * a real send through sendEnquiry() to /api/enquiry:
 * - the browser's own validation runs first (required, type=email, maxlength, the consent box),
 *   as with the kit's onsubmit; whitespace-only answers count as empty;
 * - while sending, every control is disabled and #draft says so;
 * - on success the form is reset and #draft thanks the visitor;
 * - on failure #draft shows the error and the field the server named gets focus;
 * - typing again clears #draft (kit `oninput`), and the first focus preloads reCAPTCHA.
 */
export function useEnquiryForm<P extends EnquiryPayload>({ read, control, sent }: Options<P>) {
  const [status, setStatus] = useState<EnquiryStatus>({ state: 'idle' });
  const draft = useRef<HTMLDivElement>(null);
  const focusNext = useRef<HTMLElement | null>(null);
  const preloaded = useRef(false);
  const sending = status.state === 'sending';

  // After a send settles the controls are enabled again. A field the server named gets focus
  // (and scrolls into view); otherwise focus returns to the submit button and the message is
  // brought into view (kit: $('#draft').scrollIntoView({block:'nearest'})).
  useEffect(() => {
    if (status.state === 'idle' || status.state === 'sending') return;
    const target = focusNext.current;
    focusNext.current = null;
    target?.focus({ preventScroll: true });
    if (target && draft.current && !target.matches('button')) reveal(target, draft.current);
    else draft.current?.scrollIntoView({ block: 'nearest' });
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input[required]:not([type=checkbox]), textarea[required]',
    )) {
      if (!field.value.trim()) field.value = '';
    }
    if (!form.reportValidity()) return;

    const payload = read(form);
    const submit = form.querySelector<HTMLElement>('button.primary');
    setStatus({ state: 'sending' });
    const result = await sendEnquiry(payload);
    if (result.ok) {
      form.reset();
      focusNext.current = submit;
      setStatus({ state: 'sent', message: sent(payload) });
    } else {
      focusNext.current = (result.field && control(form, result.field)) || submit;
      setStatus({ state: 'error', message: result.error || 'Something went wrong and your message wasn’t sent.' });
    }
  }

  return {
    status,
    sending,
    draft,
    formProps: {
      onSubmit,
      onInput: () => {
        if (status.state === 'sent' || status.state === 'error') setStatus({ state: 'idle' });
      },
      onFocus: () => {
        if (preloaded.current) return;
        preloaded.current = true;
        preloadRecaptcha();
      },
    },
  };
}
