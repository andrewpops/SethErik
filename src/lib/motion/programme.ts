import { gsap, SCRUB } from './gsap';

/** One front edge per leaf. Each projected right edge is the next leaf's hinge. */
function desktopFold(folio: HTMLElement, plates: HTMLElement[], captions: HTMLElement[]) {
  const hinge = { open: 0 };
  let width = folio.clientWidth / plates.length;
  const stagger = 0.08;
  const travelRange = 1 - (plates.length - 1) * stagger;

  function draw() {
    let left = 0;
    let top = 0;
    plates.forEach((plate, index) => {
      const travel = gsap.utils.clamp(0, 1, (hinge.open - index * stagger) / travelRange);
      const angle = (1 - travel) * Math.PI / 2;
      const projection = travel === 0 ? 0 : Math.cos(angle);
      const depth = Math.sin(angle);
      const slope = (index % 2 ? 1 : -1) * 0.09 * depth;
      const offset = left - index * width;

      plate.style.transform = hinge.open === 1 ? '' : `matrix(${projection}, ${slope}, 0, 1, ${offset}, ${top})`;
      plate.style.setProperty('--fold-ink', String(depth * (index % 2 ? 0.22 : 0.08)));
      left += width * projection;
      top += width * slope;
    });
  }

  draw();
  gsap.timeline({
    scrollTrigger: {
      trigger: folio, start: 'top 93%', end: 'top 46%', scrub: SCRUB,
      onRefresh: () => { width = folio.clientWidth / plates.length; draw(); },
    },
  })
    .to(hinge, { open: 1, duration: 1.3, ease: 'none', onUpdate: draw }, 0)
    .from(captions, { y: 12, opacity: 0, duration: 0.34, stagger, ease: 'power3.out' }, 0.64);

  // These values are written directly by draw(), outside GSAP's style tracking.
  return () => plates.forEach(plate => {
    plate.style.removeProperty('transform');
    plate.style.removeProperty('--fold-ink');
  });
}

export function programme(section: HTMLElement) {
  const folio = section.querySelector<HTMLOListElement>('.folio')!;
  const plates = Array.from(folio.querySelectorAll<HTMLElement>('.plate'));
  const captions = Array.from(folio.querySelectorAll<HTMLElement>('.folio-copy'));
  const media = gsap.matchMedia(section);

  // The site's motion binder handles reduced motion and Astro page swaps. This
  // context also gives keyboard users the complete spread as soon as a link is focused.
  media.add({ desktop: '(width > 720px)', mobile: '(width <= 720px)' }, ({ conditions }) => {
    gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: section.querySelector('.programme-head'), start: 'top 93%', end: 'top 59%', scrub: SCRUB },
    })
      .from('.programme-label', { x: -12, opacity: 0, duration: 0.36 }, 0)
      .from('.headline-line', { yPercent: 101, duration: 0.72, stagger: 0.12 }, 0.07)
      .from('.programme-quote', { y: 10, opacity: 0, duration: 0.5 }, 0.38);

    if (conditions?.desktop) return desktopFold(folio, plates, captions);

    plates.forEach((plate, index) => {
      gsap.timeline({
        scrollTrigger: { trigger: folio.children[index], start: 'top 93%', end: 'clamp(top 60%)', scrub: SCRUB },
      })
        .fromTo(plate, { transformPerspective: 480, rotationY: -90, transformOrigin: 'left center' },
          { rotationY: 0, duration: 0.68, ease: 'none' })
        .from(captions[index], { x: 8, opacity: 0, duration: 0.42, ease: 'power3.out' }, 0.18);
    });
  });

  const openForKeyboard = (event: FocusEvent) => {
    if (event.target instanceof HTMLAnchorElement && event.target.matches(':focus-visible')) media.revert();
  };
  section.addEventListener('focusin', openForKeyboard);
  return () => {
    section.removeEventListener('focusin', openForKeyboard);
    media.revert();
  };
}
