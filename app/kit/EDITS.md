# Edits to the kit stylesheets

`main.css` and `story.css` are verbatim copies of `SPARTANS-Designer-Kit/Source/main.css` and `Source/story.css`. Only the edits below were made. Line numbers are the same in the kit file and in the copy; no lines were added or removed.

To check: `diff ../SPARTANS-Designer-Kit/Source/main.css app/kit/main.css` (and the same for `story.css`) shows these lines and nothing else.

| File | Line | Kit | Copy | Why |
|---|---|---|---|---|
| `main.css` | 31 | `body[data-page=events] header:not(.filled)` | `body:has(.workplace) header:not(.filled)` | The kit's `app.js` sets `body.dataset.page` at runtime. Our events page is server-rendered with `<section class="workplace band">` first in `<main>`, and `.workplace` appears on no other page. `:has()` applies the transparent header before hydration, so there is no flash. Specificity is unchanged at (0,2,2). The first selector of the rule, `body:has(#journey) header`, is untouched. |
| `main.css` | 35 | `url("media/brand.png")` | `url("/kit/media/brand.png")` | Kit media is served from `public/kit/media/`. A relative URL would resolve against the CSS chunk's URL under `/_next/static/`. |
| `main.css` | 65 | `url("media/solar.jpg")` | `url("/kit/media/solar.jpg")` | Same as line 35. |
| `story.css` | 52 | `url("media/solar.jpg")` | `url("/kit/media/solar.jpg")` | Same as line 35. |

`site.css` is ours, not the kit's. It holds shared styles for new UI and loads after `main.css` and `story.css` (see `app/layout.tsx`).
