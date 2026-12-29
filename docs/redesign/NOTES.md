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
- **No rate limiting on `/api/enquiry`** (or `/api/testimonials`). reCAPTCHA v3 at score 0.5 is the only spam control. The old unvalidated `/api/contact` route has been removed.
- **Footer.**
  - The kit footnote's second span ("Design preview · For review only") now carries the old footer's "Permit No: CC-MH-176-2020". The owner should confirm the wording and placement.
  - The copyright year is computed at render time, so fully static pages show the build year until the next deploy.
- **`components.json`** has been deleted with the other dead old-site components.

## Found in the integration review (2026-12-28)
- **Page CSS preload warnings.** Next preloads each route's CSS when it prefetches that route. Chrome then logs "preloaded but not used" (5–7 stylesheets and up to 13 console warnings per page), and 5–9 KB per page is fetched early. This is harmless, so it was accepted for the preview. The options are to move small route CSS into `app/kit/site.css`, or to inline it.
- **Next 16.2 cached-hash leak.** Client navigations can reuse an earlier canonical URL, including its hash. The engines work around it with `requestedHash()` (`lib/kit/engine/dom.js`) and the click recorder (`runtime.js`). Re-check after a Next upgrade, and drop the workaround once Next fixes it.
- **`/articles` prefetches every article as rows scroll into view**: about 230 RSC requests and 360 KB, nearly half of a phone visit's transfer. This is Next's default. Setting `prefetch={false}` on catalogue rows would save data at the cost of slower article opens.
- **404s under `/articles/` and `/advisor/`** mark "Articles" and "Our team" as the current nav item (`currentNavHref` in `components/kit/Header.tsx`). This is harmless.
- **The robots meta on 404 shells** conflicts: the root metadata and the not-found page both emit one. Look at this with the SEO work.
- **SEO on the new routes.** `/coffee`, `/coffee/<slug>`, `/careers/apply`, `/community` and `/events/enquiry` reuse the root description and have no canonical. This is part of the deferred SEO work.
- **Copy for the owner to confirm:**
  - **ARCHE vs ADAPT:** `/careers` now shows both programme names ("ARCHE learning programme" in the band, "ADAPT Programme" in a testimonial).
  - **Home reviews:** "1,000+ families served" and the "Verified client review" caption are carried over from the old site.
  - **The MDRT/COT awards block** from the old home page was not carried over.
  - **iSPARTANS:**
    - "health" in the lead: the directory lists no Health partners.
    - "Show your membership before you pay": only one partner uses that redemption method.
    - "Exclusive access / Active member".
    - "Free to join for existing clients".
  - **Former advisors' endorsements:** two are approved as client testimonials on Dovanson's profile, so they count in "53 verified testimonials", while `/careers` calls the same people former advisors. The options are to unapprove them, or to add a `relationship` field and leave colleagues out of the client list and count.
  - **"No testimonials yet"** appears on four profiles (Wei Hao, Xxia, Venice, Matthias), while the home reviews name those advisors. This is pre-existing.
  - **Advisor names in reviews:** some captions spell names differently ("Stacy" vs "Stacey"), and some name people who are not on the roster (Irshad, Baohui, Cindy). They are verbatim Facebook content.
- **The Automotive Guys' "Website" link is dead (404).** Fix it in Sanity: update or remove the link.

## Decisions made in the review fixes (2026-12-29)
- **Journey-stop history.** The kit sets `history.scrollRestoration='manual'` for the whole site. The port sets it only on journey-stop entries (`/#home`, `/#framework`, `/#goals`, `/#portal`), so Back and Forward land on the stop. Every other entry keeps `'auto'`, so Back to `/` with no hash restores the visitor's scroll, where the kit returns to stop 0.
- **The `/#goals` hard load** could land on stop 7 or later. This is in the kit too: Chrome scrolls to the `id="goals"` tab rail. `home.js` `holdStopWhileLoading` holds the stop until one frame after the load event, and any wheel, touch, key or pointer input ends the hold.
- **A link to the page you are on** scrolls to the top instantly and focuses `<main>`, as the kit's `render()` does. It does not re-render the page, so tab choices, filters and typed input survive. A link with no query counts as the page you are on even when the address carries one, such as `?fbclid=` or `?utm_source=`. The query is then dropped with `history.replaceState`, which adds no history entry. `/events/enquiry` is the exception, because its `?format=` picks the form's preset. While a navigation to another page is still loading, `next/link` keeps the click, so it still cancels that navigation. In that case, and for own-page clicks in the 15 s after it, the query stays in the address.
- **Arrival focus.** After a link click to a URL whose hash names an element inside `<main>` (outside `#journey`), that element gets focus, with `tabindex=-1` added when needed. On Back and Forward, the target gets focus only if it is in view once scroll is restored; otherwise `<main>` does, and focus is never left on `<body>`. Accepted: Back to an advisor entry with a section hash (for example `#profile`, from "Full profile") lands on that section, not where the visitor had scrolled. Chrome's own fragment scroll wins over the restored scroll after some pages, such as those with forms. The site behaved the same before the redesign, and working around it reliably was not possible without fragile hacks.
- **Home reviews clamp.** The reviews rail is as tall as its tallest card, so long quotes are clamped, and each quote the clamp actually cuts gets a Read more / Show less toggle. The line counts are tuned per width, each counting the quote mark's line: 8 up to 760px and 6 up to 1699px. Above 760px the short pull quotes (160 characters or fewer) are not clamped; in their larger type they are the floor for the rail height. From 1700px nothing is clamped, because there the pull quotes are as tall as the longest reviews and clamping the longer reviews would not lower the rail. A quote the clamp would cut by a single line is shown whole instead of getting a toggle. Without JavaScript the quotes stay clamped, though the full text is still in the DOM. The cards are excluded from scroll anchoring (`overflow-anchor: none`), so opening or closing a quote never moves the page.
- **The `/events` empty state** shows "See event stories" instead of "See past events" while there are no past events.

## Small follow-ups from the review fixes
- **404 nav state** (a11y-7): `app/not-found.tsx` could render a marker, such as `data-not-found`, so `Header` and `RouteEffects` skip `currentNavHref` on 404s.
- **Typography:** advisor bios still use straight apostrophes. `smartQuotes()` in `components/kit/advisor/AdvisorProfile.tsx` could also be applied to the bios.
- **Testimonial form:**
  - A photo that cannot be read shows the generic "Something went wrong". A specific message needs owner-approved copy.
  - Field errors sit below the submit button, so at 1440 the message can be off screen while its field has focus.
- **Read-only display stars** (`.adv-starsOff`) are about 2:1 contrast. They are `aria-hidden` inside a labelled `role=img`.
- **Kicker-styled labels** come out uppercase in accessible names because of `text-transform`; for example, the careers region reads "OUR CULTURE".
- **SEO** (deferred): `/ispartans` keeps the title "iSPARTANS Rewards App", and `/events/enquiry` has no description of its own.
- **Back or Forward to a page restored mid-scroll** puts focus on `<main>`, so the next Tab goes to the top of the page. This was already the case before the redesign fixes.
- **Next's navigate reducer** crashes on a malformed percent-escape in a pushed hash. No link on the site produces one.

## Already fixed elsewhere
- The `/articles` sticky filter bar never stuck: an `overflow-x-hidden` wrapper made it a scroll container. The redesign replaces this page.
