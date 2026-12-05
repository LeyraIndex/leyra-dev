export function connectShowcaseShelfDrag(list) {
  if (!list) return;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let pointer = null;
  let suppressUntil = 0;
  function finish(event) {
    if (pointer?.id !== event.pointerId) return;
    if (pointer.active) {
      suppressUntil = performance.now() + 300;
      delete list.dataset.dragging;
    }
    const id = pointer.id;
    pointer = null;
    if (list.hasPointerCapture(id)) list.releasePointerCapture(id);
  }
  list.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || list.scrollWidth <= list.clientWidth + 1) return;
    suppressUntil = 0;
    pointer = { id: event.pointerId, x: event.clientX, left: list.scrollLeft, active: false };
  }, options);
  list.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.active && Math.abs(dx) < 6) return;
    if (!pointer.active) {
      pointer.active = true;
      list.dataset.dragging = '';
      list.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    list.scrollLeft = pointer.left - dx;
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(type, finish, options);
  list.addEventListener('pointerleave', event => {
    if (pointer && !pointer.active) finish(event);
  }, options);
  list.addEventListener('dragstart', event => event.preventDefault(), options);
  list.addEventListener('click', event => {
    if (event.detail > 0 && performance.now() < suppressUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, { ...options, capture: true });
  list.addEventListener('keydown', event => {
    if (event.target !== list || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (list.scrollWidth <= list.clientWidth + 1) return;
    event.preventDefault();
    list.scrollLeft += (list.firstElementChild?.getBoundingClientRect().width || 150) *
      (event.key === 'ArrowLeft' ? -1 : 1);
  }, options);
  return () => controller.abort();
}
