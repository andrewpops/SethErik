import { gsap, ScrollTrigger, SCRUB } from './gsap';
import { assembleQuote } from './quote';

// ScrollTrigger measures from zero during a media change. A full teardown can
// discard its saved position, so restore it only if that measurement stuck.
function keepPosition(el: HTMLElement) {
  const y = window.scrollY;
  if (!y) return;
  queueMicrotask(() => {
    if (!window.scrollY && el.isConnected) ScrollTrigger.getScrollFunc(window)(y);
  });
}

// The site's motion runtime owns the GSAP context, including page swaps and reduced motion.
export function storyTimeline(el: HTMLElement): () => void {
  const chapters = el.querySelectorAll<HTMLElement>('.chapter');
  const links = el.querySelectorAll<HTMLAnchorElement>('.story-index a');
  const mm = gsap.matchMedia();
  keepPosition(el);

  const select = gsap.utils.selector(el);
  const open = 'inset(0% 0% 0% 0%)';
  mm.add({
    wide: '(min-width: 900px) and (min-height: 600px)',
    strip: '(min-width: 700px)',
    columns: '(min-width: 900px)',
    all: 'all',
  }, ({ conditions }) => {
    // Measure sticky photographs by their stationary grid, never by a moving edge.
    const wide = conditions?.wide;
    const reveal = (selector: string, mask: string) => {
      const [frame] = select(selector);
      const trigger = wide ? frame.parentElement : frame;
      gsap.timeline({
        defaults: { duration: 1, ease: 'power1.inOut' },
        scrollTrigger: { trigger, start: 'top 97%', end: 'top 43%', scrub: SCRUB },
      })
        .fromTo(frame, { clipPath: mask }, { clipPath: open }, 0)
        .from(frame.querySelector('img'), { scale: 1.09, transformOrigin: '50% 28%' }, 0);
    };
    reveal('#roots .story-photo', 'inset(0% 0% 38% 16%)');
    reveal('.night .spread .story-photo', 'inset(0% 65% 0% 0%)');
    reveal('.finale .story-photo', 'inset(0% 36% 0% 36%)');
    reveal('#afield .story-photo', 'inset(0% 0% 38% 16%)');

    // The second picture lands as the business opens. On phones both precede the figures.
    gsap.from(select('.python'), {
      yPercent: 32, xPercent: 8, opacity: 0, ease: 'power2.out',
      scrollTrigger: {
        trigger: select(wide ? '#s-start' : '.zoo-photos')[0],
        start: wide ? 'top bottom' : 'top 72%', end: wide ? 'top 63%' : 'top 35%', scrub: SCRUB,
      },
    });

    const [strip] = select<HTMLDivElement>('.filmstrip');
    if (conditions?.strip) {
      // Travel only the extra width. With motion off, all four frames fit the page.
      gsap.set(strip, { width: '120%' });
      gsap.to(strip, {
        x: () => strip.parentElement!.clientWidth - strip.offsetWidth, ease: 'none',
        scrollTrigger: { trigger: strip, start: 'top bottom', end: 'bottom 20%', scrub: SCRUB, invalidateOnRefresh: true },
      });
    } else {
      gsap.from(strip.children, {
        yPercent: (i) => i % 2 ? 15 : 6, ease: 'none',
        scrollTrigger: { trigger: strip, start: 'top bottom', end: 'top 38%', scrub: SCRUB },
      });
    }

    // One playhead keeps the panel off the photograph until both edges and the
    // zoom have settled, even when the reader scrolls quickly or reverses.
    const [wings] = select('.wings');
    const macaw = gsap.timeline({
      defaults: { duration: 36, ease: 'power1.inOut' },
      scrollTrigger: {
        trigger: wings, start: 'top bottom', end: conditions?.columns ? 'top 18%' : 'top 68%', scrub: SCRUB,
      },
    })
      .fromTo(wings, { clipPath: 'inset(0% 8% 0% 43%)' }, { clipPath: open }, 0)
      .from(wings.querySelector('img'), { scale: 1.12, transformOrigin: '78% 12%' }, 0);

    // Desktop scroll distance: 36vh to open, 24vh at full width, 22vh to reveal.
    // On smaller screens the text follows the image in normal document flow.
    if (conditions?.columns) {
      macaw.fromTo(select('.zoe-copy'), { clipPath: 'inset(0% 0% 100% 0%)' }, {
        clipPath: open, duration: 22, ease: 'power1.inOut',
      }, '+=24');
    }

    // Let the reader reach her reply with the portrait fully visible. Leave both faces still.
    gsap.from(select('.family'), {
      opacity: .08, ease: 'power1.inOut',
      scrollTrigger: {
        trigger: select(wide ? '.letter-start' : '.family')[0],
        start: 'top 88%', end: 'top 39%', scrub: SCRUB,
      },
    });
    return () => keepPosition(el);
  });

  gsap.to(select('.night .spread img'), {
    opacity: .48, ease: 'none',
    scrollTrigger: { trigger: select('#s-hardest')[0], start: 'top 70%', end: 'bottom 32%', scrub: SCRUB },
  });

  // Let the two quieter turns settle in one piece, without splitting the prose.
  select('#s-nudge h3, .letter h3').forEach((heading) => {
    gsap.from(heading, {
      y: 18, opacity: .55, duration: .7, ease: 'power2.out',
      scrollTrigger: { trigger: heading, start: 'top 91%', once: true },
    });
  });

  // Smooth only the native link activation. Deep links and Astro scroll restoration
  // must remain instant, including when ScrollTrigger measures the incoming page.
  const jump = () => {
    el.classList.add('chapter-jump');
    requestAnimationFrame(() => el.classList.remove('chapter-jump'));
  };
  const [start] = select('.opening a');
  start.addEventListener('click', jump);
  chapters.forEach((chapter, i) => {
    const link = links[i];
    link.addEventListener('click', jump);
    gsap.fromTo(link.querySelector('.reading-track span'), { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: {
        trigger: chapter, start: 'top 45%', end: 'bottom 45%', scrub: true,
        onToggle: ({ isActive }) => {
          if (isActive) {
            link.setAttribute('aria-current', 'location');
            // On phones the five links scroll sideways: bring the current one into view.
            const strip = link.parentElement!;
            if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: link.offsetLeft - strip.offsetLeft - 16 });
          }
          else link.removeAttribute('aria-current');
        },
      },
    });

    gsap.from(chapter.querySelectorAll('.chapter-title > *'), {
      yPercent: 24, opacity: .25, stagger: .14, ease: 'power2.out',
      scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'top 55%', scrub: SCRUB },
    });
  });

  el.querySelectorAll('[data-odo]').forEach((number) => {
    gsap.fromTo(number.querySelectorAll('.odo-strip'), { y: 0, yPercent: 0 }, {
      yPercent: (_, strip) => -Number(strip.dataset.digit) * 10,
      duration: .85, stagger: .07, ease: 'power3.out',
      scrollTrigger: { trigger: number, start: 'top 92%', once: true },
    });
  });

  const quote = el.querySelector('[data-quote]');
  if (quote) {
    gsap.timeline({
      scrollTrigger: { trigger: quote, start: 'top 88%', toggleActions: 'play none none reverse' },
    }).add(assembleQuote(quote)).from(select('.finale-line > *'), {
      y: 22, opacity: 0, stagger: .2, duration: .65,
    }, .1);
  }
  return () => {
    mm.revert();
    start.removeEventListener('click', jump);
    links.forEach((link) => {
      link.removeEventListener('click', jump);
      link.removeAttribute('aria-current');
    });
  };
}
