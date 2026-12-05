import test from 'node:test';
import assert from 'node:assert/strict';
import { createShowcaseDiscovery, shuffleShowcases } from '../js/showcase-discovery.mjs';

test('Discovery clips at twelve, avoids duplicates and changes the lead card', () => {
  const rows = Array.from({length: 36}, (_,i) => ({demoId:'demo-'+i}));
  const pick = shuffleShowcases([...rows, rows[0]], '', () => 0);
  assert.equal(pick.length, 12);
  assert.equal(new Set(pick.map(row=>row.demoId)).size, 12);
  assert.notEqual(shuffleShowcases(rows,pick[0].demoId,()=>0)[0].demoId,pick[0].demoId);
});

test('Public discovery samples bounded pages and cycles through the directory', async () => {
  const options=[];
  const browse=createShowcaseDiscovery(()=>0);
  const api=async opts=>{
    options.push(opts);
    return {rows:Array.from({length:20},(_,i)=>({id:opts.sort+'-'+(opts.offset+i)})),hasMore:true};
  };
  assert.equal((await browse.live(api)).rows.length,12);
  await browse.live(api);
  await browse.live(api);
  assert.notEqual(options[0].sort,options[1].sort);
  assert.equal(options[2].offset,20);
});
