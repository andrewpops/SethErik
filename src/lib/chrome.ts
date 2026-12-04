// Small interface behaviours shared by every page: the phone menu, the ticker's pause button and
// the copy box. Listeners are delegated to the document because the router swaps <body> on each page.

function menu(): HTMLDialogElement | null {
  return document.querySelector<HTMLDialogElement>('[data-menu]:not([data-interlude] *)');
}

async function copyText(box: HTMLElement) {
  const text = box.querySelector('[data-copy-text]')?.textContent?.trim() ?? '';
  const status = box.querySelector<HTMLElement>('[data-copy-status]');
  if (!status) return;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Copied';
  } catch {
    status.textContent = 'Select the text and copy it';
  }
  window.setTimeout(() => { status.textContent = ''; }, 2000);
}

export function startChrome() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-menu-open]')) {
      menu()?.showModal();
      return;
    }
    // Close on the Close button, and on any link inside the menu so the page swap starts clean.
    if (target.closest('[data-menu-close]') || target.closest('[data-menu] a')) {
      menu()?.close();
      if (target.closest('[data-menu-close]')) document.querySelector<HTMLElement>('[data-menu-open]')?.focus();
      return;
    }

    const pause = target.closest<HTMLButtonElement>('[data-ticker-pause]');
    if (pause) {
      const ticker = pause.closest<HTMLElement>('.ticker');
      if (!ticker) return;
      const paused = ticker.toggleAttribute('data-paused');
      pause.textContent = paused ? 'Play' : 'Pause';
      pause.setAttribute('aria-pressed', String(paused));
      return;
    }

    const copy = target.closest('[data-copy]');
    if (copy) {
      const box = copy.closest<HTMLElement>('.copy-box');
      if (box) void copyText(box);
    }
  });
}
