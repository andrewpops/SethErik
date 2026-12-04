// The home hero (docs/DESIGN.md § Signature moment): full-bleed #154, "the wall becomes the box".
// The screen starts as the Bottle Glass wall; line one rises on it; at the beat the green shrinks
// into the box on the right while the photo pulls into focus; the punchline lands in the box.
// The cream band (sub + button) and the header are never hidden: clickable from first paint.
import { gsap } from './gsap';
import { prepareBeat, beat, readyToPlay, type BeatParts } from './hero-beat';
import { arriving } from './arrival';

const SKIP_EVENTS = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta'];

/**
 * The opening, first page of a visit only (the head script in Site.astro adds html.intro-on):
 * a full-screen green card, the name pulls into focus and goes; line one rises where the box
 * will be; at the beat the green shrinks into the box, the punchline lands, the cream band
 * drops out from under it and the photo sharpens last. Any click, scroll or key jumps to the end.
 */
function opening(tl: gsap.core.Timeline, parts: BeatParts, el: {
  intro: HTMLElement; box: HTMLElement; photo: HTMLElement | null; cream: HTMLElement | null;
}): () => void {
  const { intro, box, photo, cream } = el;
  const name = intro.querySelector<HTMLElement>('[data-intro-name]');
  const w = window.innerWidth;
  const h = window.innerHeight;
  const b = box.getBoundingClientRect();
  // The card is cut with a hole over the green box (1px inside it, so no seam shows), then its
  // outer edge closes onto the hole. Both shapes share one point list so GSAP can tween them.
  const [l, t, r, bt] = [b.left + 1, b.top + 1, b.right - 1, b.bottom - 1];
  const hole = `${l}px ${t}px, ${r}px ${t}px, ${r}px ${bt}px, ${l}px ${bt}px, ${l}px ${t}px`;
  const open = `polygon(evenodd, 0px 0px, ${w}px 0px, ${w}px ${h}px, 0px ${h}px, 0px 0px, ${hole})`;
  const closed = `polygon(evenodd, ${hole}, ${hole})`;

  const NAME_IN = 1.5;
  const NAME_HOLD = 0.5;
  const NAME_OUT = 0.28;
  const PAUSE = 0.7;
  const SHRINK = 0.9;

  tl.fromTo(name, { autoAlpha: 0, filter: 'blur(26px)', scale: 1.05 },
      { autoAlpha: 1, filter: 'blur(0px)', scale: 1, duration: NAME_IN, ease: 'power1.out' }, 0.15)
    .to(name, { autoAlpha: 0, filter: 'blur(14px)', duration: NAME_OUT, ease: 'power2.in' }, `>+=${NAME_HOLD}`)
    .set(intro, { clipPath: open })
    .addLabel('line');
  const lineOne = beat(parts, { punchlineAt: PAUSE + SHRINK - 0.55 });
  tl.add(lineOne, 'line')
    .addLabel('shrink', `line+=${lineOne.labels.beat + PAUSE}`)
    .to(intro, { clipPath: closed, duration: SHRINK, ease: 'expoInOut' }, 'shrink')
    .fromTo(photo, { autoAlpha: 0, filter: 'blur(24px)', scale: 1.08 },
      { autoAlpha: 1, filter: 'blur(0px)', scale: 1, duration: 1.7, ease: 'power3.out', clearProps: 'filter' }, 'shrink+=0.1')
    .fromTo(cream, { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65, ease: 'expoOut', clearProps: 'clipPath' }, `shrink+=${SHRINK - 0.3}`)
    .from(cream ? Array.from(cream.children) : [], { y: -14, autoAlpha: 0, duration: 0.5, stagger: 0.07, clearProps: 'all' }, '<0.12');

  const skip = (e: Event) => {
    if (e instanceof KeyboardEvent && MODIFIER_KEYS.includes(e.key)) return;
    tl.progress(1);
  };
  const done = () => {
    SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
    document.documentElement.classList.remove('intro-on');
    gsap.set([intro, name], { clearProps: 'all' });
  };
  SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { passive: true }));
  tl.eventCallback('onComplete', done);
  return done;
}

export function hero(root: HTMLElement): () => void {
  const photoWrap = root.querySelector<HTMLElement>('.hf-photo');
  const photo = root.querySelector<HTMLElement>('[data-hf-photo]');
  const box = root.querySelector<HTMLElement>('[data-hf-box]');
  const cream = root.querySelector<HTMLElement>('[data-hf-cream]');
  const wall = root.querySelector<HTMLElement>('[data-hf-wall]');
  const intro = document.querySelector<HTMLElement>('main:not([data-interlude] *) [data-intro]');
  const html = document.documentElement;
  const parts = prepareBeat(root);
  const tl = gsap.timeline({ paused: true });
  let cancelled = false;
  let endOpening: (() => void) | null = null;

  // The opening needs the box on screen where the card can land on it: not after a transition,
  // and not when the browser restored a scroll position.
  const playOpening = html.classList.contains('intro-on') && !!intro && !!box && !arriving() && window.scrollY < 8;
  if (!playOpening) html.classList.remove('intro-on');

  if (playOpening && intro && box) {
    gsap.set(wall, { autoAlpha: 0 });
    endOpening = opening(tl, parts, { intro, box, photo, cream });
  } else if (wall && box) {
    // The short version: shrink the hero's own green wall to the box's rectangle.
    const r = wall.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const inset = `inset(${b.top - r.top}px ${r.right - b.right}px ${r.bottom - b.bottom}px ${b.left - r.left}px)`;
    // The pause is the point: nothing moves for PAUSE seconds after line one. Then the wall
    // shrinks into the box, and the punchline lands as the box settles.
    const PAUSE = 0.7;
    const WALL = 0.8;
    const lineOne = beat(parts, { punchlineAt: PAUSE + WALL - 0.55 });
    tl.set(wall, { autoAlpha: 1, clipPath: 'inset(0px 0px 0px 0px)' }, 0)
      .add(lineOne, 0)
      .to(wall, { clipPath: inset, duration: WALL, ease: 'expoInOut' }, lineOne.labels.beat + PAUSE)
      .fromTo(photo, { filter: 'blur(14px)', scale: 1.06 }, { filter: 'blur(0px)', scale: 1, duration: 1.1, ease: 'expoOut', clearProps: 'filter' }, '<')
      .set(wall, { autoAlpha: 0 });
  } else {
    tl.add(beat(parts), 0);
  }

  // Content was pre-hidden by CSS (html.motion-ok); GSAP now owns the start state.
  document.documentElement.classList.add('motion-ready');
  readyToPlay().then(() => { if (!cancelled) tl.play(); });

  // On scroll (desktop layout only): the photo eases in slightly while the box drifts up.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const drift = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.5 },
    });
    drift.to(photoWrap, { scale: 1.06 }, 0).to(root.querySelector('.hf-box'), { y: '-8vh' }, 0);
  });

  return () => {
    cancelled = true;
    tl.kill();
    mm.revert();
    endOpening?.();
    gsap.set([wall, photo, cream, ...(cream ? Array.from(cream.children) : [])], { clearProps: 'all' });
  };
}
