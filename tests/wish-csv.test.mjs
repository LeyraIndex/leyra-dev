import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWishCsv, wishCsvHeader } from '../js/wish-csv.mjs';
import { parseWishFile, mergeWishFile } from '../js/wish-data.mjs';

const entries=['301','400','302','200','500','100'].map((banner,i)=>
  '777000001,125000000000000000'+i+','+banner+',2023-02-27 21:00:00,10000052,"Raiden, Shogun",5');
const text=[wishCsvHeader,...entries,'777000002,1250000000000000010,standard,2026-01-03 12:00:00,10000052,,5'].join('\r\n');
test('reads all six banner types, older entries and multiple UIDs without a date cutoff',()=>{
  const parsed=parseWishFile(parseWishCsv('\uFEFF'+text));
  assert.deepEqual(parsed.accounts.map(x=>[x.uid,x.pulls.length]),[['777000001',6],['777000002',1]]);
  assert.deepEqual(parsed.accounts[0].pulls.map(p=>p.banner),['301','301','302','200','500','100']);
  assert.equal(parsed.accounts[0].pulls[0].name,'Raiden, Shogun');
  assert.equal(parsed.accounts[0].pulls[0].time,'2023-02-27 21:00:00');
  const first=mergeWishFile({accounts:[]},parsed).document;
  const again=mergeWishFile(first,parsed);
  assert.deepEqual(again.preview.map(p=>[p.added,p.duplicates]),[[0,6],[0,1]]);
  assert.deepEqual(again.document,first);
});
test('supports semicolon and tab delimiters and ignores extra unrelated columns',()=>{
  for(const sep of [';','\t']){
    const sample=[wishCsvHeader+',ignored','777000001,1250000000000000002,weapon event,2023-02-27 21:00:00,15509,,,unrelated'].join('\n').replaceAll(',',sep);
    const [account]=parseWishFile(parseWishCsv(sample)).accounts;
    assert.equal(account.pulls[0].name,'Thundering Pulse');
    assert.equal(account.pulls[0].rank,5);
    assert.equal(account.pulls[0].id,'1250000000000000002');
  }
});
test('rejects rounded or missing wish IDs, malformed quotes and unknown pools',()=>{
  assert.throws(()=>parseWishCsv(text.replace('1250000000000000000','1.25E+18')),/original wish ID/);
  assert.throws(()=>parseWishCsv(text.replace('1250000000000000000','')),/original wish ID/);
  assert.throws(()=>parseWishCsv(text.replace(',301,',',unknown,')),/unsupported banner/);
  assert.throws(()=>parseWishCsv(text.replace(',"Raiden, Shogun",5',',"Raiden, Shogun"x,5')),/invalid quoted/);
});
