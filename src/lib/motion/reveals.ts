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
 * Move 5: the green wall rises with an angled top edge that levels flat. The section itself never
 * rotates (rotation exposed the page at its right edge); the angle is cut into its top with clip-path,
 * so the wall always fills the full width. Once per page.
 */
export function plane(el: HTMLElement): Cleanup {
  const content = Array.from(el.children);
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 0.6 },
  });
  tl.fromTo(el,
    { clipPath: 'polygon(0% 0%, 100% 26%, 100% 100%, 0% 100%)' },
    { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'expoInOut' }, 0)
    .fromTo(content, { y: '6vh' }, { y: 0, ease: 'expoOut' }, 0);
  return () => { tl.scrollTrigger?.kill(); tl.kill(); };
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
