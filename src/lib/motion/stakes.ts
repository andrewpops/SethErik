// Move 15 (home): the worry, told by the scroll. On wide screens the section holds in place while
// the story plays; on small ones it plays as the section passes. Rest state (no motion) = both
// sentences at full contrast with the rule drawn between them.
import { gsap, SplitText } from './gsap';

type Cleanup = () => void;

// Unlit words stay at 3:1 on cream at this size, so the sentence can be read at any point.
const UNLIT = 0.55;
// Not yet read: a transient state, lit within the first stretch of scroll.
const UNREAD = 0.3;

export function stakes(el: HTMLElement): Cleanup {
  const worry = el.querySelector<HTMLElement>('[data-stakes="worry"]');
  const turn = el.querySelector<HTMLElement>('[data-stakes="turn"]');
  const rule = el.querySelector<HTMLElement>('[data-stakes="rule"]');
  if (!worry || !turn || !rule) return () => {};

  // Words, not lines: a late font swap can re-wrap the lines without breaking the split.
  const worrySplit = SplitText.create(worry, { type: 'words', aria: 'none' });
  const turnSplit = SplitText.create(turn, { type: 'words', mask: 'words', aria: 'none' });

  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
  // Hold the section only where it fits the screen under the header; otherwise let it scroll through.
  const pin = window.matchMedia('(min-width: 900px)').matches && el.offsetHeight <= window.innerHeight - header + 1;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: pin
      ? { trigger: el, start: () => `top ${header}`, end: '+=160%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
      : { trigger: el, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 },
  });

  // 1. The sentence lights word by word as it is read, and the rule runs long beneath it.
  tl.fromTo(worrySplit.words, { opacity: UNREAD }, { opacity: 1, duration: 0.1, stagger: { amount: 0.42 } }, 0)
    .fromTo(rule, { '--draw': 0 }, { '--draw': 1, duration: 0.6 }, 0)
    // 2. He loses the room: the sentence falls back, last words first.
    .to(worrySplit.words, { opacity: UNLIT, duration: 0.08, stagger: { amount: 0.1, from: 'end' } }, 0.6)
    // 3. The turn rises under the rule, word by word, at full ink.
    .from(turnSplit.words, { yPercent: 115, duration: 0.14, ease: 'expoOut', stagger: { amount: 0.12 } }, 0.72)
    // A short hold before the page moves on.
    .to({}, { duration: 0.06 });

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    worrySplit.revert();
    turnSplit.revert();
    gsap.set(rule, { clearProps: 'all' });
  };
}
