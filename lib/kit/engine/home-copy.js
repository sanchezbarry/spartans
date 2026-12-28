/* Home page copy from the kit's app.js and scene.js, shared by the server-
   rendered markup and the home engine so both show the same text. Pure data
   and string builders: safe to import from server and client components. */

/** Planning-detail kicker per goal (kit `leaves`). */
export const leaves = ['Your first home', 'A growing family', 'Time to retire', 'Leaving a legacy'];

/** Per goal: [question button text, planDetail heading, planDetail paragraph] (kit `goals`). */
export const goals = [
  ['Protect and plan for your first big purchase in life.', 'Affording your first home, the renovation, the wedding and starting a family need not be hard.', 'A SPARTANS Advisor will walk through this process with you, including protecting what matters most in this first step.'],
  ['Protect the people that matter.', 'As your love grows, so will your liabilities.', 'We celebrate the precious moments together with you and plan so that we may get through the difficult times with you.'],
  ['Map your retirement, chart the course, let your plans come to fruition.', 'Don’t let a lack of planning compromise your retirement.', 'We start with what you have, weigh it against what you need, then add the things you finally want time for.'],
  ['Love doesn’t end in death.', 'Estate Planning Matters', 'We have that difficult conversation with you now, so that when the time comes, there’s less room for disputes and more room for clarity, love and legacy.'],
];

/** `#phaseText` copy per planning stage (kit `phaseCopy`). */
export const phaseCopy = [
  'We map out what your family owns, owes, earns and needs.',
  'We compare the costs and trade-offs of each option.',
  'You set the priorities. We agree who will take each step and when.',
  'We revisit the plan when your income, responsibilities or goals change.',
];

/** Tan family example, one per `#cover` tab: [amount, sentence, meter % or null] (kit `facts`). */
export const facts = [
  ['S$713,000', 'The family has S$713,000 of life cover. Their example target is S$1.02m, leaving a gap of S$307,000.', 69.902],
  ['S$300,000', 'The family has S$300,000 of critical illness cover. Their example target is S$510,000, leaving a gap of S$210,000.', 58.82],
  ['S$18,842', 'The family pays S$18,842 in cash premiums each year, or about S$1,570 a month.', null],
];

/** `#goal` heading HTML per goal (kit `chapterNames`). Contains `<em>`. */
export const chapterNames = ['Your first <em>home.</em>', 'A growing <em>family.</em>', 'Time to <em>retire.</em>', 'Leaving a <em>legacy.</em>'];

/** `.phase` button names (kit `stageNames`). */
export const stageNames = ['Discovery', 'Planning', 'Action', 'Review'];

/** `#goals` tab names (kit home(): `tabs('goals', …)`). */
export const goalTabs = ['Home', 'Family', 'Retirement', 'Legacy'];

/** `#cover` tab names (kit portalBlock(): `tabs('cover', …)`). */
export const coverTabs = ['Life cover', 'Critical illness', 'Premiums'];

/** `.goLabel` text per journey stop 0–10 (kit scene.js `labels`). Stop 0 is the initial text. */
export const journeyLabels = ['Scroll to explore', 'Planning', 'Action', 'Review', 'Life stages', 'First home', 'Family', 'Retirement', 'Legacy', 'Meet SPARTIA', 'About SPARTANS'];

/** `/coffee/<slug>` for each goal, used by the planDetail "Talk it through" link. */
export const goalSlugs = ['home', 'family', 'retirement', 'legacy'];

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const button = (url, label, kind = 'primary') => `<a class="${kind}" href="${esc(url)}">${label}</a>`;

/** Inner HTML the engine writes into `#goal` for goal `i` (kit showGoal()). @param {number} i */
export const goalMarkup = (i) => `<div class="goalText"><h2>${chapterNames[i]}</h2><button type="button" class="question" aria-haspopup="dialog">${goals[i][0]} <span aria-hidden="true">↗</span></button></div>`;

/** Inner HTML the engine writes into `#answer` for `#cover` tab `n` (kit app.js:233). @param {number} n */
export const answerMarkup = (n) => {
  let [amt, info, v] = facts[n];
  return `${v ? `<span class="meter" style="--pct:${v}%">${Math.round(Number(v))}%</span>` : ''}<div><h3>${amt}</h3><p>${info}</p></div>`;
};

/** Inner HTML the engine writes into `dialog#planDetail` for goal `i` (kit showGoal()). @param {number} i */
export const planDetailMarkup = (i) => `<div class="between"><span class="kicker">${leaves[i]}</span><button class="close" aria-label="Close planning notes">×</button></div><h2>${goals[i][1]}</h2><p>${goals[i][2]}</p>${button('/coffee/' + goalSlugs[i], 'Talk it through')}`;
