/**
 * The few parts of the statistics page's runtime that it needs here: sources with rows, calculations that follow from them,
 * and drawings for the elements with `data-draw`. Everything is drawn again when a choice or the width changes.
 */
const params = { days: 30, compare: 'period', sort: 'date' };
const calcs = new Map();
const draws = new Map();
const after = [];
let sources = {};
let done = new Map();

export const dash = {
  colors: ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'],
  params: () => params,
  setParams(change) {
    Object.assign(params, change);
    drawAll();
  },
  calc: (name, { inputs, fn }) => calcs.set(name, () => fn(...inputs.map((input) => dash.data(input).data))),
  draw: (name, fn) => draws.set(name, fn),
  onData: (fn) => after.push(fn),
  data(name) {
    if (!done.has(name)) done.set(name, { status: 'ok', data: calcs.has(name) ? calcs.get(name)() : sources[name] });
    return done.get(name);
  },
};

/** A mistake in one part must not leave the parts after it empty. */
function attempt(fn, el) {
  try {
    fn(el);
  } catch (e) {
    console.error(e);
  }
}

function drawAll() {
  done = new Map();
  for (const el of document.querySelectorAll('[data-draw]')) attempt(draws.get(el.dataset.draw), el);
  for (const fn of after) attempt(fn);
}

export function start(rows) {
  sources = rows;
  drawAll();
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width) drawAll();
    width = innerWidth;
  });
}
