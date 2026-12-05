import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPaimonWishExport, readPaimonBase, buildLeyraWishExport, readLeyraWishSnapshot } from '../js/wish-paimon-export.mjs';
import { readPaimonExport, assignPaimonUids } from '../js/wish-paimon.mjs';
import { wishItems } from '../js/wish-items.mjs';
const date='2026-11-30 12:00:00';
const wish=(id,banner,name,rank,time=date,itemId=null)=>({id:String(id),banner,rank,name,time,itemId});
const uid='777000001';
const account={uid,pulls:[
  wish(1,'301','Diluc',5),wish(2,'301','Favonius Sword',4),wish(3,'301','Cool Steel',3),
  wish(4,'302','Staff of Homa',5),wish(5,'200',"Wolf’s Gravestone",5),
  wish(6,'500','Chasca',5),wish(7,'100','Noelle',4),
]};
test('round-trips five Paimon banner keys, original UID, dates and item/order without game access',()=>{
  const result=buildPaimonWishExport([account]);
  assert.equal(result.total,7);
  assert.equal(result.skipped,0);
  assert.equal(result.document['wish-uid'],uid);
  assert.equal(result.document.server,'Europe');
  assert.equal(result.document['wish-counter-chronicled'].pulls[0].id,'chasca');
  assert.deepEqual(result.document['wish-counter-character-event'].pulls.map(p=>p.id),['diluc','favonius_sword','cool_steel']);
  assert.deepEqual(result.document['wish-counter-character-event'].pulls.map(p=>p.pity),[1,2,1]);
  const imported=assignPaimonUids(readPaimonExport(result.document,wishItems),[]);
  assert.equal(imported.accounts[0].uid,uid);
  assert.deepEqual(imported.accounts[0].pulls.map(p=>p.rank).sort(),[3,4,4,5,5,5,5]);
});
test('adds isolated accounts and preserves every existing setting and wish list',()=>{
  const base={accounts:'account2', 'wish-uid':uid, 'wish-counter-standard':{total:1,pulls:[{id:'diluc',type:'character',time:date,pity:1}]},
    'account2-wish-uid':'677000002',achievements:{checked:[1,5]}, 'todo-list':['keep'], 'account4-server':'Asia'};
  const orig=structuredClone(base);
  const two={uid:'877000001',pulls:[wish(8,'200',"Skyward Harp",5)]};
  const result=buildPaimonWishExport([account,two],base);
  assert.deepEqual(base,orig);
  for(const key of Object.keys(base).filter(x=>x!=='accounts'))assert.deepEqual(result.document[key],base[key]);
  assert.equal(result.document.accounts,'account2,account5,account6');
  assert.equal(result.document['account5-wish-uid'],uid);
  assert.equal(result.document['account6-wish-uid'],two.uid);
});
test('reports excluded rows instead of inventing unknown items or unmatched event windows',()=>{
  const r=buildPaimonWishExport([{uid,pulls:[
    wish(1,'301','Diluc',5,'2018-01-01 01:00:00'),
    wish(2,'200','Not in catalog',5),
    wish(3,'200','Diluc',4),
    wish(4,'200','local translation',5,'2026-11-30T11:00:00Z','10000016'),
  ]}]);
  assert.equal(r.total,1);
  assert.equal(r.reports[0].items,2);
  assert.equal(r.reports[0].dates,1);
  assert.equal(r.document['wish-counter-standard'].pulls[0].time,date);
});
test('rejects Leyra data or malformed base account lists instead of overwriting them',()=>{
  for (const x of [{format:'leyra.wishes',accounts:[]}, {accounts:'main'}, {accounts:'account2,account2'}, JSON.parse('{"accounts":"","__proto__":{}}'), []]) {
    assert.throws(()=>readPaimonBase(x));
  }
  assert.equal(buildPaimonWishExport([{uid:'477000001',pulls:account.pulls}]).total,0);
});

test('the same file restores exact Leyra IDs and all five Paimon wish types', async () => {
  const snapshot = { format:'leyra.wishes', version:1, accounts:[{
    uid, coverage:[{banner:'301',first:'90071992547409930',last:'90071992547409930',count:1}],
    pulls:[{...account.pulls[0],id:'90071992547409930'}, ...account.pulls.slice(1),
      wish(8,'301','Unknown name',5)],
  }] };
  const result = await buildLeyraWishExport(snapshot);
  const downloaded = JSON.parse(JSON.stringify(result.document));
  assert.equal(result.total,7);
  assert.equal(result.skipped,1);
  assert.deepEqual(await readLeyraWishSnapshot(downloaded), snapshot);
  const paimon = assignPaimonUids(readPaimonExport(downloaded,wishItems),[]);
  assert.equal(paimon.accounts[0].pulls.length,7);
  downloaded['wish-counter-standard'].pulls.push(downloaded['wish-counter-standard'].pulls[0]);
  assert.equal(await readLeyraWishSnapshot(downloaded),null);
  assert.equal(await readLeyraWishSnapshot(snapshot),null);
});
test('existing Paimon backups are preserved but do not leak into Leyra restore', async () => {
  const snapshot = {format:'leyra.wishes',version:1,accounts:[account]};
  const base = { 'wish-uid':'777000002', server:'Europe', achievements:{checked:[3]} };
  const {document} = await buildLeyraWishExport(snapshot,base);
  assert.deepEqual(document.achievements,base.achievements);
  assert.equal(document['wish-uid'],base['wish-uid']);
  assert.equal(document['account2-wish-uid'],uid);
  assert.deepEqual(await readLeyraWishSnapshot(document),snapshot);
});
