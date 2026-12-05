import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { skyForRoute } from '../js/page-sky.mjs';

const routeThemes = [
  ['home',undefined,'home'], ['events',undefined,'events'], ['players',undefined,'players'],
  ['players','742227144','uid'], ['builds','build','build'], ['saved','snapshot','saved'],
  ['users','name','profile'], ['build-score',undefined,'rankings'], ['tier-list',undefined,'tier-list'],
  ['database',undefined,'database'], ['characters',undefined,'characters'], ['weapons',undefined,'weapons'],
  ['artifacts',undefined,'artifacts'], ['tools',undefined,'progress'], ['tools','wish','wish'],
  ['tools','calculator','calculator'], ['my-collection',undefined,'collection'],
  ['achievements',undefined,'achievements'], ['settings','privacy','settings'],
];
test('quiet backgrounds map navigation routes to distinct local motives', () => {
  const css = readFileSync(new URL('../assets/leyra-quiet-sky.css',import.meta.url),'utf8');
  for(const [section,id,theme] of routeThemes) {
    assert.equal(skyForRoute(section,id),theme);
    assert.ok(css.includes('body[data-sky="'+theme+'"]'));
  }
  assert.ok(css.includes('background-attachment:scroll;'));
  assert.ok(!css.includes('background-attachment:fixed'));
});
test('classic preview keeps the legacy route backdrop behavior', () => {
  assert.equal(skyForRoute('events',undefined,true),'home');
  assert.equal(skyForRoute('players','742227144',true),'uid');
  assert.equal(skyForRoute('tools','calculator',true),'home');
  assert.equal(skyForRoute('tier-list',undefined,true),'tier-list');
});

test('Teyvat night has a local starfield and a distinct palette per route', () => {
  const css = readFileSync(new URL('../assets/leyra-aurora-sky.css',import.meta.url),'utf8');
  const swatches = new Set();
  for (const [, , theme] of routeThemes) {
    if (theme === 'home') continue;
    const rule = css.split('body[data-sky="'+theme+'"] {')[1]?.split('}')[0];
    assert.match(rule, /--aurora-light:#[a-f0-9]{6};/);
    assert.ok(!swatches.has(rule), theme);
    swatches.add(rule);
  }
  assert.ok(css.includes('background-attachment: scroll;'));
  assert.ok(css.includes('url("./leyra-aurora-starlight.svg")'));
  assert.ok(!css.includes('background-attachment: fixed'));
});
