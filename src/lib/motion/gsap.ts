// One place to register GSAP plugins and the brand eases (docs/DESIGN.md § Motion System).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase);

// Mirrors --ease-out and --ease-in-out in tokens.css.
CustomEase.create('expoOut', '0.16,1,0.3,1');
CustomEase.create('expoInOut', '0.87,0,0.13,1');

gsap.defaults({ ease: 'expoOut', duration: 0.7 });

export { gsap, ScrollTrigger, SplitText };

/**
 * The one smoothing value for every scroll-linked move, so neighbouring sections answer the scroll
 * at the same speed. Seconds for the playhead to catch up with the scroll position.
 */
export const SCRUB = 0.4;

/** True when motion should be skipped (the OS setting). */
export function motionReduced(): boolean {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.motion === 'reduce'
  );
}
