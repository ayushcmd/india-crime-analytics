const {test}=require('node:test');
const assert=require('node:assert/strict');
const {scopeFromContext,filterFor,pipeline,trendPipeline,loadEvidence,deterministicSummary}=require('../src/config/researchEvidence');
test('scope uses exact allowed scalar filters only',()=>{
 const s=scopeFromContext({year:2024,state:'Bihar',category:'Theft',untrusted:{$where:'x'}});
 assert.deepEqual(filterFor(s),{year:2024,state:'Bihar',category:'Theft'});
 assert.deepEqual(pipeline(s)[0],{$match:{year:2024,state:'Bihar',category:'Theft'}});
 assert.deepEqual(trendPipeline(s)[0],{$match:{state:'Bihar',category:'Theft'}});
 assert.throws(()=>scopeFromContext({year:2024,state:{$ne:'x'}}));
 assert.throws(()=>scopeFromContext({year:2024.5}));
});
test('evidence includes explicit scope, source paths and missing-data distinction',async()=>{
 const Model={aggregate:p=>({option:async()=>p.some(s=>s.$facet)?[{summary:[],states:[],categories:[]}]:[]})};
 const e=await loadEvidence(Model,{year:2024,state:'Bihar'});
 assert.equal(e.recordSum,null);
 assert.equal(e.rowCount,0);
 assert.equal(e.provenance,'unverified');
 assert.ok(e.sourcePaths[0].includes('state=Bihar'));
 assert.match(deterministicSummary(e),/No matching records/);
});
