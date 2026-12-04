// The open quote assembling: one ball, a ball with its tail, then the full opener (BRAND.md Exploratory tier).
import { gsap } from './gsap';

const COMMA = 'M0,50C0,27 13,8 35.5,0.3Q38,-0.2 37.4,1.5C30.5,7 28,17 30,32.7A20,20 0 1 1 0,50Z';
const SVG = 'http://www.w3.org/2000/svg';

/** The quote as an element, for places that can't use OpenQuote.astro (transition layers). Same geometry. */
export function quoteElement(className = ''): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '-0.5 -0.5 93 71');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.dataset.quote = '';
  if (className) svg.setAttribute('class', className);
  [0, 52].forEach((x) => {
    const g = document.createElementNS(SVG, 'g');
    g.dataset.comma = '';
    g.setAttribute('transform', `translate(${x} 0)`);
    const tail = document.createElementNS(SVG, 'path');
    tail.setAttribute('class', 'tail');
    tail.setAttribute('d', COMMA);
    tail.setAttribute('fill', 'currentColor');
    const ball = document.createElementNS(SVG, 'circle');
    ball.setAttribute('class', 'ball');
    ball.setAttribute('cx', '20');
    ball.setAttribute('cy', '50');
    ball.setAttribute('r', '20');
    ball.setAttribute('fill', 'currentColor');
    g.append(tail, ball);
    svg.append(g);
  });
  return svg;
}

/** Expects an <svg data-quote> holding two <g data-comma>, each with a .ball and a .tail. */
export function assembleQuote(svg: Element): gsap.core.Timeline {
  const commas = gsap.utils.toArray<SVGGElement>(svg.querySelectorAll('[data-comma]'));
  const tl = gsap.timeline();
  commas.forEach((comma, i) => {
    const ball = comma.querySelector('.ball');
    const tail = comma.querySelector('.tail');
    tl.from(ball, { scale: 0, transformOrigin: '50% 50%', duration: 0.28, ease: 'expoOut' }, i * 0.18)
      .from(tail, { scaleY: 0.2, autoAlpha: 0, transformOrigin: '50% 100%', duration: 0.32, ease: 'expoOut' }, i * 0.18 + 0.14);
  });
  return tl;
}
