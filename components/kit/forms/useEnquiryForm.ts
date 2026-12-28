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

/** id of the error message in #draft (Draft.tsx). The field the server named points at it. */
export const ERROR_ID = 'draft-error';

/** Marks a field as the one the error is about (aria-invalid, and aria-describedby pointing at
    the error message), or removes that mark. The kit controls get no ARIA from React, so the
    attributes are set here, on the element the hook focuses; other aria-describedby ids stay. */
function markInvalid(field: HTMLElement, on: boolean) {
  const ids = (field.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== ERROR_ID);
  if (on) ids.push(ERROR_ID);
  if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
  else field.removeAttribute('aria-describedby');
  if (on) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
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
 * - on failure #draft shows the error and the field the server named gets focus, marked
 *   aria-invalid and described by the message;
 * - typing again clears #draft and that mark (kit `oninput`), and the first focus preloads
 *   reCAPTCHA.
 */
export function useEnquiryForm<P extends EnquiryPayload>({ read, control, sent }: Options<P>) {
  const [status, setStatus] = useState<EnquiryStatus>({ state: 'idle' });
  const draft = useRef<HTMLDivElement>(null);
  const focusNext = useRef<HTMLElement | null>(null);
  /** The field the server named in an error, to mark when the error shows. */
  const invalidNext = useRef<HTMLElement | null>(null);
  /** The field currently marked invalid. */
  const invalid = useRef<HTMLElement | null>(null);
  const preloaded = useRef(false);
  const sending = status.state === 'sending';

  function clearInvalid() {
    if (invalid.current) markInvalid(invalid.current, false);
    invalid.current = null;
  }

  // After a send settles the controls are enabled again. A field the server named is marked
  // invalid (before it gets focus, so it is announced with the message) and gets focus (and
  // scrolls into view); otherwise focus returns to the submit button and the message is
  // brought into view (kit: $('#draft').scrollIntoView({block:'nearest'})).
  useEffect(() => {
    if (status.state === 'idle' || status.state === 'sending') return;
    const target = focusNext.current;
    const named = invalidNext.current;
    focusNext.current = null;
    invalidNext.current = null;
    if (named) {
      markInvalid(named, true);
      invalid.current = named;
    }
    target?.focus({ preventScroll: true });
    if (target && draft.current && !target.matches('button')) reveal(target, draft.current);
    else draft.current?.scrollIntoView({ block: 'nearest' });
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    clearInvalid();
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
      const named = (result.field && control(form, result.field)) || null;
      invalidNext.current = named;
      focusNext.current = named || submit;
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
        clearInvalid();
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
