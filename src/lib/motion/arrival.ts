// Tells the hero when a page has been fully revealed, so the beat never plays under a cover.
// Interlude fires interlude:leave when a navigation starts and interlude:idle when it's over.
let pending: Promise<void> | null = null;
let resolve: (() => void) | null = null;

document.addEventListener('interlude:leave', () => {
  pending = new Promise<void>((r) => { resolve = r; });
});
document.addEventListener('interlude:idle', () => {
  resolve?.();
  pending = null;
  resolve = null;
});

/** True while a page transition is still running. */
export function arriving(): boolean {
  return pending !== null;
}

/** Resolves once the current navigation (if any) has finished revealing the page. */
export function arrived(): Promise<void> {
  return pending ?? Promise.resolve();
}
