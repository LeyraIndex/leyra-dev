import test from 'node:test';
import assert from 'node:assert/strict';

test('motion respects browser preference, the device setting, and another tab', async () => {
  const values = new Map(), device = new EventTarget(), events = new EventTarget();
  const attrs = new Set();
  device.matches = false;
  globalThis.matchMedia = () => device;
  globalThis.localStorage = {
    getItem:key=>values.get(key), setItem:(key,val)=>values.set(key,val), removeItem:key=>values.delete(key),
  };
  globalThis.document = {documentElement:{toggleAttribute(key,on){if (on) attrs.add(key); else attrs.delete(key);}}};
  globalThis.addEventListener = events.addEventListener.bind(events);
  const { motionPreference, reducedMotionKey, userReducedMotion, setReducedMotion } = await import('../js/motion-preference.mjs');
  const changes = [];
  motionPreference.addEventListener('change',()=>changes.push(motionPreference.matches));
  assert.equal(motionPreference.matches,false);
  assert(setReducedMotion(true));
  assert.equal(values.get(reducedMotionKey),'1');
  assert(userReducedMotion());
  assert(attrs.has('data-leyra-reduce-motion'));
  device.matches = true;
  device.dispatchEvent(new Event('change'));
  assert(setReducedMotion(false));
  assert(!userReducedMotion());
  assert(motionPreference.matches);
  device.matches = false;
  device.dispatchEvent(new Event('change'));
  assert(!motionPreference.matches);
  values.set(reducedMotionKey,'1');
  events.dispatchEvent(Object.assign(new Event('storage'),{key:reducedMotionKey}));
  assert(motionPreference.matches);
  assert.deepEqual(changes,[true,false,true]);
});
