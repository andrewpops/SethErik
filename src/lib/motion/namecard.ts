import { gsap, SCRUB } from './gsap';
import { arriving } from './arrival';

export function namecard(el: HTMLElement): () => void {
  document.documentElement.classList.add('motion-ready');
  const select = gsap.utils.selector(el);
  // Use the actual phrases, so the italic lead-in gets a breath before the three bold lines.
  // On an Astro navigation the incoming page is already visible during the slide.
  if (!arriving() && !window.scrollY && !location.hash) {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(select('h1 em span'), { yPercent: 26, opacity: 0, stagger: .07, duration: .54 }, 0)
      .from(select('h1 > span'), { yPercent: 30, opacity: 0, stagger: .065, duration: .62 }, .16)
      .from(select('.closeup img'), { scale: 1.065, duration: 1 }, 0)
      .from(select('.silhouette img'), { yPercent: 100, duration: .68 }, .24);
  }

  const mm = gsap.matchMedia();
  mm.add({ split: '(min-width: 700px)', all: 'all' }, ({ conditions }) => {
    const split = conditions?.split;
    gsap.timeline({
      defaults: { duration: 1, ease: 'none' },
      scrollTrigger: { trigger: el, start: 0, end: 'bottom 15%', scrub: SCRUB },
    })
      .to(select('h1'), { yPercent: -14 }, 0)
      .to(select('.closeup'), { yPercent: split ? 17 : 9 }, 0)
      .to(select('.silhouette'), {
        scale: split ? 1.53 : 1.22, xPercent: split ? -46 : -10, yPercent: -8,
        transformOrigin: 'right bottom',
      }, 0);
  });
  return () => mm.revert();
}
