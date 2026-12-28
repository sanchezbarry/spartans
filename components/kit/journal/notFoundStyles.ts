/**
 * Styles for the 404 page (app/not-found.tsx), in the kit's language. The outlined "404" is the
 * profile page's .engraving (main.css:134): bold Arial, a 1px stroke, no fill, faint.
 *
 * Why a string and not a CSS file: the root not-found element ships in every page's payload,
 * so a CSS import there makes every page preload a stylesheet it never uses (Chrome then logs
 * "preloaded but not used" on every page). app/not-found.tsx renders this as a React 19
 * <style href precedence>, which reaches the document only when the 404 itself renders.
 */
export const NOT_FOUND_CSS = `
.jr-lost{display:flex;flex-direction:column;justify-content:center;min-height:100svh;overflow:hidden;padding-top:calc(var(--bar) + 5vh);background-image:radial-gradient(ellipse 70vw 59vh at 13% 0,#10263e88,transparent),radial-gradient(ellipse at 78% 74%,#122e4966,transparent 58%)}
.jr-lostMark{position:absolute;z-index:-1;right:-1.5vw;bottom:-6vw;font:bold 34vw/.88 Arial,sans-serif;letter-spacing:-.092em;white-space:nowrap;color:transparent;-webkit-text-stroke:1px #afc4d8;opacity:.21;pointer-events:none;user-select:none}
.jr-lostCopy{position:relative;max-width:46rem}
.jr-lostCopy .actions{margin-top:.2rem}
@media(max-width:760px){
 .jr-lost{justify-content:flex-start;min-height:0;padding-top:calc(var(--bar) + 29px)}
 .jr-lostMark{position:relative;order:1;right:auto;bottom:auto;margin:clamp(40px,11vw,72px) 0 -15vw -2vw;font-size:56vw}
}
`;
