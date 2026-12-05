export const reducedMotionKey = 'leyra.reduce-motion';
const system = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const motion = new EventTarget();

function read() {
  try { return globalThis.localStorage?.getItem(reducedMotionKey) === '1'; }
  catch { return false; }
}

let enabled = read();
let effective;
Object.defineProperty(motion,'matches',{get:()=>Boolean(enabled || system?.matches)});

function apply() {
  const next = motion.matches;
  globalThis.document?.documentElement.toggleAttribute('data-leyra-reduce-motion', next);
  if (next !== effective) {
    effective = next;
    motion.dispatchEvent(new Event('change'));
  }
}

export const motionPreference = motion;
export const userReducedMotion = () => enabled;

export function setReducedMotion(value) {
  enabled = Boolean(value);
  let stored = false;
  try {
    if (enabled) globalThis.localStorage.setItem(reducedMotionKey,'1');
    else globalThis.localStorage.removeItem(reducedMotionKey);
    stored = true;
  } catch { /* Still apply it for this visit. */ }
  apply();
  return stored;
}

system?.addEventListener('change',apply);
globalThis.addEventListener?.('storage',event=>{
  if (event.key !== reducedMotionKey && event.key !== null) return;
  enabled = read();
  apply();
});
apply();
