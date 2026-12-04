// Move 7: the /about story timeline. A base rule, a progress rule scaled between the first and
// last beat markers, the active beat marked as the head passes it, and the open quote completing
// on the floor band at the end. The ordered list stays complete and readable without any of this.
import { gsap, ScrollTrigger } from './gsap';
import { assembleQuote } from './quote';

export function storyTimeline(el: HTMLElement): () => void {
  const progress = el.querySelector<HTMLElement>('[data-progress]');
  const beats = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-beat-item]'));
  const finale = el.querySelector<HTMLElement>('[data-finale]');
  const killers: Array<() => void> = [];

  // Rail ends sit on the first and last beat markers at their natural (unstuck) positions.
  // Sticky labels move, so measure the list items, not the markers.
  const HEAD = '30%'; // matches .beat-label sticky top (28svh) + half its height
  const measure = () => {
    const box = el.getBoundingClientRect();
    const first = beats[0]?.getBoundingClientRect();
    const last = beats.at(-1)?.getBoundingClientRect();
    const label = beats[0]?.querySelector<HTMLElement>('.beat-label');
    const half = label ? parseFloat(getComputedStyle(label).marginTop) + label.offsetHeight / 2 : 0;
    if (!first || !last) return;
    el.style.setProperty('--rail-top', `${first.top - box.top + half}px`);
    el.style.setProperty('--rail-bottom', `${box.bottom - (last.top + half)}px`);
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);
  killers.push(() => ScrollTrigger.removeEventListener('refreshInit', measure));

  if (progress && beats.length > 1) {
    const t = gsap.fromTo(progress, { scaleY: 0 }, {
      scaleY: 1, ease: 'none', transformOrigin: '50% 0%',
      scrollTrigger: { trigger: beats[0], endTrigger: beats.at(-1), start: `top ${HEAD}`, end: `top ${HEAD}`, scrub: 0.3 },
    });
    killers.push(() => { t.scrollTrigger?.kill(); t.kill(); });
  }

  beats.forEach((beat) => {
    const media = beat.querySelector('[data-beat-media]');
    const body = beat.querySelectorAll('[data-beat-text]');
    const st = ScrollTrigger.create({
      trigger: beat,
      start: `top ${HEAD}`,
      // A reached beat stays marked; only scrolling back above it clears the mark.
      onEnter: () => beat.classList.add('is-active'),
      onLeaveBack: () => beat.classList.remove('is-active'),
    });
    const enter = gsap.from([...Array.from(body), media].filter(Boolean), {
      y: 32, autoAlpha: 0, duration: 0.7, stagger: 0.08,
      scrollTrigger: { trigger: beat, start: 'top 75%', once: true },
    });
    killers.push(() => { st.kill(); beat.classList.remove('is-active'); enter.scrollTrigger?.kill(); enter.kill(); });
  });

  const quote = finale?.querySelector('[data-quote]');
  if (finale && quote) {
    const line = finale.querySelector('[data-finale-line]');
    const tl = gsap.timeline({ scrollTrigger: { trigger: finale, start: 'top 80%', once: true } });
    tl.add(assembleQuote(quote)).from(line, { y: 24, autoAlpha: 0, duration: 0.6 }, 0.15);
    killers.push(() => { tl.scrollTrigger?.kill(); tl.kill(); });
  }

  return () => killers.forEach((k) => k());
}
