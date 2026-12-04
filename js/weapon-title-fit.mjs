const selector = '.card-weapon strong';

export function fitWeaponTitles(root) {
  for (const title of root.querySelectorAll(selector)) {
    title.removeAttribute('data-weapon-title-wrap');
    title.style.removeProperty('font-size');
    const style = getComputedStyle(title);
    if (style.whiteSpace !== 'nowrap' || title.clientWidth === 0 || title.scrollWidth <= title.clientWidth) continue;
    const base = Number.parseFloat(style.fontSize);
    if (!Number.isFinite(base)) continue;
    // Keep a readable floor for unusually long names or very narrow cards.
    const min = Math.min(title.clientWidth < 260 ? 15 : 18, base);
    let next = base;
    for (let pass = 0; pass < 3 && title.scrollWidth > title.clientWidth && next > min; pass++) {
      next = Math.max(min, Math.floor(next * (title.clientWidth - 1) / title.scrollWidth * 10) / 10);
      title.style.fontSize = next + 'px';
    }
    if (title.scrollWidth > title.clientWidth) title.setAttribute('data-weapon-title-wrap', '');
  }
}

export function connectWeaponTitleFit(root) {
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; fitWeaponTitles(root); });
  };
  if (typeof ResizeObserver === 'function') new ResizeObserver(schedule).observe(root);
  else window.addEventListener('resize', schedule);
  new MutationObserver(records => {
    if (records.some(record => Array.from(record.addedNodes).some(node =>
      node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector))
    ))) schedule();
  }).observe(root, { childList: true, subtree: true });
  document.fonts?.ready.then(schedule);
  schedule();
}
