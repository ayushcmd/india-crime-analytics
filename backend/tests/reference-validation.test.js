const {test}=require('node:test');
const assert=require('node:assert/strict');
const {KEY,referenceValidator}=require('../src/config/referenceValidation');
const {loadReferences}=require('../src/scripts/stageReferences');
const {auditPipeline,invalidKeyPipeline}=require('../src/scripts/auditCrimeKeys');
test('new staged collections require canonical key, source and explicit null denominators',async()=>{
 for(const ref of await loadReferences()){
  const v=referenceValidator(ref).$jsonSchema;
  assert.deepEqual(Object.keys(KEY),['state','year','measure','datasetVersion']);
  assert.equal(v.properties.state.enum.length,36);
  assert.deepEqual(v.properties.year.enum,ref.spec.years);
  assert.equal(v.properties.count.multipleOf,1);
  assert.equal(v.properties.population.bsonType,'null');
  assert.equal(v.properties.crimeRate.bsonType,'null');
  assert.ok(v.required.includes('datasetVersion'));
 }
});
test('read-only audit includes measure/version and separates full duplicate totals from sample',()=>{
 const p=auditPipeline();
 assert.ok(p[0].$group._id.measure);assert.ok(p[0].$group._id.datasetVersion);
 assert.equal(p[2].$facet.sample.at(-1).$limit,100);
 assert.ok(p[2].$facet.summary[0].$group.excessRows);
 assert.equal(invalidKeyPipeline().at(-1).$count,'rowsWithIncompleteKeys');
});
