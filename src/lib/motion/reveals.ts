// Moves 3, 4, 5, 6, 8, 9: each takes one element and returns its cleanup.
import { gsap, ScrollTrigger, SplitText } from './gsap';
import { arriving } from './arrival';

type Cleanup = () => void;

/** Move 3: headings rise line by line from behind a mask, once, on enter. */
export function lines(el: HTMLElement): Cleanup {
  // A page arriving by slide-over comes in whole: a heading already on screen would be hidden
  // in the transition's still copy and then pop in when the layer clears, so it skips the reveal.
  if (arriving() && el.getBoundingClientRect().top < window.innerHeight) return () => {};
  const split = SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    // aria-label is not allowed on a <p>; only headings get SplitText's label-and-hide treatment.
    aria: el.matches('h1, h2, h3, h4, h5, h6') ? 'auto' : 'none',
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 0.7,
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      }),
  });
  return () => split.revert();
}

/**
 * Move 4: Seth's line lights up word by word with scroll. Words are wrapped with a TreeWalker so
 * inline markup survives; an untouched copy stays available to screen readers. Rest state = full contrast.
 */
export function words(el: HTMLElement): Cleanup {
  const original = el.cloneNode(true) as HTMLElement;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.append(...Array.from(original.cloneNode(true).childNodes));
  visual.append(...Array.from(el.childNodes));
  el.append(sr, visual);

  const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  const tokens: HTMLElement[] = [];
  textNodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    (node.textContent ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part); return; }
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = part;
      tokens.push(span);
      frag.append(span);
    });
    node.replaceWith(frag);
  });

  // 0.55 keeps the unlit words at 3:1 on cream, so the line is readable before the scrub reaches it.
  const tween = gsap.fromTo(tokens, { opacity: 0.55 }, {
    opacity: 1,
    ease: 'none',
    stagger: 0.12,
    scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: true },
  });

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    el.replaceChildren(...Array.from(original.childNodes));
  };
}

/**
 * Move 5: the green wall enters with an angled top edge that levels flat. Its content does not move
 * with it; the headings inside have their own line reveal. The section itself never
 * rotates (rotation exposed the page at its right edge); the angle is cut into its top with clip-path,
 * so the wall always fills the full width. Once per page.
 */
export function plane(el: HTMLElement): Cleanup {
  const tween = gsap.fromTo(el,
    { clipPath: 'polygon(0% 0%, 100% 26%, 100% 100%, 0% 100%)' },
    {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'expoInOut',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 0.6 },
    });
  return () => { tween.scrollTrigger?.kill(); tween.kill(); };
}

/** Move 6: a framed photo opens to full bleed across its scroll span. */
export function grow(el: HTMLElement): Cleanup {
  const img = el.querySelector('img');
  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, start: 'top 90%', end: 'center 55%', scrub: 0.5 },
    defaults: { ease: 'none' },
  });
  tl.fromTo(el, { clipPath: 'inset(8% 8% 8% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0);
  if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1 }, 0);
  return () => { tl.scrollTrigger?.kill(); tl.kill(); };
}

/** Move 8: the plan rule draws and each orange ball fills as its step reaches mid-screen. */
export function steps(el: HTMLElement): Cleanup {
  const rule = el.querySelector('[data-rule]');
  const items = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-step]'));
  const tweens: gsap.core.Tween[] = [];
  if (rule) {
    tweens.push(gsap.fromTo(rule, { scaleX: 0 }, {
      scaleX: 1, ease: 'none', transformOrigin: '0% 50%',
      scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
    }));
  }
  items.forEach((item) => {
    const fill = item.querySelector('[data-fill]');
    if (!fill) return;
    tweens.push(gsap.from(fill, {
      scale: 0, duration: 0.45, ease: 'expoOut', transformOrigin: '50% 50%',
      scrollTrigger: { trigger: item, start: 'top 60%', toggleActions: 'play none none reverse' },
    }));
  });
  return () => tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
}

/** Move 9: each credit row's rule draws, then its text rises; rows entering together are batched. */
export function credits(el: HTMLElement): Cleanup {
  const rows = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-row]'));
  const rules = rows.map((r) => r.querySelector('[data-row-rule]'));
  const texts = rows.map((r) => r.querySelectorAll('[data-row-text]'));
  gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' });
  gsap.set(texts, { yPercent: 100, autoAlpha: 0 });
  const triggers = ScrollTrigger.batch(rows, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      const tl = gsap.timeline();
      (batch as HTMLElement[]).forEach((row, i) => {
        tl.to(row.querySelector('[data-row-rule]'), { scaleX: 1, duration: 0.6 }, i * 0.06)
          .to(row.querySelectorAll('[data-row-text]'), { yPercent: 0, autoAlpha: 1, duration: 0.5 }, i * 0.06 + 0.2);
      });
    },
  });
  return () => {
    triggers.forEach((t) => t.kill());
    gsap.set([...rules, ...texts.flatMap((n) => Array.from(n))], { clearProps: 'all' });
  };
}

/**
 * Move 10: mosaic unveil (/modeling gallery). Each tile wipes open from the side it sits on (left
 * column from the left, right column from the right, middle and wide tiles from below) while its
 * photo settles from 1.3 to 1.1 against the wipe. Tiles entering together are batched into one
 * staggered row. Once open, every photo drifts inside its frame on scroll, at a speed set by its
 * column, so the grid feels layered. Clip-path and transforms only; no pin, no layout shift.
 */
export function mosaic(el: HTMLElement): Cleanup {
  const tiles = gsap.utils.toArray<HTMLElement>(el.querySelectorAll(':scope > figure'));
  const imgs = tiles.map((t) => t.querySelector('img'));
  const tweens: Array<gsap.core.Tween | gsap.core.Timeline> = [];

  // Which side each tile opens from, read from where it sits in the grid (works at 6 or 2 columns).
  const sideOf = (tile: HTMLElement) => {
    const grid = el.getBoundingClientRect();
    const box = tile.getBoundingClientRect();
    const left = box.left - grid.left < 2;
    const right = grid.right - box.right < 2;
    if (left && !right && box.width < grid.width * 0.6) return 'left';
    if (right && !left) return 'right';
    return 'bottom';
  };
  const closed = { left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)', bottom: 'inset(100% 0% 0% 0%)' };
  const push = { left: { xPercent: -12, yPercent: 0 }, right: { xPercent: 12, yPercent: 0 }, bottom: { xPercent: 0, yPercent: 12 } };

  const sides = tiles.map(sideOf);
  // A page arriving by slide-over comes in whole: tiles already on screen skip the unveil.
  const visibleNow = (t: HTMLElement) => arriving() && t.getBoundingClientRect().top < window.innerHeight;
  tiles.forEach((tile, i) => {
    if (visibleNow(tile)) { gsap.set(imgs[i], { scale: 1.1 }); return; }
    gsap.set(tile, { clipPath: closed[sides[i]] });
    gsap.set(imgs[i], { scale: 1.3, ...push[sides[i]] });
  });

  const triggers = ScrollTrigger.batch(tiles.filter((t) => !visibleNow(t)), {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      const tl = gsap.timeline();
      (batch as HTMLElement[]).forEach((tile, i) => {
        const img = tile.querySelector('img');
        tl.to(tile, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'expoInOut' }, i * 0.14)
          .to(img, { scale: 1.1, xPercent: 0, yPercent: 0, duration: 1.6, ease: 'expoOut' }, i * 0.14 + 0.1);
      });
      tweens.push(tl);
    },
  });

  // The drift: scrubbed, a few percent each way, faster on the outer columns than the middle.
  tiles.forEach((tile, i) => {
    const img = imgs[i];
    if (!img) return;
    const depth = sides[i] === 'bottom' ? 3 : 5;
    tweens.push(gsap.fromTo(img, { y: () => -tile.offsetHeight * depth / 100 }, {
      y: () => tile.offsetHeight * depth / 100,
      ease: 'none',
      scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
    }));
  });

  return () => {
    triggers.forEach((t) => t.kill());
    tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
    gsap.set([...tiles, ...imgs], { clearProps: 'all' });
  };
}
