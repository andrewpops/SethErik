// Move 7: the /about story, "Running order" (docs/ABOUT-STORY.md). Techniques studied from three
// references and rebuilt for this brand, not copied:
//   - act titles whose letters rise on a sloping baseline, scrubbed (index-offset char masks);
//   - odometer numbers, each digit a masked 0–9 strip;
//   - sticky stages inside tall wrappers, one scrubbed timeline each (count, full-bleed photo scenes);
//   - photos moving through spare room inside fixed frames.
// The wrappers only get their length (.is-live) on wide screens with motion; otherwise the page is
// plain document flow at its final state. Every scroll-linked state reverses on the way back.
import { gsap, ScrollTrigger, SplitText } from './gsap';
import { assembleQuote } from './quote';
import { headerOffset } from './namecard';

type Kill = () => void;

export function storyTimeline(el: HTMLElement): Kill {
  const killers: Kill[] = [];
  const keep = (a: gsap.core.Animation) => killers.push(() => { a.scrollTrigger?.kill(); a.kill(); });
  const wide = window.matchMedia('(min-width: 900px)').matches;
  if (wide) el.classList.add('is-live');
  const pinStart = () => `top ${headerOffset()}px`;

  // ---- Act titles: letters rise on a sloping baseline, hold, then fly up and out.
  el.querySelectorAll<HTMLElement>('[data-curtain-pin]').forEach((pin) => {
    const name = pin.querySelector<HTMLElement>('[data-curtain-name]');
    if (!name) return;
    const split = SplitText.create(name, { type: 'lines,chars', mask: 'lines', aria: 'none' });
    killers.push(() => split.revert());
    const lines = split.lines.map((line) => (split.chars as HTMLElement[]).filter((c) => line.contains(c)));
    if (wide) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top 75%', end: 'bottom bottom', scrub: 0.6 } });
      lines.forEach((chars, i) => {
        tl.fromTo(chars, { yPercent: (j: number) => 110 + j * 22 }, { yPercent: 0, ease: 'none', duration: 1, stagger: 0.04 }, i * 0.18);
      });
      tl.to({}, { duration: 0.9 });
      const out = tl.duration();
      lines.forEach((chars, i) => {
        tl.to(chars, { yPercent: (j: number) => -(110 + j * 18), ease: 'none', duration: 1, stagger: 0.03 }, out + i * 0.12);
      });
      keep(tl);
    } else {
      lines.forEach((chars, i) => {
        keep(gsap.from(chars, { yPercent: (j: number) => 110 + j * 18, duration: 1.2, ease: 'power3.out', stagger: 0.03, delay: i * 0.1,
          scrollTrigger: { trigger: pin, start: 'top 80%', toggleActions: 'play none none reverse' } }));
      });
    }
  });

  // ---- Lights down: act three's curtain dims from the cream page to Stage Floor as it arrives.
  const dark = el.querySelector<HTMLElement>('.act.dark [data-curtain]');
  if (dark) {
    keep(gsap.fromTo(dark, { backgroundColor: '#F4EEE1', color: '#102A23' }, { backgroundColor: '#102A23', color: '#F4EEE1', ease: 'none',
      scrollTrigger: { trigger: dark.parentElement, start: 'top bottom', end: pinStart, scrub: true } }));
  }

  // ---- Body copy rises in; photos open from a smaller frame and drift through their spare room.
  el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((t) => {
    keep(gsap.from(t, { y: 28, autoAlpha: 0, duration: 0.9, scrollTrigger: { trigger: t, start: 'top 88%', toggleActions: 'play none none reverse' } }));
  });
  el.querySelectorAll<HTMLElement>('[data-frame]').forEach((frame) => {
    const img = frame.querySelector('img');
    keep(gsap.fromTo(frame, { clipPath: 'inset(14% 10% 14% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 35%', scrub: true } }));
    if (img) keep(gsap.fromTo(img, { yPercent: -15 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } }));
  });

  // ---- Odometers: each digit rolls up from 0 to its value.
  const roll = (odo: Element, perDigit = 0.12) => {
    const strips = Array.from(odo.querySelectorAll<HTMLElement>('.odo-strip'));
    const tl = gsap.timeline();
    strips.forEach((s, i) => {
      const d = Number(s.dataset.digit);
      tl.fromTo(s, { y: 0, yPercent: 0 }, { yPercent: -d * 10, duration: 1.1 + i * 0.12, ease: 'expoOut' }, i * perDigit);
    });
    killers.push(() => strips.forEach((s) => gsap.set(s, { y: 0, yPercent: -Number(s.dataset.digit) * 10 })));
    return tl;
  };
  // Year numerals: in a year scene, and in a full-bleed scene on narrow screens (on wide screens the
  // full-bleed timeline rolls its own as the copy arrives).
  el.querySelectorAll<HTMLElement>('[data-scene="year"], [data-scene="bleed"]').forEach((scene) => {
    if (wide && scene.dataset.scene === 'bleed') return;
    const odo = scene.querySelector('[data-odo]');
    if (!odo) return;
    const tl = roll(odo);
    tl.paused(true);
    const st = ScrollTrigger.create({ trigger: scene, start: 'top 70%', onEnter: () => tl.restart(), onLeaveBack: () => tl.pause(0) });
    killers.push(() => { st.kill(); tl.kill(); });
  });

  // ---- The count: 200 homes rolls up, slides away, and 200+ animals rolls up in its place.
  el.querySelectorAll<HTMLElement>('[data-count-pin]').forEach((pin) => {
    const items = Array.from(pin.querySelectorAll<HTMLElement>('[data-count-item]'));
    if (wide && items.length === 2) {
      const [a, b] = items;
      const plus = b.querySelector('[data-odo-ch]');
      const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: pinStart, end: 'bottom bottom', scrub: 0.5 } });
      tl.set(b, { yPercent: 40, autoAlpha: 0 })
        .add(roll(a.querySelector('[data-odo]')!, 0.18), 0)
        .from(a.querySelector('.count-text'), { y: 30, autoAlpha: 0, duration: 0.5 }, 0.6)
        .to({}, { duration: 0.6 })
        .to(a, { yPercent: -40, autoAlpha: 0, duration: 0.7, ease: 'power1.in' })
        .to(b, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'power1.out' }, '<0.3')
        .add(roll(b.querySelector('[data-odo]')!, 0.18), '<0.2');
      if (plus) tl.from(plus, { scale: 0, autoAlpha: 0, transformOrigin: '50% 60%', duration: 0.4, ease: 'back.out(2)' }, '>-0.3');
      tl.to({}, { duration: 0.6 });
      keep(tl);
    } else {
      items.forEach((it) => {
        const odo = it.querySelector('[data-odo]');
        if (!odo) return;
        const tl = roll(odo).paused(true);
        const st = ScrollTrigger.create({ trigger: it, start: 'top 75%', onEnter: () => tl.restart(), onLeaveBack: () => tl.pause(0) });
        killers.push(() => { st.kill(); tl.kill(); });
      });
    }
  });

  // ---- Full-bleed photo scenes: the photo fills the screen, then draws back to the right half while
  //      the copy arrives on the left (type beside the photo, never over his face). Credits light in turn.
  if (wide) {
    el.querySelectorAll<HTMLElement>('[data-bleed-pin]').forEach((pin) => {
      const stage = pin.querySelector<HTMLElement>('.bleed-stage');
      const copy = pin.querySelector<HTMLElement>('[data-bleed-copy]');
      if (!stage || !copy) return;
      const credits = Array.from(pin.querySelectorAll<HTMLElement>('[data-credit]'));
      const lead = Array.from(copy.children).filter((c) => !c.matches('.credits, [data-bleed-pull]'));
      const pull = pin.querySelector('[data-bleed-pull]');
      const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: pinStart, end: 'bottom bottom', scrub: 0.5 } });
      tl.fromTo(stage, { '--k': 0 }, { '--k': 1, ease: 'power1.inOut', duration: 1 }, 0.35)
        .from(lead, { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, 1);
      const odo = copy.querySelector('[data-odo]');
      if (odo) tl.add(roll(odo), 1.05);
      if (credits.length) {
        const list = pin.querySelector('.credits');
        tl.from(list, { autoAlpha: 0, duration: 0.3 }, '>-0.1');
        const lit = { n: 0 };
        const paint = () => credits.forEach((c, i) => c.classList.toggle('is-dim', i >= Math.round(lit.n)));
        paint();
        tl.to(lit, { n: credits.length, ease: 'none', duration: 1.2, onUpdate: paint });
        killers.push(() => credits.forEach((c) => c.classList.remove('is-dim')));
      }
      if (pull) tl.from(pull, { y: 30, autoAlpha: 0, duration: 0.5 }, '>');
      tl.to({}, { duration: 0.5 });
      keep(tl);
      killers.push(() => stage.style.removeProperty('--k'));
    });
  }

  // ---- The finale: the full opener assembles in orange.
  const finale = el.querySelector<HTMLElement>('[data-finale]');
  const quote = finale?.querySelector('[data-quote]');
  if (finale && quote) {
    const line = finale.querySelector('[data-finale-line]');
    const tl = gsap.timeline({ scrollTrigger: { trigger: finale, start: 'top 75%', toggleActions: 'play none none reverse' } });
    tl.add(assembleQuote(quote)).from(line, { y: 30, autoAlpha: 0, duration: 0.7 }, 0.15);
    keep(tl);
  }

  return () => {
    killers.reverse().forEach((k) => k());
    el.classList.remove('is-live');
  };
}
