/* Static copy the kit's storyPage() template needs (story.js and app.js), so
   the about page's JSX renders the same text. Pure data: safe to import
   from server and client components. */

/** Chapter names, in order. The kit uses them for the `.spIndex` buttons:
    `aria-label="Chapter {i+1}, {name}" title="{name}"`, text `0{i+1}`,
    `data-step="{i}"`, and `aria-current="step"` on the first only.
    The chapter kickers read `0{i+1} &nbsp; / &nbsp; {name}`. */
export const storyChapters = ['Our story', 'The mountain pass', 'Our team', 'Our clients', 'Our standard'];

/** The six values: [name, description] (kit app.js `values`). Rendered as
    `<details class="standard" data-id="{i}">` (the first `open`) with
    `<summary><span>0{i+1}</span>{name}</summary><p>{description}</p>`. */
export const values = [
  ['Integrity', 'We recommend what fits a client’s circumstances, even when that means keeping an existing plan. If we make a mistake, we take responsibility and put it right.'],
  ['Professionalism', 'We study the details before each meeting, check the figures and follow through on the work we agree to do.'],
  ['Growth, always', 'We ask for feedback, practise together and bring what we learn back to the families we serve.'],
  ['Giving', 'An advisor who has worked through a difficult case can help a colleague see a different way forward. We make time to share that experience.'],
  ['Consistency', 'Every family deserves the same care. We give a first meeting and a routine review the same attention.'],
  ['Transparency', 'We explain costs, trade-offs and uncertainties in plain language. Clients can see how we reached a recommendation and decide what feels right for them.'],
];
