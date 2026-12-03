const {test}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {DEMO_URI,replaceDemoRecords}=require('../src/config/demoSeed');
const {generateData}=require('../src/seedData');
const uri=process.env.MONGO_TEST_URI;
test('real MongoDB demo replacement is idempotent and failed staging preserves the prior collection',{skip:!uri},async()=>{
 // Only a disposable Actions service is allowed. Never point at production.
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 assert.equal(process.env.CI,'true');
 assert.equal(uri,DEMO_URI);
 await mongoose.connect(uri,{autoIndex:false,serverSelectionTimeoutMS:10000});
 try{
  const db=mongoose.connection.db;
  assert.equal(db.databaseName,'crime-data-demo');
  assert.equal(await db.collection('crimes').countDocuments(),0,'expected fresh disposable CI database');
  const rows=generateData().slice(0,4);
  await replaceDemoRecords(db,'crimes',rows);
  await replaceDemoRecords(db,'crimes',rows);
  const before=await db.collection('crimes').find({}).sort({state:1,year:1,category:1}).toArray();
  assert.equal(before.length,rows.length);
  assert.ok(before.every(r=>r.dataKind==='synthetic-demo'));
  assert.ok((await db.collection('crimes').indexes()).some(i=>i.unique&&i.key.state===1&&i.key.year===1&&i.key.category===1));
  const failingDb={databaseName:db.databaseName,collection:name=>db.collection(name),createCollection:async name=>{
   const stage=await db.createCollection(name);
   return {createIndex:(...args)=>stage.createIndex(...args),insertMany:async records=>{
    await stage.insertMany(records.slice(0,1));
    throw Error('forced staging failure after insert');
   },countDocuments:()=>stage.countDocuments(),rename:(...args)=>stage.rename(...args)};
  }};
  await assert.rejects(replaceDemoRecords(failingDb,'crimes',rows.map(r=>({...r,count:r.count+1}))),/forced staging failure/);
  const after=await db.collection('crimes').find({}).sort({state:1,year:1,category:1}).toArray();
  assert.deepEqual(after,before);
  assert.equal((await db.listCollections().toArray()).filter(c=>c.name.startsWith('demo_stage_')).length,0);
 }finally{await mongoose.disconnect();}
});
