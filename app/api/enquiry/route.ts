/**
 * POST /api/enquiry: every kit form (coffee, careers, corporate events) posts here.
 *
 * Body (JSON): { kind: 'coffee' | 'apply' | 'event', ...fields, consent: true, recaptchaToken }
 * (see EnquiryPayload in lib/kit/enquiry.ts). Fields are validated per kind with the kit forms'
 * maxlengths, reCAPTCHA v3 is verified as the old /api/contact route did (action 'contact_form',
 * score >= 0.5), and the enquiry is emailed through EmailJS with the existing template params
 * { name, email, phone, message }. The message follows the kit's mail-draft subject and body.
 *
 * Responses: 200 { success: true } | 4xx/5xx { error, field? }.
 */
import emailjs from '@emailjs/nodejs'
import { NextRequest } from 'next/server'

import { getAdvisorContact } from '@/lib/kit/data'
import {
  COFFEE_TOPICS,
  ENQUIRY_KINDS,
  ENQUIRY_LIMITS,
  EVENT_FORMATS,
  TIMING_OPTIONS,
  type EnquiryKind,
} from '@/lib/kit/enquiry'

const RECAPTCHA_SCORE_THRESHOLD = 0.5
const MAX_BODY_BYTES = 16 * 1024
const MAX_TOKEN_LENGTH = 4096
const ADVISOR_SLUG = /^[a-z0-9][a-z0-9-]{0,95}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Drops control characters other than tab and newline. */
const stripControl = (text: string) =>
  Array.from(text)
    .filter((char) => {
      const code = char.charCodeAt(0)
      return code === 9 || code === 10 || (code >= 32 && code !== 127)
    })
    .join('')

type Body = Record<string, unknown>

interface ContactFields {
  kind: 'coffee' | 'apply'
  name: string
  reply: string
  timing: string
  notes: string
  advisorSlug: string
  topic: string
}

interface EventFields {
  kind: 'event'
  org: string
  who: string
  email: string
  eventType: string
  size: string
  date: string
  more: string
}

class FieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
  }
}

const json = (body: object, status = 200) => Response.json(body, { status })

// ── Validation ────────────────────────────────────────────────────────────────

/** A trimmed string field. Single-line fields have whitespace runs collapsed to one space. */
function readText(
  body: Body,
  field: string,
  options: { max: number; label: string; required?: string; multiline?: boolean },
): string {
  const raw = body[field]
  if (raw !== undefined && raw !== null && typeof raw !== 'string') {
    throw new FieldError(field, `Please check ${options.label} and try again.`)
  }
  let value = stripControl((raw ?? '').replace(/\r\n?/g, '\n'))
  value = options.multiline ? value.replace(/[ \t]+$/gm, '').trim() : value.replace(/\s+/g, ' ').trim()
  if (!value && options.required) throw new FieldError(field, options.required)
  if (value.length > options.max) {
    throw new FieldError(field, `Please keep ${options.label} under ${options.max} characters.`)
  }
  return value
}

/** One of a fixed list of options (case-insensitive), returned in its canonical form. */
function readChoice(body: Body, field: string, options: readonly string[], message: string): string {
  const raw = body[field]
  const value = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  const match = options.find((option) => option.toLowerCase() === value)
  if (!match) throw new FieldError(field, message)
  return match
}

function readContact(body: Body, kind: 'coffee' | 'apply'): ContactFields {
  const name = readText(body, 'name', {
    max: ENQUIRY_LIMITS.name,
    label: 'your name',
    required: 'Please enter your name.',
  })
  const reply = readText(body, 'reply', {
    max: ENQUIRY_LIMITS.reply,
    label: 'your mobile or email',
    required: 'Please tell us how to reach you: a mobile number or an email address.',
  })
  const timing = readChoice(body, 'timing', TIMING_OPTIONS, 'Please choose when works for you.')
  const notes = readText(body, 'notes', {
    max: ENQUIRY_LIMITS.notes,
    label: 'your message',
    multiline: true,
  })

  const advisorSlug = readText(body, 'advisor', { max: 96, label: 'the advisor' })
  if (advisorSlug && !ADVISOR_SLUG.test(advisorSlug)) {
    throw new FieldError('advisor', 'We couldn’t find that advisor. Please choose another advisor.')
  }

  // A /coffee/<goal> topic: the goal key ('home') or its label ('Buying a home').
  const topicInput = readText(body, 'topic', { max: 60, label: 'the topic' }).toLowerCase()
  let topic = ''
  if (topicInput) {
    const entry = Object.entries(COFFEE_TOPICS).find(
      ([key, label]) => key === topicInput || label.toLowerCase() === topicInput,
    )
    if (!entry) throw new FieldError('topic', 'Please choose a topic from the list.')
    topic = entry[1]
  }

  return { kind, name, reply, timing, notes, advisorSlug, topic }
}

function readEvent(body: Body): EventFields {
  const org = readText(body, 'org', {
    max: ENQUIRY_LIMITS.org,
    label: 'the company name',
    required: 'Please enter your company name.',
  })
  const who = readText(body, 'who', {
    max: ENQUIRY_LIMITS.who,
    label: 'your name',
    required: 'Please enter your name.',
  })
  const email = readText(body, 'email', {
    max: ENQUIRY_LIMITS.email,
    label: 'your work email',
    required: 'Please enter your work email.',
  })
  if (!EMAIL.test(email)) throw new FieldError('email', 'Please enter a valid work email.')
  const eventType = readChoice(body, 'eventType', EVENT_FORMATS, 'Please choose an event type.')
  const size = readText(body, 'size', { max: ENQUIRY_LIMITS.size, label: 'the attendance' })
  const date = readText(body, 'date', { max: ENQUIRY_LIMITS.date, label: 'the preferred date' })
  const more = readText(body, 'more', {
    max: ENQUIRY_LIMITS.more,
    label: 'your requests',
    multiline: true,
  })
  return { kind: 'event', org, who, email, eventType, size, date, more }
}

// ── reCAPTCHA (same check as the old, now removed, /api/contact route) ────────

async function verifyRecaptcha(token: string) {
  const params = new URLSearchParams({
    secret: process.env.RECAPTCHA_SECRET_KEY!,
    response: token,
  })

  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
    signal: AbortSignal.timeout(10_000),
  })

  const data = await res.json()

  return (
    data.success === true &&
    data.action === 'contact_form' &&
    data.score >= RECAPTCHA_SCORE_THRESHOLD
  )
}

// ── Email (kit app.js:137-138 and 203) ────────────────────────────────────────

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function contactMessage(
  fields: ContactFields,
  advisor: { name: string; email?: string } | null,
): { subject: string; body: string } {
  const subject =
    fields.kind === 'apply'
      ? 'a career conversation'
      : `coffee with ${advisor?.name || 'a SPARTANS advisor'}`
  const body = [
    'Hello SPARTANS,',
    '',
    `I’m ${fields.name}. I’d like to arrange ${subject}.`,
    `My preferred time is ${fields.timing}.`,
    ...(fields.notes ? [fields.notes] : []),
    `Please contact me at ${fields.reply}.`,
    'I consent to being contacted about this request.',
  ].join('\n')
  return { subject: capitalise(subject), body }
}

function eventMessage(fields: EventFields): { subject: string; body: string } {
  const subject = `Corporate event enquiry · ${fields.org} · ${fields.eventType}`
  const body = [
    'Hello SPARTANS,',
    '',
    `I’m ${fields.who} from ${fields.org}. We’d like to discuss an event for our team.`,
    '',
    fields.eventType,
    `Estimated attendance — ${fields.size || 'To be confirmed'}`,
    `Preferred date — ${fields.date || 'Flexible'}`,
    ...(fields.more ? [fields.more] : []),
    '',
    `Please contact me at ${fields.email} about this event.`,
    '',
    'Thank you,',
    fields.who,
  ].join('\n')
  return { subject, body }
}

const FORM_NAMES: Record<EnquiryKind, string> = {
  coffee: 'Coffee enquiry',
  apply: 'Careers enquiry',
  event: 'Corporate event enquiry',
}

// ── Handler ───────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  // Parse
  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) return json({ error: 'This enquiry is too long.' }, 413)
  let body: Body
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) return json({ error: 'This enquiry is too long.' }, 413)
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    body = parsed as Body
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  // Validate
  const kind = body.kind
  if (typeof kind !== 'string' || !(ENQUIRY_KINDS as readonly string[]).includes(kind)) {
    return json({ error: 'Unknown enquiry type.', field: 'kind' }, 400)
  }
  let fields: ContactFields | EventFields
  try {
    fields = kind === 'event' ? readEvent(body) : readContact(body, kind as 'coffee' | 'apply')
  } catch (error) {
    if (error instanceof FieldError) return json({ error: error.message, field: error.field }, 400)
    throw error
  }
  if (body.consent !== true) {
    return json({ error: 'Please agree to be contacted about this request.', field: 'consent' }, 400)
  }

  // Server configuration (checked before reCAPTCHA so a misconfigured deploy fails clearly)
  const { EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID } = process.env
  if (
    !process.env.RECAPTCHA_SECRET_KEY ||
    !EMAILJS_PUBLIC_KEY ||
    !EMAILJS_PRIVATE_KEY ||
    !EMAILJS_SERVICE_ID ||
    !EMAILJS_TEMPLATE_ID
  ) {
    console.error('[enquiry] Missing RECAPTCHA_SECRET_KEY or EMAILJS_* environment variables.')
    return json({ error: 'Enquiries are temporarily unavailable. Please email info@spartansadvisors.com.' }, 500)
  }

  // reCAPTCHA
  const token = body.recaptchaToken
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_LENGTH) {
    return json({ error: 'reCAPTCHA verification failed.' }, 400)
  }
  try {
    if (!(await verifyRecaptcha(token))) {
      return json({ error: 'reCAPTCHA verification failed.' }, 400)
    }
  } catch (error) {
    console.error('[enquiry] reCAPTCHA verification request failed:', error)
    return json({ error: 'We couldn’t verify your request. Please try again in a moment.' }, 502)
  }

  // Advisor details come from Sanity, never from the client.
  let advisor: { name: string; email?: string } | null = null
  let advisorNote = ''
  if (fields.kind !== 'event' && fields.advisorSlug) {
    try {
      advisor = await getAdvisorContact(fields.advisorSlug)
    } catch (error) {
      console.error('[enquiry] Advisor lookup failed:', error)
      advisorNote = `Advisor requested: ${fields.advisorSlug} (details could not be looked up)`
    }
    if (!advisor && !advisorNote) {
      return json(
        { error: 'We couldn’t find that advisor. Please choose another advisor.', field: 'advisor' },
        400,
      )
    }
    if (advisor) {
      advisorNote = `Advisor requested: ${advisor.name} (${advisor.email ?? 'no email on file'})`
    }
  }

  // Compose
  const { subject, body: letter } =
    fields.kind === 'event' ? eventMessage(fields) : contactMessage(fields, advisor)
  const details = [
    `Form: ${FORM_NAMES[fields.kind]}`,
    ...(advisorNote ? [advisorNote] : []),
    ...(fields.kind !== 'event' && fields.topic ? [`Topic: ${fields.topic}`] : []),
  ]
  const message = [`Subject: ${subject}`, '', letter, '', '—', ...details].join('\n')

  const replyIsEmail = fields.kind !== 'event' && EMAIL.test(fields.reply)
  const templateParams =
    fields.kind === 'event'
      ? { name: `${fields.who} (${fields.org})`, email: fields.email, phone: 'Not provided', message }
      : {
          name: fields.name,
          email: replyIsEmail ? fields.reply : '',
          phone: replyIsEmail ? 'Not provided' : fields.reply,
          message,
        }

  // Send
  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, {
      publicKey: EMAILJS_PUBLIC_KEY,
      privateKey: EMAILJS_PRIVATE_KEY,
    })
  } catch (error) {
    console.error('[enquiry] EmailJS send failed:', error)
    return json({ error: 'Failed to send email.' }, 500)
  }

  return json({ success: true })
}
