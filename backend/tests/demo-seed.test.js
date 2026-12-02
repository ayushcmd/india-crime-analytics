const {test} = require('node:test');
const assert = require('node:assert/strict');
const {DEMO_URI,assertDemoTarget,replaceDemoRecords} = require('../src/config/demoSeed');
const {generateData} = require('../src/seedData');
test('demo seed is deterministic and refuses production or remote targets', () => {
  assert.deepEqual(generateData(), generateData());
  assert.throws(()=>assertDemoTarget('production',DEMO_URI));
  assert.throws(()=>assertDemoTarget('development','mongodb://example.com/crime-data-demo'));
  assert.throws(()=>assertDemoTarget('development','mongodb://127.0.0.1:27017/crime-data'));
  assert.doesNotThrow(()=>assertDemoTarget('development',DEMO_URI));
});
test('staging insertion failure never renames destination', async () => {
  let renamed=false, cleaned=false;
  const db={databaseName:'crime-data-demo',createCollection:async()=>({createIndex:async()=>{},insertMany:async()=>{throw Error('failure')},rename:async()=>{renamed=true}}),collection:()=>({drop:async()=>{cleaned=true}})};
  await assert.rejects(replaceDemoRecords(db,'crimes',generateData()),/failure/);
  assert.equal(renamed,false); assert.equal(cleaned,true);
});
test('duplicate data is rejected before staging', async () => {
  const row=generateData()[0];
  await assert.rejects(replaceDemoRecords({databaseName:'crime-data-demo',createCollection:()=>assert.fail('staging called')},'crimes',[row,row]),/duplicate/);
});
test('only isolated demo destination is accepted', async()=> {
  await assert.rejects(replaceDemoRecords({databaseName:'crime-data'},'crimes',generateData()),/Unsafe/);
});
