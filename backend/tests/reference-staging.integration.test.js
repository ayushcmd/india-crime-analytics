const {test}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {URI,DB,loadReferences,stageReference}=require('../src/scripts/stageReferences');
test('local staging stores disjoint immutable versions and refuses changed contents',{skip:!process.env.REFERENCE_TEST_URI},async()=>{
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.CI,'true');assert.equal(process.env.REFERENCE_TEST_URI,URI);
 await mongoose.connect(URI,{autoIndex:false,serverSelectionTimeoutMS:10000});
 try{
  const db=mongoose.connection.db;assert.equal(db.databaseName,DB);
  const refs=await loadReferences();
  for(const r of refs){
   assert.equal(await stageReference(db,r),'staged');
   assert.equal(await stageReference(db,r),'already-staged');
   assert.equal(await db.collection(r.collection).countDocuments(),r.rows.length);
   const index=(await db.collection(r.collection).indexes()).find(i=>i.unique&&i.key.state===1&&i.key.year===1&&i.key.measure===1&&i.key.datasetVersion===1);
   assert.ok(index);
  }
  assert.equal((await db.listCollections({name:'crimes'}).toArray()).length,0);
  const r=refs[0];
  await db.collection(r.collection).updateOne({state:r.rows[0].state,year:r.rows[0].year},{$inc:{count:1}});
  await assert.rejects(stageReference(db,r),/contents differ/);
 }finally{await mongoose.disconnect();}
});
