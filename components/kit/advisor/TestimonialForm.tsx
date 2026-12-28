'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

type Status = 'idle' | 'sending' | 'success' | 'error'

interface Props {
  advisorSlug: string
  advisorName: string
}

/** Same client-side compression as components/TestimonialForm.tsx: longest side 800 px, JPEG 0.75. */
async function compressImage(file: File, maxPx = 800, quality = 0.75): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height))
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const context = canvas.getContext('2d')
      if (!context) {
        reject(new Error('Compression failed'))
        return
      }
      context.drawImage(img, 0, 0, w, h)
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Compression failed'))), 'image/jpeg', quality)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read the photo'))
    }
    img.src = url
  })
}

const STARS = [1, 2, 3, 4, 5]

/**
 * The advisor testimonial form, rebuilt in the kit's form language (.contact form). Same
 * fields, validation, photo compression and multipart POST to /api/testimonials as
 * components/TestimonialForm.tsx. Submissions are stored unapproved and reviewed before they
 * can appear on the page.
 */
export default function TestimonialForm({ advisorSlug, advisorName }: Props) {
  const [clientName, setClientName] = useState('')
  const [clientTitle, setClientTitle] = useState('')
  const [heading, setHeading] = useState('')
  const [quote, setQuote] = useState('')
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const quoteRef = useRef<HTMLTextAreaElement>(null)
  const thanksRef = useRef<HTMLDivElement>(null)

  // Release the preview's object URL when it changes or the form unmounts.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  useEffect(() => {
    if (status === 'success') thanksRef.current?.focus()
  }, [status])

  function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setPhoto(file)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  function removePhoto() {
    setPhoto(null)
    setPreview(null)
    if (fileRef.current) {
      fileRef.current.value = ''
      fileRef.current.focus()
    }
  }

  function fail(text: string, field?: HTMLInputElement | HTMLTextAreaElement | null) {
    setStatus('error')
    setMessage(text)
    field?.focus()
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const name = clientName.trim()
    const text = quote.trim()
    if (!name) return fail('Please enter your name.', nameRef.current)
    if (!text) return fail('Your testimonial cannot be blank.', quoteRef.current)

    setStatus('sending')
    setMessage('')
    try {
      const formData = new FormData()
      formData.append('advisorSlug', advisorSlug)
      formData.append('clientName', name)
      formData.append('clientTitle', clientTitle.trim())
      formData.append('heading', heading.trim())
      formData.append('quote', text)
      if (rating) formData.append('rating', String(rating))
      if (photo) formData.append('photo', await compressImage(photo), 'photo.jpg')

      const res = await fetch('/api/testimonials', { method: 'POST', body: formData })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setStatus('success')
      setClientName('')
      setClientTitle('')
      setHeading('')
      setQuote('')
      setRating(0)
      setPhoto(null)
      setPreview(null)
    } catch {
      fail('Something went wrong. Please try again.')
    }
  }

  if (status === 'success') {
    return (
      <div className="adv-thanks" role="status" tabIndex={-1} ref={thanksRef}>
        <span className="kicker">Thank you</span>
        <h3>Your testimonial is in.</h3>
        <p>Your testimonial for {advisorName} has been submitted and is pending review.</p>
      </div>
    )
  }

  const sending = status === 'sending'
  const shown = hovered || rating

  return (
    <form
      className="adv-form"
      onSubmit={onSubmit}
      onInput={() => status === 'error' && setStatus('idle')}
      aria-busy={sending}
    >
      <label>
        Your full name
        <input
          ref={nameRef}
          name="clientName"
          required
          autoComplete="name"
          placeholder="Jane Doe"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />
      </label>
      <label>
        <span>Job title or occupation <span className="adv-opt">(optional)</span></span>
        <input
          name="clientTitle"
          autoComplete="organization-title"
          placeholder="e.g. Software Engineer"
          value={clientTitle}
          onChange={(e) => setClientTitle(e.target.value)}
        />
      </label>
      <label>
        <span>Heading <span className="adv-opt">(optional)</span></span>
        <input
          name="heading"
          placeholder="e.g. Life-changing advice"
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
        />
      </label>
      <label>
        Your testimonial
        <textarea
          ref={quoteRef}
          name="quote"
          required
          rows={5}
          placeholder={`Share your experience with ${advisorName}…`}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
        />
      </label>
      <fieldset className="adv-rating">
        <legend>Rating <span className="adv-opt">(optional)</span></legend>
        <div className="adv-starPick" onMouseLeave={() => setHovered(0)}>
          {STARS.map((n) => (
            <label key={n} className={shown >= n ? 'on' : undefined} onMouseEnter={() => setHovered(n)}>
              <input
                className="adv-sr"
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
              />
              <span aria-hidden="true">★</span>
              <span className="adv-sr">{n} star{n === 1 ? '' : 's'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="adv-photo">
        <label>
          <span>Photo <span className="adv-opt">(optional)</span></span>
          <input
            ref={fileRef}
            type="file"
            name="photo"
            accept="image/*"
            aria-describedby="adv-photoHint"
            onChange={onPhoto}
          />
        </label>
        <p className="note" id="adv-photoHint">JPG, PNG or WebP. Will be compressed automatically.</p>
        {preview ? (
          <div className="adv-preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img src={preview} alt="Preview of your photo" />
            <button type="button" className="under" onClick={removePhoto}>Remove photo</button>
          </div>
        ) : null}
      </div>
      <button className="primary" type="submit" disabled={sending}>
        {sending ? 'Submitting…' : 'Submit testimonial'}
      </button>
      <p className="note">Submissions are reviewed before publishing.</p>
      <div className="adv-formStatus" aria-live="polite">
        {status === 'error' ? <p role="alert">{message}</p> : null}
      </div>
    </form>
  )
}
