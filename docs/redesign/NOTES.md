# Redesign: deferred issues

These were found during the redesign assessment on 2026-12-15. The owner asked for them to be fixed later, so they are recorded here rather than worked on now. Unless a section says otherwise, each one exists on the live site today and is independent of the redesign.

## Link previews and SEO
- `metadataBase` in `app/layout.tsx` is `https://spartans-advisor.vercel.app`. Link previews and OG URLs therefore point at the Vercel domain instead of `https://www.spartansadvisors.com`.
- A page-level `openGraph` replaces the root object entirely. Pages that set their own drop `og:site_name`, `og:locale` and `og:type`.
- There is no `sitemap.xml` or `robots.txt` (both return 404).
- There are no OG images and no JSON-LD.
- `/pdpa` and `/terms` have doubled titles.

## Old URLs
These return 404 and should be redirected with 308s in `next.config`:
- Old WordPress partner pages (from git history `236f88f:app/partners/page.tsx`): `/powerhousektv/`, `/theweekendflorist/`, `/6days/`, `/abundance/`, `/the-automotive-guys/` and `/for-kanso/`. Redirect them to `/partners`.
- `/termsofuse/`: redirect to `/terms`.
- `/career/`: redirect to `/careers`.
- Old WordPress advisor pages, possibly at `/assuredby<name>/`. Check Search Console.

There is also a wrong redirect: `/advisors/<slug>` sends visitors to `/partners`. It should go to `/team` (the old placeholder slugs were hyphenated, e.g. `dovanson-quah`).

Links to `/#contact` cannot be redirected on the server. The new home needs a client-side handler for them.

## Business details to confirm
- **Legal entity:** the disclosure says "SP-DOVANSON is an Authorised Representative of AIA", but the PDPA and Terms pages say "SP-ARTANS-WIN". The disclosure also embeds "© 2020".
- **Office address:** there are three versions.
  - Kit: "AIA Tampines, 3 Tampines Grande, Singapore 528799".
  - Old footer: "Level 1".
  - PDPA page: "#03-69".
- **Placeholder phone numbers on the old site:**
  - `+65 1234 5678` in `components/Footer.tsx` and `components/ContactUs.tsx`.
  - `tel:+6500000000` in `components/ContactUsSection.tsx`.
- **iSPARTANS:** real App Store and Google Play links are needed. The old page used `href="#"`.

## Content and data
- **Testimonials link to advisors by a string.** They use `advisorSlug`, and the Studio dropdown `ADVISOR_OPTIONS` in `testimonialType.ts` is hard-coded. A new advisor added in Sanity will not appear in that dropdown. The fix is an `advisor` reference field, backfilled from `advisorSlug`.
- The testimonial Studio preview maps stale hyphenated slugs (`testimonialType.ts`).
- **The Sanity dataset is public.**
  - Unapproved testimonials (name, quote and rating) and all uploaded images can be read through the API.
  - The site only renders `approved == true`, which the owner accepted.
  - Options for later: a private dataset with a read token, or creating submissions as drafts.
- **Seed scripts are not safe to re-run.** `scripts/seed-*.mjs` use `createOrReplace` with fixed IDs, so re-running them overwrites editor changes such as approvals and edits.
- **New schema fields need a Studio deploy.** Editors only see the new advisor, partner and event fields after `sanity deploy` from `studio-spartans-advisors/studio`.
- **Some kit copy still needs confirming:**
  - the "ARCHE" learning programme name
  - the "Themisyra" unit name in an advisor story
  - partner offer wording that differs from the Sanity offers

## Performance and assets
- **Kit images total about 12.4 MB.**
  - Re-encoding them at identical pixel dimensions would bring them to about 1.8 MB. This needs designer approval.
  - Only the top row of `formation.png` is used.
- **Phones are untested.**
  - Home renders 73,500 particles; tablets and landscape phones get the desktop count.
  - `/about` runs two WebGL contexts plus a 2D canvas animation.
  - A lighter mobile mode may be needed after testing on real devices.
- **Fonts.** The kit uses the Apple system fonts (Helvetica Neue, Iowan Old Style). Windows and Android fall back to Arial and Times New Roman. The owner accepted this.
- **Unused files.** About 20 MB of images in `public/` are unused (`s.png`, `shield*.{jpg,png,jpeg}`, `spartans.png`, `vision.jpg`). The dependencies `simple-icons` and `@tailwindcss/cli` are unused.

## Environment and deployment
- The Vercel Preview environment needs the same secrets as Production:
  - EmailJS: `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_SERVICE_ID` and `EMAILJS_TEMPLATE_ID`.
  - reCAPTCHA: `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` and `RECAPTCHA_SECRET_KEY`.
  - Sanity: `SANITY_WRITE_TOKEN`.
- The reCAPTCHA keys must allow the preview domain.
- The Sanity project id, dataset and API version are hard-coded in several places.

## Found during the build (2026-12-28)
- **Enquiry emails are untested end to end.** No real email was sent during the build.
  - The EmailJS template must cope with an empty `{{email}}` (it may be the Reply-To) when a visitor leaves only a mobile number, and it must render a multi-line `{{message}}`.
  - Send one real test enquiry from the preview once its env vars are set.
- **No rate limiting on `/api/enquiry`.** This matches `/api/contact`; reCAPTCHA v3 at score 0.5 is the only spam control.
- **Footer.**
  - The kit footnote's second span ("Design preview · For review only") now carries the old footer's "Permit No: CC-MH-176-2020". The owner should confirm the wording and placement.
  - The copyright year is computed at render time, so fully static pages show the build year until the next deploy.
- **`components.json`** (shadcn CLI config) still points at the deleted `app/globals.css`. It matters only if someone runs the shadcn CLI.

## Already fixed elsewhere
- The `/articles` sticky filter bar never stuck: an `overflow-x-hidden` wrapper made it a scroll container. The redesign replaces this page.
