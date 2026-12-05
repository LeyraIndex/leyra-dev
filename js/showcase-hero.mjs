import { motionPreference } from './motion-preference.mjs?v=20261205.reduce-motion';

const scenes = Object.freeze([
  ['mondstadt','50% 53%'], ['liyue','50% 42%'], ['inazuma','55% 55%'],
  ['sumeru','50% 40%'], ['fontaine','50% 49%'], ['natlan','50% 50%'], ['snezhnaya','50% 44%'],
]);

export function connectShowcaseHero(root) {
  const layers = [...root.querySelectorAll('[data-showcase-hero-frame]')];
  if (layers.length !== 2) return;
  let active = 0, next = 1, generation = 0, timer;
  const canRotate = () => layers[0].isConnected && !motionPreference.matches && !document.hidden;
  function schedule() {
    clearTimeout(timer);
    generation++;
    if (canRotate()) timer = setTimeout(advance, 5000);
  }
  async function advance() {
    if (!canRotate()) return;
    const run = generation;
    const hidden = layers[1 - active];
    const [region, focus] = scenes[next];
    next = (next + 1) % scenes.length;
    hidden.src = 'assets/home/official-' + region + '.webp';
    hidden.style.objectPosition = focus;
    try { await hidden.decode(); }
    catch {
      if (run === generation) schedule();
      return;
    }
    if (run !== generation || !canRotate()) return;
    hidden.setAttribute('data-visible', '');
    layers[active].removeAttribute('data-visible');
    active = 1 - active;
    schedule();
  }
  document.addEventListener('visibilitychange', schedule);
  motionPreference.addEventListener('change', schedule);
  schedule();
  return () => {
    generation++;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', schedule);
    motionPreference.removeEventListener('change', schedule);
  };
}
