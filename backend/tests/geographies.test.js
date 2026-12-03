const {test}=require('node:test');
const assert=require('node:assert/strict');
const {states,historical}=require('../src/config/geographies');
test('28 states and 8 union territories with unique IDs and codes',()=>{
 assert.equal(states.filter(s=>s.type==='state').length,28);
 assert.equal(states.filter(s=>s.type==='union territory').length,8);
 assert.equal(new Set(states.map(s=>s.code)).size,36);
 assert.equal(new Set(states.map(s=>s.id)).size,36);
 assert.equal(states[0].name,'Maharashtra');
 assert.equal(states[4].name,'Uttar Pradesh');
});
test('boundary changes are explicit',()=>{
 assert.equal(historical.find(s=>s.code==='LA').validFrom,'2019-10-31');
 assert.equal(historical.find(s=>s.code==='DH').validFrom,'2020-01-26');
});
