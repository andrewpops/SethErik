// Home page moves 10 to 14: each takes one element and returns its cleanup, like reveals.ts.
// Rules that draw are a pseudo-element scaled by the --draw custom property (site.css); it rests at 1.
import { gsap, ScrollTrigger } from './gsap';

type Cleanup = () => void;

/** Move 10: the credits' 2px rule runs left to right, then the names rise out of their rows. */
export function appeared(el: HTMLElement): Cleanup {
  const names = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('li > span'));
  gsap.set(el, { '--draw': 0 });
  gsap.set(names, { yPercent: 120 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  tl.to(el, { '--draw': 1, duration: 1, ease: 'expoInOut' }, 0)
    .to(names, { yPercent: 0, duration: 0.7, stagger: 0.05 }, 0.3);
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set([el, ...names], { clearProps: 'all' });
  };
}

/** Move 11: the three doors open in turn. Each photo is uncovered from the foot up, then its rule runs and its name rises. */
export function doors(el: HTMLElement): Cleanup {
  const items = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.door'));
  const touched: Element[] = [];
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 78%', once: true } });
  items.forEach((door, i) => {
    const media = door.querySelector('.door-media');
    const img = door.querySelector('img');
    const text = door.querySelector('.door-text');
    const at = i * 0.12;
    if (media) {
      touched.push(media);
      tl.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expoInOut', clearProps: 'clipPath' }, at);
    }
    if (img) {
      touched.push(img);
      // The transform is cleared at the end so the CSS hover scale can take over.
      tl.fromTo(img, { scale: 1.2 }, { scale: 1, duration: 1.3, clearProps: 'transform' }, at);
    }
    if (text) {
      touched.push(text, ...Array.from(text.children));
      tl.fromTo(text, { '--draw': 0 }, { '--draw': 1, duration: 0.8 }, at + 0.35)
        .from(text.children, { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.06, clearProps: 'all' }, at + 0.5);
    }
  });
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(touched, { clearProps: 'all' });
  };
}

/** Move 12: each talk row's number and text rise, then its hairline runs under it; rows entering together are staggered. */
export function rows(el: HTMLElement): Cleanup {
  const items = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.row'));
  const inner = items.flatMap((r) => Array.from(r.children));
  gsap.set(items, { '--draw': 0 });
  gsap.set(inner, { y: 20, autoAlpha: 0 });
  const triggers = ScrollTrigger.batch(items, {
    start: 'top 86%',
    once: true,
    onEnter: (batch) => {
      (batch as HTMLElement[]).forEach((row, i) => {
        gsap.to(row.children, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, delay: i * 0.08 });
        gsap.to(row, { '--draw': 1, duration: 0.9, ease: 'expoInOut', delay: i * 0.08 + 0.1 });
      });
    },
  });
  return () => {
    triggers.forEach((t) => t.kill());
    gsap.killTweensOf([...items, ...inner]);
    gsap.set([...items, ...inner], { clearProps: 'all' });
  };
}

/** Move 13: a photo drifts a little inside its frame as the page passes. Images only, never type. */
export function drift(el: HTMLElement): Cleanup {
  const img = el.querySelector('img');
  if (!img) return () => {};
  const tween = gsap.fromTo(img, { yPercent: -3, scale: 1.08 }, {
    yPercent: 3, scale: 1.08, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
  });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(img, { clearProps: 'transform' });
  };
}

// The open quote, as drawn in the lockup (same path as --quote-pattern in site.css). Never rotated or mirrored.
const MARK = 'M0,50C0,27 13,8 35.5,0.3Q38,-0.2 37.4,1.5C30.5,7 28,17 30,32.7A20,20 0 1 1 0,50ZM52,50C52,27 65,8 87.5,0.3Q90,-0.2 89.4,1.5C82.5,7 80,17 82,32.7A20,20 0 1 1 52,50Z';
// The half-drop tile, matching the static CSS tile (99 x 153, two marks at 0.375).
const TILE_W = 99, TILE_H = 153, MARK_SCALE = 0.375;
// Offset 24px down to match the CSS tile's background-position, so the first row clears the wall's top edge.
const SPOTS = [[6, 36], [55.5, 112.5]];
const REACH = 240; // px around the pointer that answers it
const REST = 0.16, LIT = 0.36, LIFT = 5;

/**
 * Move 14: the quote pattern on the green wall. The static tile is swapped for the same marks drawn one by
 * one, so the ones near the pointer deepen and lift a few pixels and settle back when it moves on. The whole
 * grid also drifts slower than the wall. Fine pointers only for the hover; the drift runs everywhere.
 */
export function pattern(el: HTMLElement): Cleanup {
  const wall = el.parentElement;
  if (!wall) return () => {};
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('focusable', 'false');
  el.append(svg);
  el.classList.add('is-live');

  type Mark = { cx: number; cy: number; y: gsap.QuickToFunc; o: gsap.QuickToFunc; path: SVGPathElement };
  let marks: Mark[] = [];

  const build = () => {
    marks.forEach((m) => gsap.killTweensOf(m.path));
    svg.replaceChildren();
    marks = [];
    const { width, height } = el.getBoundingClientRect();
    for (let ty = -TILE_H; ty < height; ty += TILE_H) {
      for (let tx = 0; tx < width; tx += TILE_W) {
        SPOTS.forEach(([sx, sy]) => {
          const x = tx + sx, y = ty + sy;
          if (y < -60 || y > height) return;
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('transform', `translate(${x} ${y}) scale(${MARK_SCALE})`);
          const path = document.createElementNS(NS, 'path');
          path.setAttribute('d', MARK);
          g.append(path);
          svg.append(g);
          marks.push({
            cx: x + 46 * MARK_SCALE, cy: y + 35 * MARK_SCALE, path,
            y: gsap.quickTo(path, 'y', { duration: 0.6, ease: 'expoOut' }),
            o: gsap.quickTo(path, 'opacity', { duration: 0.6, ease: 'expoOut' }),
          });
        });
      }
    }
  };
  build();

  let frame = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(build);
  });
  ro.observe(el);

  const driftTween = gsap.fromTo(svg, { y: -12 }, {
    y: 12, ease: 'none',
    scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: true },
  });

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = svg.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    marks.forEach((m) => {
      const t = Math.max(0, 1 - Math.hypot(m.cx - px, m.cy - py) / REACH);
      const k = t * t * (3 - 2 * t); // smoothstep, so the edge of the reach is soft
      m.y(-LIFT * k / MARK_SCALE);
      m.o(REST + (LIT - REST) * k);
    });
  };
  const onLeave = () => marks.forEach((m) => { m.y(0); m.o(REST); });
  wall.addEventListener('pointermove', onMove);
  wall.addEventListener('pointerleave', onLeave);

  return () => {
    wall.removeEventListener('pointermove', onMove);
    wall.removeEventListener('pointerleave', onLeave);
    cancelAnimationFrame(frame);
    ro.disconnect();
    driftTween.scrollTrigger?.kill();
    driftTween.kill();
    marks.forEach((m) => gsap.killTweensOf(m.path));
    svg.remove();
    el.classList.remove('is-live');
  };
}
