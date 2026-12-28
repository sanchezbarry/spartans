/**
 * The notice Google requires when the reCAPTCHA badge is hidden. Render it inside each kit
 * form, e.g. after the submit button's own `.note`. Works in server and client components.
 */

// The kit resets links to inherit their colour with no underline; keep these two recognisable.
const LINK_STYLE = { textDecoration: 'underline', textUnderlineOffset: '0.18em' } as const

export function RecaptchaNotice({ className }: { className?: string }) {
  return (
    <p className={className ? `note ${className}` : 'note'}>
      This site is protected by reCAPTCHA and the Google{' '}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener" style={LINK_STYLE}>
        Privacy Policy
      </a>{' '}
      and{' '}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener" style={LINK_STYLE}>
        Terms of Service
      </a>{' '}
      apply.
    </p>
  )
}

export default RecaptchaNotice
