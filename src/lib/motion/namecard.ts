// The /about name card (docs/ABOUT-STORY.md): "Seth" and "Erik" part around the framed portrait as it
// opens out to full bleed, then the open photo holds for a beat. One scrubbed tween drives --k (0 framed,
// 1 open); CSS turns --k into the clip, the words' travel and the running order's fade. Wide screens
// only: narrower ones get the stacked card from CSS, and no script leaves the framed card as it is.
import { gsap } from './gsap';

export const headerOffset = () => (document.querySelector<HTMLElement>('.mast')?.offsetHeight ?? 0);

export function namecard(el: HTMLElement): () => void {
  if (!window.matchMedia('(min-width: 900px)').matches) return () => {};
  el.classList.add('is-live');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el,
      start: () => `top ${headerOffset()}px`,
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => el.toggleAttribute('data-open', self.progress > 0.25),
    },
  });
  tl.fromTo(el, { '--k': 0 }, { '--k': 1, ease: 'none', duration: 0.72 }).to({}, { duration: 0.28 });

  // On arrival the two words rise into place either side of the frame.
  const words = el.querySelectorAll('[data-word-in]');
  const intro = gsap.from(words, { yPercent: 60, autoAlpha: 0, duration: 1.2, stagger: 0.1, delay: 0.15 });

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    intro.kill();
    gsap.set(words, { clearProps: 'all' });
    el.classList.remove('is-live');
    el.style.removeProperty('--k');
    el.removeAttribute('data-open');
  };
}
