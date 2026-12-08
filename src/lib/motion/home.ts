// Home page moves 10, 11 and 14 (13, the photo drift, was cut): each takes one element and returns its cleanup, like reveals.ts.
// Rules that draw are a pseudo-element scaled by the --draw custom property (site.css); it rests at 1.
import { gsap, SCRUB } from './gsap';

type Cleanup = () => void;

/**
 * Move 10: the credits sheet. When the sheet comes into view, each group's 2px rule runs left to right, then
 * the credits land in a random order: the tile (the list item) rises and its logo settles from a slight scale.
 * It plays rather than scrubs, so the shuffle reads as a burst; it resets once the sheet is scrolled back below
 * the fold, so it plays again on the way back down. The logo's own hover transition (on .ww-logo) is untouched.
 */
export function worked(el: HTMLElement): Cleanup {
  const labels = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.ww-label'));
  const tiles = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.ww-group li'));
  const marks = tiles.map((li) => li.querySelector<HTMLElement>('.ww-logo > *') ?? li);
  const order = gsap.utils.shuffle(tiles.map((_, i) => i));
  const tl = gsap.timeline({
    paused: true,
    scrollTrigger: { trigger: el, start: 'top 72%', toggleActions: 'play none none reset' },
  });
  tl.fromTo(labels, { '--draw': 0 }, { '--draw': 1, duration: 0.6, ease: 'power2.inOut', stagger: 0.08 }, 0);
  order.forEach((i, n) => {
    const at = 0.2 + n * 0.055;
    tl.fromTo(tiles[i], { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, at)
      .fromTo(marks[i], { scale: 0.82 }, { scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, at + 0.05);
  });
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set([...labels, ...tiles, ...marks], { clearProps: 'all' });
  };
}

/**
 * Move 11: the three doors open in turn, with the scroll. Each photo is uncovered from the foot up, then its
 * rule runs and its name rises. The photo itself is not scaled: it has a CSS transition for its hover, and a
 * CSS transition fights a scrubbed transform.
 */
export function doors(el: HTMLElement): Cleanup {
  const items = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.door'));
  const touched: Element[] = [];
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'clamp(top 94%)', end: 'clamp(top 46%)', scrub: SCRUB },
  });
  items.forEach((door, i) => {
    const media = door.querySelector('.door-media');
    const text = door.querySelector('.door-text');
    const at = i * 0.15;
    if (media) {
      touched.push(media);
      tl.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' }, at);
    }
    if (text) {
      touched.push(text, ...Array.from(text.children));
      tl.fromTo(text, { '--draw': 0 }, { '--draw': 1, duration: 0.4 }, at + 0.3)
        .fromTo(text.children, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', stagger: 0.06 }, at + 0.4);
    }
  });
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(touched, { clearProps: 'all' });
  };
}

// The open quote, as drawn in the lockup (same path as --quote-pattern in site.css). Never rotated or mirrored.
const MARK = 'M0,50C0,27 13,8 35.5,0.3Q38,-0.2 37.4,1.5C30.5,7 28,17 30,32.7A20,20 0 1 1 0,50ZM52,50C52,27 65,8 87.5,0.3Q90,-0.2 89.4,1.5C82.5,7 80,17 82,32.7A20,20 0 1 1 52,50Z';
// The half-drop tile, matching the static CSS tile (72 x 110.25, two marks at 0.375; tightened 2026-12-08).
const TILE_W = 72, TILE_H = 110.25, MARK_SCALE = 0.375;
// Offset 24px down to match the CSS tile's background-position, so the first row clears the wall's top edge.
const SPOTS = [[4.5, 27], [40.5, 82.125]];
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
    scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: SCRUB },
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
