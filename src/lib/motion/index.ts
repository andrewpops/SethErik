// The motion runtime. Pages declare moves in markup (data-motion="lines" etc.); this binds them
// on every astro:page-load and reverts them all on astro:before-swap, so nothing stacks up.
// Page transitions belong to Interlude (src/lib/interlude, src/transitions); see arrival.ts.
import { gsap, ScrollTrigger, motionReduced } from './gsap';
import { hero } from './hero';
import { lines, words, grow, steps, credits, mosaic } from './reveals';
import { worked, doors, pattern } from './home';
import { programme } from './programme';
import { stakes } from './stakes';
import { wall } from './wall';
import { ruled, plate, drift, poster } from './speaking';
import { storyTimeline } from './story-timeline';
import { namecard } from './namecard';
import './arrival';

type Binder = (el: HTMLElement) => () => void;

const binders: Record<string, Binder> = {
  hero,
  lines,
  words,
  wall,
  grow,
  steps,
  credits,
  mosaic,
  worked,
  doors,
  programme,
  pattern,
  stakes,
  timeline: storyTimeline,
  namecard,
  ruled,
  plate,
  drift,
  poster,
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
  // The router has just put the new page at its scroll position (top, or the saved one on back).
  // ScrollTrigger still caches the old page's scroll, and its next refresh would "restore" that,
  // landing links like "Start an inquiry" partway down. Setting the position through its own
  // scroll function updates the cache to the real value (and doesn't move the page).
  document.addEventListener('astro:after-swap', () => {
    ScrollTrigger.getScrollFunc(window)(window.scrollY);
  });
}
