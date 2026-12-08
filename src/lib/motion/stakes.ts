// Move 15 (home): the worry, told by the scroll, each clause acting itself. "read the slides" arrives letter by
// letter at a flat pace, "ran long" stretches past its place, "lost the room" sags out of line, then the turn
// rises clean and the worry straightens and steps back. It starts as the section comes onto the screen (the hero
// is still leaving); where the text fits the screen the stage then holds under the header (CSS sticky, .is-live)
// until the turn has landed, so the whole thought is on screen together. Otherwise it plays as the block passes.
// Rest state (no motion) = both sentences at full contrast with the rule drawn between them.
import { gsap, SplitText, SCRUB } from './gsap';

type Cleanup = () => void;

// The worry steps back to 3:1 on cream once the turn has landed, so it can still be read.
const DIM = 0.55;

export function stakes(el: HTMLElement): Cleanup {
  const worry = el.querySelector<HTMLElement>('[data-stakes="worry"]');
  const turn = el.querySelector<HTMLElement>('[data-stakes="turn"]');
  const rule = el.querySelector<HTMLElement>('[data-stakes="rule"]');
  if (!worry || !turn || !rule) return () => {};

  // Letters are split, so screen readers get an untouched copy and the split one is hidden from them.
  const original = Array.from(worry.childNodes);
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = worry.textContent;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  visual.append(...original);
  worry.append(sr, visual);

  const worrySplit = SplitText.create(visual, { type: 'words,chars', aria: 'none' });
  const turnSplit = SplitText.create(turn, { type: 'words', mask: 'words', aria: 'none' });
  const words = worrySplit.words as HTMLElement[];
  const chars = worrySplit.chars as HTMLElement[];
  const act = (name: string) => (n: HTMLElement) => !!n.closest(`[data-act="${name}"]`);

  const lead = words.filter((w) => !w.closest('[data-act]'));
  const readChars = chars.filter(act('read'));
  const longWords = words.filter(act('long'));
  const longChars = chars.filter(act('long'));
  const lost = words.filter(act('lost'));
  // Arriving is animated on the letters and stepping back on the words, so the two never share a property.
  const inner = (list: HTMLElement[]) => list.flatMap((w) => Array.from(w.children));
  const leadInner = inner(lead);
  const lostInner = inner(lost);
  const dimLater = words.filter((w) => !lost.includes(w));
  const lastLong = longWords[longWords.length - 1];

  // "ran long" stretches into whatever room its line has before the screen edge; the words after it
  // on that line are pushed along. Layout offsets ignore transforms, so this is safe to re-measure.
  const onLongLine = (w: HTMLElement) => !!lastLong && Math.abs(w.offsetTop - lastLong.offsetTop) < 4;
  const push = () => {
    if (!lastLong) return 0;
    const fontSize = parseFloat(getComputedStyle(worry).fontSize);
    const lineRight = Math.max(...words.filter(onLongLine).map((w) => w.offsetLeft + w.offsetWidth));
    const room = window.innerWidth - (worry.getBoundingClientRect().left + lineRight - worry.offsetLeft) - 16;
    return gsap.utils.clamp(0, fontSize * 2.4, room);
  };
  const step = () => push() / Math.max(1, longChars.length - 1);

  // Hold only where both sentences fit under the header with room to spare.
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
  const block = worry.parentElement as HTMLElement;
  const hold = block.offsetHeight + 64 <= window.innerHeight - header;
  if (hold) el.classList.add('is-live');

  let tl: gsap.core.Timeline;
  const build = () => {
    const pushed = lost.filter(onLongLine);
    tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: hold
        ? { trigger: el, start: 'top 55%', end: 'bottom bottom', scrub: SCRUB }
        : { trigger: worry, start: 'top 80%', endTrigger: turn, end: 'bottom 55%', scrub: SCRUB },
    });

    // Where one element is moved twice, the second tween states its own start (immediateRender: false),
    // so scrubbing back and forth can never record a stale value.
    const later = { immediateRender: false };
    const sagY = (i: number) => 8 + ((i * 7) % 5) * 5;
    const sagTilt = (i: number) => (i % 2 ? 1 : -1) * (1.5 + (i % 3));
    const stretch = (i: number) => i * step();
    const shove = () => push() + step();
    const ruleEnd = () => Math.min(1, turn.offsetWidth / rule.offsetWidth);

    // 1. The lead-in rises as the block comes onto the screen.
    tl.fromTo(lead, { yPercent: 55 }, { yPercent: 0, duration: 0.08, ease: 'power2.out', stagger: { amount: 0.1 } }, 0)
      .fromTo(leadInner, { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: { amount: 0.12 } }, 0)
      // 2. "read the slides": one letter at a time, flat and even.
      .fromTo(readChars, { opacity: 0 }, { opacity: 1, duration: 0.005, stagger: { amount: 0.16 } }, 0.13)
      // 3. "ran long": it arrives, then keeps going, and the rule runs long beneath it.
      .fromTo(longChars, { opacity: 0 }, { opacity: 1, duration: 0.005, stagger: { amount: 0.04 } }, 0.3)
      .fromTo(longChars, { x: 0 }, { x: stretch, duration: 0.16, ease: 'power1.in' }, 0.34)
      .fromTo(rule, { '--draw': 0 }, { '--draw': 1, duration: 0.36 }, 0.3)
      // 4. "lost the room": the rest arrives already pushed aside, then sags out of line and dims.
      .fromTo(lostInner, { opacity: 0 }, { opacity: 1, duration: 0.03, stagger: { amount: 0.08 } }, 0.4)
      .fromTo(pushed, { x: 0 }, { x: shove, duration: 0.16, ease: 'power1.in' }, 0.34)
      .fromTo(lost, { y: 0, rotation: 0, opacity: 1 }, {
        y: sagY, rotation: sagTilt, opacity: DIM, transformOrigin: '0% 100%',
        duration: 0.1, ease: 'power2.in', stagger: { amount: 0.06, from: 'end' },
      }, 0.52)
      // 5. The turn: the worry straightens and steps back, the rule pulls in to the new line, and it rises.
      .fromTo(longChars, { x: stretch }, { x: 0, duration: 0.1, ease: 'expoInOut', ...later }, 0.7)
      .fromTo(pushed, { x: shove }, { x: 0, duration: 0.1, ease: 'expoInOut', ...later }, 0.7)
      .fromTo(lost, { y: sagY, rotation: sagTilt }, { y: 0, rotation: 0, duration: 0.1, ease: 'expoInOut', ...later }, 0.7)
      .fromTo(dimLater, { opacity: 1 }, { opacity: DIM, duration: 0.08, ...later }, 0.72)
      .fromTo(rule, { '--draw': 1 }, { '--draw': ruleEnd, duration: 0.12, ease: 'expoInOut', ...later }, 0.72)
      .from(turnSplit.words, { yPercent: 115, duration: 0.12, ease: 'expoOut', stagger: { amount: 0.1 } }, 0.76)
      .to({}, { duration: 0.03 });
  };
  build();

  // The stretch is measured from the line breaks, so a new width means a new timeline (not an
  // invalidate, which would leave tweens the playhead has not reached at stale values).
  const moved = [...words, ...chars, ...(turnSplit.words as HTMLElement[]), rule];
  const drop = () => { tl.scrollTrigger?.kill(); tl.kill(); gsap.set(moved, { clearProps: 'all' }); };
  let width = worry.offsetWidth;
  let frame = 0;
  const ro = new ResizeObserver(() => {
    if (worry.offsetWidth === width) return;
    width = worry.offsetWidth;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { drop(); build(); });
  });
  ro.observe(worry);

  return () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    drop();
    worrySplit.revert();
    turnSplit.revert();
    worry.replaceChildren(...original);
    gsap.set(rule, { clearProps: 'all' });
    el.classList.remove('is-live');
  };
}
