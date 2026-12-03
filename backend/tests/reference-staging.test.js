const {test}=require('node:test');
const assert=require('node:assert/strict');
const {URI,loadReferences,assertTarget,validateReference,sources}=require('../src/scripts/stageReferences');
test('dry-run validates source-backed datasets without combining overlapping measures',async()=>{
 const refs=await loadReferences();
 assert.deepEqual(refs.map(r=>r.rows.length),[108,180,108,108,108]);
 assert.equal(new Set(refs.map(r=>r.collection)).size,5);
 assert.ok(refs.every(r=>r.rows.every(x=>x.population===null&&x.crimeRate===null&&x.measure===r.spec.measure)));
 assert.throws(()=>assertTarget('production',URI));
 assert.throws(()=>assertTarget('development','mongodb://127.0.0.1:27017/crime-data'));
 assert.throws(()=>assertTarget('development','mongodb://example.com/crime-data-verified-staging'));
 assert.throws(()=>validateReference({years:[2025],national:[1]},sources[0]));
 assert.equal(refs.reduce((n,r)=>n+r.rows.length,0),612);
 assert.ok(refs.every(r=>r.rows.every(x=>x.year<=2024&&x.sourceUrl&&x.sourcePublished&&x.sourceReference)));
 assert.equal(refs[2].rows.find(r=>r.state==='Bihar'&&r.year===2021).count,186006);
});
