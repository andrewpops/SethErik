// Move 2: the beat. The word split and the beat itself; hero.ts builds the home hero around them.
import { gsap } from './gsap';
import { assembleQuote } from './quote';
import { arrived } from './arrival';

const FONT_WAIT_MS = 600;

/** Fonts (capped at 600 ms) and any page transition, so the beat never plays under a cover or a font swap. */
export async function readyToPlay() {
  try {
    await Promise.all([
      Promise.race([
        document.fonts.load('800 1em "Cabinet Grotesk"'),
        new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
      ]),
      arrived(),
    ]);
  } catch {
    /* a failed font load must never hold the hero back */
  }
}

export interface BeatParts {
  quote: Element | null;
  words: HTMLElement[];
  lineTwo: HTMLElement | null;
  sub: HTMLElement | null;
}

/** Splits line one into masked words; the H1 keeps its whole sentence as an accessible name. */
export function prepareBeat(root: HTMLElement): BeatParts {
  const h1 = root.querySelector('h1');
  const lineOne = root.querySelector<HTMLElement>('[data-beat="one"]');
  const lineTwo = root.querySelector<HTMLElement>('[data-beat="two"]');
  if (h1 && !h1.hasAttribute('aria-label')) {
    const lines = Array.from(h1.querySelectorAll('.line'), (l) => l.textContent?.trim() ?? '');
    h1.setAttribute('aria-label', (lines.length ? lines.join(' ') : h1.textContent ?? '').replace(/\s+/g, ' ').trim());
  }
  const words: HTMLElement[] = [];
  if (lineOne) {
    const text = lineOne.textContent ?? '';
    lineOne.textContent = '';
    text.trim().split(/\s+/).forEach((w, i, all) => {
      const mask = document.createElement('span');
      mask.className = 'word-mask';
      const word = document.createElement('span');
      word.className = 'word';
      word.textContent = w;
      mask.append(word);
      lineOne.append(mask, i < all.length - 1 ? ' ' : '');
      words.push(word);
    });
    lineOne.setAttribute('aria-hidden', 'true');
    lineTwo?.setAttribute('aria-hidden', 'true');
  }
  return {
    quote: root.querySelector('[data-quote]'),
    words,
    lineTwo,
    sub: root.querySelector<HTMLElement>('[data-beat="sub"]'),
  };
}

/** Line one word by word, ~700 ms of nothing, then the punchline as one unit. */
export function beat(parts: BeatParts, opts: { quote?: boolean; punchlineAt?: number } = {}): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (opts.quote !== false && parts.quote) tl.add(assembleQuote(parts.quote), 0);
  tl.from(parts.words, { yPercent: 110, duration: 0.6, stagger: 0.08, ease: 'expoOut' }, opts.quote === false ? 0 : 0.4)
    .addLabel('beat', '>')
    .from(parts.lineTwo, { yPercent: 60, autoAlpha: 0, duration: 0.55, ease: 'expoInOut' }, `beat+=${opts.punchlineAt ?? 0.7}`);
  // The sub is optional: on the site it sits on the cream band and never animates (guardrail).
  if (parts.sub) tl.from(parts.sub, { y: 16, autoAlpha: 0, duration: 0.5 }, '<0.3');
  return tl;
}
