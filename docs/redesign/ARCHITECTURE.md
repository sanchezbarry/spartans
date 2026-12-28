# Redesign: porting the SPARTANS Designer Kit

**Goal:** apply the designer kit's design exactly to the real site, while keeping Next.js 16, Sanity and Vercel and every editor workflow.

**Branch:** `redesign`. Production (`main`) is untouched until a single switch-over at the end. Internal review happens on the branch's Vercel preview URL.

**Source of truth:** `../SPARTANS-Designer-Kit/Source/`, a sibling of this repo.
- It is read-only: never edit it and never run its `build.py`.
- `SPARTANS-Formation.html` is a byte-identical build of `Source/`.
- `SPARTANS-Motion.mp4` is older than the final source. Do not use it as a reference.

## Principles

1. **Same markup.** Server-render the same element tree, tag names, class names, ids and ARIA attribute values that the kit's `app.js` and `story.js` templates produce. The kit CSS styles by element, id, class and ARIA value (`[aria-current=true]`, `[aria-current=page]`, `[aria-pressed=true]`), so every one of these must match.
2. **Same CSS.** The kit stylesheets are copied verbatim into `app/kit/`. Every edit to those copies is logged in `app/kit/EDITS.md`.
3. **Same behaviour.** The kit's JS is ported almost verbatim into ES modules under `lib/kit/engine/`. Pages call its mount functions from client components through `useKitMount`.
4. **Real routes instead of hash routes.** See the route map.
5. **Content.** Posts, partners, events, testimonials and advisors come from Sanity. Advisors move into Sanity as part of this work. Page copy stays in code, per the owner.
6. **No Tailwind in new code.** New UI (pages the kit never designed) is written in plain CSS in the kit's visual language: tokens and patterns from `main.css`. Tailwind preflight is not loaded, because it would change the kit's rendering.

## Route map

| Kit hash route | Real route | Notes |
|---|---|---|
| `#home` | `/` | |
| `#portal`, `#framework`, `#goals` | `/#portal`, `/#framework`, `/#goals` | In-page journey stops 10, 1 and 6. Handled by the home engine (`goToScene`). |
| `#about` | `/about` | New URL |
| `#team` | `/team` | Shows the first advisor in roster order, like the kit |
| `#team/<short>` | `/advisor/<slug>` | Existing live URLs, e.g. `/advisor/assuredbydovanson`. Kit view on top, then the full profile below, which we design. |
| `#articles` | `/articles` | The article page `/articles/[slug]` is ours to design. |
| `#events`, `#events/<year>` | `/events`, with `#y<year>` anchors | Data comes from Sanity; the kit's events are dummies. |
| `#event-enquiry/<n>` | `/events/enquiry?format=<n>` | |
| `#membership` | `/ispartans` | Existing URL |
| `#partners` | `/partners` | Existing URL |
| `#careers` | `/careers` | |
| `#apply` | `/careers/apply` | |
| `#coffee`, `#coffee/<advisor\|goal>` | `/coffee`, `/coffee/<slug>` | `<slug>` is an advisor slug (`assuredby…`) or one of `home`, `family`, `retirement`, `legacy` |
| `#community` | `/community` | |
| (none) | `/pdpa`, `/terms`, `not-found` | Ours to design, in the kit's language |

How to rewrite links in the kit templates:
- `href="#x"` becomes the real route, using `next/link`.
- `linkout()` links to the live site (`https://www.spartansadvisors.com/...`) become internal routes.
- External links keep `target="_blank" rel="noopener"`.

## Layout and ownership

```
app/layout.tsx            chrome: skip link, header, drawer, <main id="main" tabIndex={-1}>, footer, analytics
app/kit/main.css          verbatim kit CSS (edits logged in app/kit/EDITS.md)
app/kit/story.css         verbatim kit CSS
app/kit/site.css          shared styles for new UI, in the kit's language (plain CSS)
app/<route>/...           pages. Page-only CSS goes in app/<route>/<name>.css, imported by that page
public/kit/media/         kit images, same filenames (sparty uses the designer's sparty.webp)
components/kit/           shared React pieces: Header, Drawer, Footer, MotionToggle, RouteEffects, Invitation (kit book()), PageTitle (kit title()), forms helpers
lib/kit/engine/*.js       ported kit JS (atlas.js = motion.js, scene.js, story.js, sparty.js, runtime.js, page mounts)
lib/kit/useKitMount.ts    client hook that runs a mount function and its cleanup
lib/kit/data.ts           server-only data access (Sanity fetchers returning the shapes below)
lib/sanity.ts             client, GROQ queries and Sanity types
app/api/enquiry/route.ts  all kit forms post here (reCAPTCHA v3 + EmailJS, same env vars as the old /api/contact, which was removed in the review fixes)
```

### Kit template helpers and their React equivalents

| Kit helper | React equivalent |
|---|---|
| `art(n)` → `<img src="media/n" alt="">` | `<img src="/kit/media/n" alt="…">`. Use real alt text for content images. Sanity images use their CDN URL. Keep plain `<img>` wherever kit CSS sizes the image. |
| `button(url,label,kind='primary')` → `<a class="primary">` | `<Link className="primary">` or `<Link className="under">` |
| `linkout(url,label)` → `<a class="under" target="_blank">` | Same |
| `title(s,t,p)` | `<span className="kicker">s</span><h1>t</h1>{p && <p className="lead">p</p>}` (`components/kit/PageTitle`) |
| `book()` | `components/kit/Invitation`: `<section className="invitation">…` |
| `tabs(id,names,active)` | `<div className="tabs" id={id}>` with `<button aria-pressed data-key>` |

## Motion and the WebGL engines

- **Motion state.** `lib/kit/engine/runtime.js` is the single source of motion state:
  - It provides `initMotion()`, `isQuiet()`, `setQuiet()`, `subscribe()`, `stopShow()`, `setCancelPlayback()` and `getCancelPlayback()`.
  - It toggles `body.paused`.
  - Every "Pause motion" button is a `MotionToggle` component. It has class `motion` and renders its label from runtime state.
- **No DOM work at import.** No module may touch `window` or `document` at import time, because client components are also rendered on the server.
- **Mount functions:**
  - They query the DOM rendered by the page, start the engine, and return a cleanup function.
  - Cleanup must release everything: rAF loops, timers, listeners, observers, the GL context (`close()`), and any classes they set on shared nodes (e.g. `#header.overcopy`).
  - **Fresh canvases.** Before creating a context, a mount function swaps every `<canvas>` it uses for a fresh `cloneNode(false)` copy. React Strict Mode mounts twice, and a lost context cannot be reused: the kit then silently falls back to its 2D path.
- **What React may not touch.** React renders the markup only. Engines write to some nodes every frame (chapter panels, `.goLabel`, `#phaseText`, `.journeyFill`, `#goal`). React must not re-render those nodes or give them state-driven props.
- **Expected markup for the events year rail** (generalised from the kit's fixed years):
  - Rail: `<div class="tabs" id="years">` holding `<button aria-pressed="…" data-key="i" data-year="2026">2026</button>`, newest year first.
  - Sections: `<section class="reelYear" id="y2026">`.

## Data contracts (`lib/kit/data.ts`)

```ts
interface KitAdvisor {
  slug: string        // live URL slug, e.g. 'assuredbydovanson'
  key: string         // kit short key, e.g. 'dovanson'
  name: string        // 'Lim Shearn Chong'
  shortName: string   // kit firstName(): 'Shearn', 'Sijun', 'Wei Hao', else first word of name
  role: string        // kit role = Sanity `title`
  focus: string       // kit focus = Sanity `specialty`
  headline: string    // kit `title`, e.g. 'The strength of the team'
  story: string       // kit `story` (short)
  question: string    // kit question for this advisor
  hue: number         // kit --hue for this advisor
  order: number       // roster order: dovanson, yvonne, shearn, chermayne, alicia, janet, glenn, lucas, matthias, ryan, stacey, sijun, venice, weihao, xxia
  photo: { url: string; alt: string }
  bio: string; quote?: string; credentials: string[]
  email?: string; phone?: string; whatsapp?: string
}
```

Other fetchers:
- `getAdvisors()` and `getAdvisor(slug)`.
- `getPosts()`: the existing `POSTS_QUERY`. Newest first; the latest post is the featured one.
- `getPartners()`: adds `category: 'Health' | 'F&B' | 'Services'`.
- `getEvents()`: the extended event type.
- `getApprovedTestimonials(advisorSlug)`. Only `approved == true` documents may ever render.

## Forms

Every kit form posts JSON to `/api/enquiry` with a `kind`:
- `coffee`
- `apply`
- `event`

The route verifies reCAPTCHA v3 (action `contact_form`) and sends through EmailJS with the existing template params (`name`, `email`, `phone`, `message`).

Forms keep the kit markup and replace the "Prepare email" mail-draft flow with:
- a real submit
- a sending state
- success and error messages in the kit's `.note` / `#draft` area

Because the badge is hidden, show the reCAPTCHA notice text.

## Owner decisions (2026-12-28)

1. **Advisor profiles:** keep the WhatsApp, email and call buttons, restyled.
2. **Testimonials:**
   - Keep per-advisor testimonials (stars and counts are genuine) and the submission form, restyled.
   - Home does not show Sanity testimonials. Instead it shows the client reviews from `lib/testimonials.ts` (previously Facebook), restyled, as a new section directly below the advisor line-up (`.human`).
3. **Undesigned pages:** we design them in the kit's language.
4. **Fonts:** the kit's Apple system font stacks; no web fonts.
5. **3D:** the same 3D as the kit everywhere, with no lighter mobile mode for now.
6. **Release:** one switch-over at the end.
7. **Forms:** sent through the server (`/api/enquiry`). Pending the owner's confirmation; the alternative is the kit's mail drafts.
8. **Theme:** dark only. Remove the light/dark toggle and the old theme.
9. **Compliance:** the owner signs off. Keep the kit's copy except where it is factually wrong.
10. **iSPARTANS:** it is a launched app. Replace the kit's "wallet pass / Q2 2027 / no app to download" copy with app messaging. Keep the layout and the pass card visual.
11. **Entity name, address and phone:** later. Keep the kit text for now.
12. **Events:** the kit's events are dummies. Remove them; real events come from Sanity. Design an empty state.
13. **Drawer "For advisors" links:** keep as in the kit for now.
14. **Editable text:** leave as is; page copy stays in code.
15. **SEO and link-preview fixes:** later. See `NOTES.md`.

## Verification protocol (for every page)

1. **Reference.** Copy `../SPARTANS-Designer-Kit/Source` into a scratch folder and serve it with `python3 -m http.server <port>`. Open `http://127.0.0.1:<port>/#<route>`.
2. **Ours.** Run `next dev -p <port>` and open the real route.
3. **Screenshots.** Use headless Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new`) at 1440×900 and 500×1000 (Chrome's headless minimum width). Add `--force-prefers-reduced-motion` for deterministic finished frames, and also take a normal-motion capture.
4. **DOM diff.** Compare the structure of the kit's `#main` and our `<main>` (from `--dump-dom`): tags, ids, classes and ARIA values. Text from Sanity may differ; structure may not.
5. **Checks.** Run `npx tsc --noEmit`, `npx eslint <changed files>` and `npx next build`.
6. **No real submissions.** Never submit a real enquiry or testimonial; EmailJS would send real email. Test validation and error paths only.
