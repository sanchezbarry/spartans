/**
 * Kit forms → /api/enquiry.
 *
 * `sendEnquiry(payload)` runs in the browser: it loads reCAPTCHA v3 once (with
 * NEXT_PUBLIC_RECAPTCHA_SITE_KEY), gets a token for the action 'contact_form', posts the payload
 * and resolves to { ok, error }. It never throws.
 *
 * The option lists, limits and payload types below are shared with app/api/enquiry/route.ts, so
 * the forms and the server validate against the same values. Nothing here touches window or
 * document at import time, so the module is safe to import from components rendered on the server.
 */

// ── Form values (from the kit's app.js) ───────────────────────────────────────

export const ENQUIRY_KINDS = ['coffee', 'apply', 'event'] as const
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number]

/** "When works for you?" options on the coffee and careers forms (kit app.js:202). */
export const TIMING_OPTIONS = ['Weekday lunch', 'Weekday evenings', 'Weekends', 'Flexible'] as const
export type Timing = (typeof TIMING_OPTIONS)[number]

/** "Event type" options on the event enquiry form, in order (kit app.js:116-121). */
export const EVENT_FORMATS = [
  'Company family day',
  'Staff wellness day',
  'Financial wellness talk',
  'Help us choose a format',
] as const
export type EventFormat = (typeof EVENT_FORMATS)[number]

/** /coffee/<goal> topics and the text the kit pre-fills in the notes (kit app.js:200). */
export const COFFEE_TOPICS = {
  home: 'Buying a home',
  family: 'Family protection',
  retirement: 'Retirement planning',
  legacy: 'Legacy planning',
} as const
export type CoffeeTopic = keyof typeof COFFEE_TOPICS

/** The kit forms' maxlength attributes. */
export const ENQUIRY_LIMITS = {
  name: 70,
  reply: 110,
  notes: 400,
  org: 110,
  who: 90,
  email: 160,
  size: 40,
  date: 60,
  more: 500,
} as const

// ── Payloads ──────────────────────────────────────────────────────────────────

/** Coffee (/coffee, /coffee/<slug>) and careers (/careers/apply) forms. */
export interface ContactEnquiry {
  kind: 'coffee' | 'apply'
  name: string
  /** "Mobile or email" */
  reply: string
  timing: Timing
  notes?: string
  /** Advisor slug, e.g. 'assuredbyshearn'. The server looks up the name and email. */
  advisor?: string
  /** Coffee goal from /coffee/<goal> */
  topic?: CoffeeTopic
  consent: true
}

/** Corporate event form (/events/enquiry). */
export interface EventEnquiry {
  kind: 'event'
  /** Company */
  org: string
  /** Contact name */
  who: string
  /** Work email */
  email: string
  eventType: EventFormat
  /** Estimated attendance */
  size?: string
  /** Preferred date */
  date?: string
  /** Venue or special requests */
  more?: string
  consent: true
}

export type EnquiryPayload = ContactEnquiry | EventEnquiry

export interface EnquiryResult {
  ok: boolean
  /** A message to show in the form's .note / #draft area. */
  error?: string
  /** The payload field the error is about, when the server names one. */
  field?: string
}

// ── reCAPTCHA v3 ──────────────────────────────────────────────────────────────

interface Grecaptcha {
  ready(callback: () => void): void
  execute(siteKey: string, options: { action: string }): PromiseLike<string>
}

const RECAPTCHA_SRC = 'https://www.google.com/recaptcha/api.js?render='
const RECAPTCHA_ACTION = 'contact_form'
const LOAD_TIMEOUT_MS = 15_000
const EXECUTE_TIMEOUT_MS = 15_000

const MESSAGES = {
  recaptcha:
    'We couldn’t run our spam check, so nothing was sent. Check your connection and any content blocker, then try again, or email info@spartansadvisors.com.',
  network:
    'We couldn’t reach our server, so nothing was sent. Check your connection and try again, or email info@spartansadvisors.com.',
  server:
    'Something went wrong and your message wasn’t sent. Please try again, or email info@spartansadvisors.com.',
}

let loading: Promise<Grecaptcha> | null = null

const siteKey = () => process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? ''
const currentGrecaptcha = () => (window as unknown as { grecaptcha?: Grecaptcha }).grecaptcha

function withTimeout<T>(promise: PromiseLike<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms)
    Promise.resolve(promise).then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        window.clearTimeout(timer)
        reject(error)
      },
    )
  })
}

/** Adds the reCAPTCHA script once and resolves when grecaptcha is ready. Retries after a failure. */
function loadRecaptcha(key: string): Promise<Grecaptcha> {
  if (loading) return loading
  let created: HTMLScriptElement | null = null
  const attempt = new Promise<Grecaptcha>((resolve, reject) => {
    const whenReady = () => {
      const grecaptcha = currentGrecaptcha()
      if (typeof grecaptcha?.ready !== 'function') {
        reject(new Error('reCAPTCHA did not initialise'))
        return
      }
      grecaptcha.ready(() => resolve(grecaptcha))
    }
    // Already on the page (loaded by another form)?
    if (typeof currentGrecaptcha()?.ready === 'function') {
      whenReady()
      return
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src^="${RECAPTCHA_SRC}"]`)
    if (!script) {
      script = created = document.createElement('script')
      script.src = RECAPTCHA_SRC + encodeURIComponent(key)
      script.async = true
      document.head.appendChild(script)
    }
    script.addEventListener('load', whenReady, { once: true })
    script.addEventListener('error', () => reject(new Error('reCAPTCHA failed to load')), {
      once: true,
    })
  })
  loading = withTimeout(attempt, LOAD_TIMEOUT_MS, 'reCAPTCHA timed out').catch((error: unknown) => {
    // Let the next submit try again with a fresh script.
    loading = null
    created?.remove()
    throw error
  })
  return loading
}

/** Starts loading reCAPTCHA early (e.g. when a form gets focus) so the submit is quicker. */
export function preloadRecaptcha(): void {
  const key = siteKey()
  if (typeof window === 'undefined' || !key) return
  loadRecaptcha(key).catch(() => {
    // sendEnquiry reports the problem if it is still there on submit.
  })
}

async function getRecaptchaToken(): Promise<string> {
  const key = siteKey()
  if (!key) throw new Error('NEXT_PUBLIC_RECAPTCHA_SITE_KEY is not set')
  const grecaptcha = await loadRecaptcha(key)
  const token = await withTimeout(
    grecaptcha.execute(key, { action: RECAPTCHA_ACTION }),
    EXECUTE_TIMEOUT_MS,
    'reCAPTCHA timed out',
  )
  if (!token) throw new Error('reCAPTCHA returned no token')
  return token
}

// ── Submit ────────────────────────────────────────────────────────────────────

/**
 * Sends a kit form to /api/enquiry with a fresh reCAPTCHA token.
 * Resolves to { ok: true } when the enquiry was emailed, otherwise { ok: false, error, field? }.
 */
export async function sendEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  if (typeof window === 'undefined') return { ok: false, error: MESSAGES.server }

  let recaptchaToken: string
  try {
    recaptchaToken = await getRecaptchaToken()
  } catch {
    return { ok: false, error: MESSAGES.recaptcha }
  }

  let response: Response
  try {
    response = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, recaptchaToken }),
    })
  } catch {
    return { ok: false, error: MESSAGES.network }
  }

  const data = (await response.json().catch(() => null)) as {
    success?: boolean
    error?: string
    field?: string
  } | null
  if (response.ok && data?.success) return { ok: true }
  return {
    ok: false,
    error: typeof data?.error === 'string' && data.error ? data.error : MESSAGES.server,
    ...(typeof data?.field === 'string' ? { field: data.field } : {}),
  }
}
