const {test}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {URI,DB}=require('../src/scripts/stageReferences');
const {comparisonPipeline}=require('../src/config/comparisonRate');
test('Mongo rates use only one valid integer count and population per state',{skip:!process.env.REFERENCE_TEST_URI},async()=>{
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.CI,'true');assert.equal(process.env.REFERENCE_TEST_URI,URI);
 await mongoose.connect(URI,{autoIndex:false,serverSelectionTimeoutMS:10000});
 try{
  const db=mongoose.connection.db;assert.equal(db.databaseName,DB);
  const c=await db.createCollection('rate_fixture_only');
  const rows=[
   ['Small',2024,'A',10,1000],['Large',2024,'A',100,100000],
   ['Overlap',2024,'A',10,1000],['Overlap',2024,'B',20,1000],
   ['Duplicate',2024,'A',2,100],['Duplicate',2024,'A',2,100],
   ['Missing',2024,'A',3,null],['Zero',2024,'A',3,0],
   ['Fraction',2024,'A',3,1.5],['FractionCount',2024,'A',3.5,100],
   ['Unsafe',2024,'A',3,Number.MAX_SAFE_INTEGER+1],
   ['Text',2024,'A',3,'100'],['Negative',2024,'A',-1,100],
   ['MultiYear',2024,'A',5,100],['MultiYear',2023,'A',4,100],
   ['ActualZero',2024,'A',0,100]
  ].map(([state,year,category,count,population])=>({state,year,category,count,population}));
  await c.insertMany(rows);
  const result=await c.aggregate(comparisonPipeline({year:2024})).toArray(),map=new Map(result.map(r=>[r._id,r.avgRate]));
  assert.equal(map.get('Small'),1000);assert.equal(map.get('Large'),100);
  for(const name of ['Overlap','Duplicate','Missing','Zero','Fraction','FractionCount','Unsafe','Text','Negative'])assert.equal(map.get(name),null,name);
  assert.equal(map.get('ActualZero'),0);
  assert.equal((await c.aggregate(comparisonPipeline({state:'MultiYear'})).toArray())[0].avgRate,null);
  assert.equal((await c.aggregate(comparisonPipeline({state:'Overlap',year:2024,category:'A'})).toArray())[0].avgRate,1000);
  // Distinct jurisdiction rates are not averaged to claim a national rate.
  assert.ok(result.every(r=>r._id!=='All India'&&r.rateMethod==='single-record-population-v1'));
 }finally{await mongoose.disconnect()}
});
