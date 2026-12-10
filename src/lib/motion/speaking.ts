// /speaking moves (2026-12-10): ruled rows, the talk plates, the hero portrait drift and the video poster.
// Each takes one element and returns its cleanup, like reveals.ts. Rules that draw are the .draw-top /
// .draw-bottom pseudo-elements (site.css), scaled by --draw; they rest at 1.
import { gsap, SCRUB } from './gsap';
import { arriving } from './arrival';

type Cleanup = () => void;

const DRAWS = '.draw-top, .draw-bottom';
// Buttons and links carry a CSS transition on transform (their hover), which fights a moving transform:
// they only fade (docs/DESIGN.md § Fluidity rules).
const FADE_ONLY = '.btn, .tertiary';
const MEDIA = 'img, picture';
// Only what these moves write: the plates carry their paper colour inline, and photos their crop.
const CLEAR = 'clipPath,transform,opacity,visibility,--draw';

/** Adds one block's entrance to a timeline at `at`: its rules draw, its media wipe open, its text rises. */
function enter(tl: gsap.core.Timeline, row: HTMLElement, at: number, touched: Element[]) {
  if (row.matches(DRAWS)) {
    touched.push(row);
    tl.fromTo(row, { '--draw': 0 }, { '--draw': 1, duration: 0.5, ease: 'power2.inOut' }, at);
  }
  const kids = row.children.length ? Array.from(row.children) as HTMLElement[] : [row];
  kids.forEach((kid, i) => {
    const t = at + 0.15 + i * 0.07;
    touched.push(kid);
    if (kid.matches(MEDIA)) {
      tl.fromTo(kid, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power2.inOut' }, t);
    } else if (kid.matches(FADE_ONLY) || kid.querySelector(FADE_ONLY)) {
      tl.fromTo(kid, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, t);
    } else {
      tl.fromTo(kid, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, t);
    }
  });
}

/**
 * Ruled rows: the block's own top rule draws, then each row in turn draws its rule and its contents rise
 * (media wipe up from the foot; buttons and links only fade). With the scroll, from the block entering to
 * its foot at 72%; runs back on the way up. In the first screen it plays once on load, after the heading.
 * data-ruled="self" makes the block its own single row. A row with its own data-motion is left to it.
 */
export function ruled(el: HTMLElement): Cleanup {
  const top = el.getBoundingClientRect().top;
  if (arriving() && top < window.innerHeight) return () => {};
  const firstScreen = top + window.scrollY < window.innerHeight * 0.96;
  const self = el.dataset.ruled === 'self';
  // Skip what isn't drawn (hidden inputs) and rows that bring their own move.
  const rows = self ? [el] : (Array.from(el.children) as HTMLElement[]).filter((r) => !r.dataset.motion && r.getClientRects().length);
  const touched: Element[] = [];

  const tl = firstScreen
    ? gsap.timeline({ delay: 0.45 })
    : gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: el, start: 'clamp(top 92%)', end: 'clamp(bottom 72%)', scrub: SCRUB },
    });
  let at = 0;
  if (!self && el.matches(DRAWS)) {
    touched.push(el);
    tl.fromTo(el, { '--draw': 0 }, { '--draw': 1, duration: 0.6, ease: 'power2.inOut' }, 0);
    at = 0.2;
  }
  rows.forEach((row, i) => enter(tl, row, at + i * (firstScreen ? 0.1 : 0.2), touched));

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(touched, { clearProps: CLEAR });
  };
}

/**
 * The talk plates: the card's rule draws, the plate wipes open from its foot while the drawing settles inside
 * it, then the copy rises line by line of the card. The featured talk is the section's loud move: a longer
 * wipe and more settle. Cards side by side in the grid are offset, so a row reads left to right.
 */
export function plate(card: HTMLElement): Cleanup {
  const box = card.querySelector<HTMLElement>('.sp-plate');
  const art = box?.querySelector('svg');
  const copy = card.querySelector<HTMLElement>('.sp-talk-copy');
  const wide = box?.classList.contains('wide') ?? false;
  const grid = card.parentElement;
  // Which column the card sits in, read once (2 columns on desktop, 1 on phones).
  const col = grid && !wide && card.getBoundingClientRect().left - grid.getBoundingClientRect().left > 4 ? 1 : 0;
  const touched: Element[] = [];

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: card,
      start: `clamp(top ${wide ? 90 : 94 - col * 4}%)`,
      end: `clamp(top ${wide ? 40 : 52 - col * 4}%)`,
      scrub: SCRUB,
    },
  });
  if (card.matches(DRAWS)) {
    touched.push(card);
    tl.fromTo(card, { '--draw': 0 }, { '--draw': 1, duration: 0.4, ease: 'power2.inOut' }, 0);
  }
  if (box) {
    touched.push(box);
    tl.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: wide ? 0.8 : 0.6, ease: 'expoInOut' }, 0.1);
  }
  if (art) {
    touched.push(art);
    tl.fromTo(art, { scale: wide ? 1.15 : 1.08 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0.1);
  }
  if (copy) {
    const kids = Array.from(copy.children) as HTMLElement[];
    touched.push(...kids);
    kids.forEach((kid, i) => {
      const t = 0.4 + i * 0.08;
      if (kid.matches(FADE_ONLY)) tl.fromTo(kid, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, t);
      else tl.fromTo(kid, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, t);
    });
  }

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(touched, { clearProps: CLEAR });
  };
}

/**
 * The hero portrait drifts (desktop only): it eases in to 1.06 inside its frame as the hero scrolls away.
 * Never animated in on load: it is the page's LCP image.
 */
export function drift(el: HTMLElement): Cleanup {
  const img = el.querySelector('img');
  if (!img) return () => {};
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.to(img, {
      scale: 1.06, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top top+=80', end: 'bottom top', scrub: SCRUB },
    });
  });
  return () => mm.revert();
}

/**
 * The video poster opens: the frame grows from a 6% inset to its full width with the scroll, and the play
 * label pops in once as the poster reaches the middle of the screen. The poster photo itself is not scaled:
 * it has a CSS transition for its hover.
 */
export function poster(el: HTMLElement): Cleanup {
  const play = el.querySelector<HTMLElement>('.video-play');
  const open = gsap.fromTo(el, { clipPath: 'inset(6% 6% 6% 6%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 60%', scrub: SCRUB },
  });
  const pop = play && gsap.fromTo(play, { scale: 0.82, autoAlpha: 0 }, {
    scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.7)', transformOrigin: '0% 100%',
    scrollTrigger: { trigger: el, start: 'top 55%', toggleActions: 'play none none reverse' },
  });
  return () => {
    [open, pop].forEach((t) => { if (t) { t.scrollTrigger?.kill(); t.kill(); } });
    gsap.set([el, play], { clearProps: CLEAR });
  };
}
