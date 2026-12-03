const {test}=require('node:test');
const assert=require('node:assert/strict');
const Crime=require('../src/models/Crime');
const base={state:'Bihar',year:2024,category:'Theft',count:0,population:1000};
test('zero count yields zero rate, missing population yields null',async()=>{
 const zero=new Crime(base);await zero.validate();assert.equal(zero.crimeRate,0);
 const missing=new Crime({...base,population:null});await missing.validate();assert.equal(missing.crimeRate,null);
});
test('invalid years, populations and counts rejected',async()=>{
 for(const patch of [{count:-1},{count:1.2},{population:0},{year:2024.5},{year:2101},{state:' '}]){
  await assert.rejects(new Crime({...base,...patch}).validate());
 }
});
