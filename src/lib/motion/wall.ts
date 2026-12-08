// Move 5: the wall opens. The green panel is drawn across from the left like a curtain while the
// portrait settles inside it; then the quote assembles, Seth's line rises line by line, and the turn
// comes up in the band beneath. All of it follows the scroll and runs back on the way up.
// Rest state (no motion) = the panel whole.
import { gsap, SplitText, SCRUB } from './gsap';
import { assembleQuote } from './quote';

type Cleanup = () => void;

export function wall(panel: HTMLElement): Cleanup {
  const img = panel.querySelector('.duo-photo img');
  const side = panel.querySelector<HTMLElement>('.duo-wall');
  const quote = panel.querySelector('[data-quote]');
  const line = panel.querySelector<HTMLElement>('.wall-line');
  const foot = panel.querySelector<HTMLElement>('.duo-foot');
  if (!side || !line) return () => {};

  const open = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: panel, start: 'top 90%', end: 'top 30%', scrub: SCRUB },
  });
  open.fromTo(panel, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power1.inOut' }, 0);
  if (img) open.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.2, ease: 'power2.out' }, 0);

  // The words wait for the green to reach them. Their triggers sit on the text column, so on a phone
  // (photo above, text below) they still play as the text itself arrives.
  const range = { trigger: side, start: 'top 64%', end: 'top 24%', scrub: SCRUB };
  const say = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: range });
  if (quote) say.add(assembleQuote(quote).duration(0.35), 0);
  say.to({}, { duration: 0.55 }, 0);
  if (foot) {
    // A button has its own CSS transition on transform (its hover lift), which fights a scrubbed
    // transform and can leave it short of its place. So only the text rises; everything fades.
    const kids = Array.from(foot.children);
    say.from(kids, { autoAlpha: 0, duration: 0.3, ease: 'power2.out', stagger: 0.1 }, 0.6)
      .from(kids.filter((k) => !k.matches('.btn')), { y: 20, duration: 0.3, ease: 'power2.out' }, 0.6);
  }

  const split = SplitText.create(line, {
    type: 'lines', mask: 'lines', autoSplit: true, aria: 'auto',
    onSplit: (self) => gsap.from(self.lines, {
      yPercent: 110, ease: 'power2.out', stagger: 0.25,
      scrollTrigger: { ...range, start: 'top 58%' },
    }),
  });

  return () => {
    [open, say].forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
    split.revert();
    gsap.set([panel, img, ...(foot ? Array.from(foot.children) : [])], { clearProps: 'all' });
  };
}
