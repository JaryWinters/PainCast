// Run with: node --test
const test=require('node:test');
const assert=require('node:assert');
const{painScore,migraineScore,levelFromScore,migraineLevelLabel}=require('../js/scoring.js');
const{esc,fmtDate}=require('../js/util.js');

const calm={pressure:1018,humidity:50,rain:0,swing:3,pressureDrop:0,pressureRise:0,tempMax:18,wind:10,wmo:1};
const stormy={pressure:990,humidity:92,rain:25,swing:18,pressureDrop:9,pressureRise:0,tempMax:31,wind:65,wmo:95};

test('calm weather scores minimal',()=>{
  assert.strictEqual(painScore(calm),0);
  assert.strictEqual(levelFromScore(painScore(calm)),1);
  assert.strictEqual(migraineScore(calm),0);
  assert.strictEqual(migraineLevelLabel(0),null);
});
test('stormy weather scores severe and is capped at 100',()=>{
  assert.strictEqual(painScore(stormy),100);
  assert.strictEqual(levelFromScore(100),4);
  assert.ok(migraineScore(stormy)>=65);
  assert.ok(migraineScore({...stormy,pressureDrop:30,pressure:900})<=100);
});
test('lower pressure never lowers the pain score',()=>{
  let prev=-1;
  for(const p of [1025,1014,1008,1002,997,990]){
    const s=painScore({...calm,pressure:p});
    assert.ok(s>=prev,`pressure ${p}`);prev=s;
  }
});
test('level thresholds',()=>{
  assert.deepStrictEqual([0,19,20,39,40,64,65,100].map(levelFromScore),[1,1,2,2,3,3,4,4]);
});
test('migraine reacts to pressure rises as well as drops',()=>{
  assert.ok(migraineScore({...calm,pressureRise:8})>migraineScore(calm));
});
test('esc neutralises HTML',()=>{
  assert.strictEqual(esc('<img src=x onerror="a()">&\''),'&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;');
  assert.strictEqual(esc(null),'');
});
test('fmtDate ignores time zones and escapes junk',()=>{
  assert.strictEqual(fmtDate('2026-12-03T23:30:00.000Z'),'Thursday, 3 Dec 2026');
  assert.strictEqual(fmtDate('<b>x</b>'),'&lt;b&gt;x&lt;/b&gt;');
});
