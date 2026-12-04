// The motion runtime. Pages declare moves in markup (data-motion="lines" etc.); this binds them
// on every astro:page-load and reverts them all on astro:before-swap, so nothing stacks up.
// Page transitions belong to Interlude (src/lib/interlude, src/transitions); see arrival.ts.
import { gsap, ScrollTrigger, motionReduced } from './gsap';
import { hero } from './hero';
import { lines, words, plane, grow, steps, credits } from './reveals';
import { appeared, doors, rows, drift, pattern } from './home';
import { stakes } from './stakes';
import { storyTimeline } from './story-timeline';
import './arrival';

type Binder = (el: HTMLElement) => () => void;

const binders: Record<string, Binder> = {
  hero,
  lines,
  words,
  plane,
  grow,
  steps,
  credits,
  appeared,
  doors,
  rows,
  drift,
  pattern,
  stakes,
  timeline: storyTimeline,
};

let mm: gsap.MatchMedia | null = null;

function bind() {
  mm?.revert();
  mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (motionReduced()) return;
    const cleanups: Array<() => void> = [];
    // Document order = top-to-bottom, so ScrollTriggers refresh in page order.
    document.querySelectorAll<HTMLElement>(':is(main, footer):not([data-interlude] *) [data-motion]').forEach((el) => {
      const bindEl = binders[el.dataset.motion ?? ''];
      // Skip anything not rendered.
      if (bindEl && el.getClientRects().length) cleanups.push(bindEl(el));
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => cleanups.reverse().forEach((c) => c());
  });
}

export function startMotion() {
  document.addEventListener('astro:page-load', () => {
    bind();
  });
  document.addEventListener('astro:before-swap', () => {
    mm?.revert();
    mm = null;
  });
}
