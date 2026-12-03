const {test}=require('node:test');
const assert=require('node:assert/strict');
const {comparisonPipeline}=require('../src/config/comparisonRate');
test('comparison never averages category rates and preserves the query scope',()=>{
 const p=comparisonPipeline({year:2024,state:'Bihar',category:'Theft'});
 assert.deepEqual(p[0],{$match:{year:2024,state:'Bihar',category:'Theft'}});
 assert.equal(JSON.stringify(p).includes('$avg'),false);
 assert.equal(p[2].$project.avgRate.$cond[2],null);
 assert.equal(p[2].$project.rateMethod.$literal,'single-record-population-v1');
});

test('rate expression explicitly guards integer counts and denominators',()=>{const p=comparisonPipeline({});const text=JSON.stringify(p);assert.ok(text.includes('$trunc'));assert.ok(text.includes(String(Number.MAX_SAFE_INTEGER)));assert.ok(!text.includes('$avg'))});
