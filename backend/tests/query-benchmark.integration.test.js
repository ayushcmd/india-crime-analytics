const {test}=require('node:test');
const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {performance}=require('node:perf_hooks');
const {URI,DB}=require('../src/scripts/stageReferences');
const {sort,publicProjection,queryPage}=require('../src/config/pagination');
const {writeFile}=require('node:fs/promises');
const {join}=require('node:path');
const candidateIndexes=[
 {name:'year_state_category_id',key:{year:-1,state:1,category:1,_id:1}},
 {name:'state_year_category_id',key:{state:1,year:-1,category:1,_id:1}},
 {name:'category_year_state_id',key:{category:1,year:-1,state:1,_id:1}}
];
const scenarios=[{name:'all',filter:{}},{name:'year',filter:{year:2024}},{name:'state',filter:{state:'S10'}},{name:'category',filter:{category:'C03'}},{name:'combined',filter:{year:2024,state:'S10',category:'C03'}}];
function scan(value,found=[]){if(value&&typeof value==='object'){if(typeof value.stage==='string')found.push(value.stage);for(const v of Object.values(value))scan(v,found)}return found;}
async function measure(c,filter){
 const query=()=>c.find(filter,{projection:publicProjection}).sort(sort).limit(100);
 const plan=await query().explain('executionStats');
 const durations=[];
 for(let i=0;i<7;i++){const start=performance.now();await Promise.all([query().toArray(),c.countDocuments(filter)]);durations.push(performance.now()-start)}
 durations.sort((a,b)=>a-b);
 return {stages:[...new Set(scan(plan.queryPlanner.winningPlan))],keysExamined:plan.executionStats.totalKeysExamined,docsExamined:plan.executionStats.totalDocsExamined,returned:plan.executionStats.nReturned,medianMs:Number(durations[3].toFixed(3))};
}
test('local candidate-index benchmark and stable projected pages',{skip:!process.env.REFERENCE_TEST_URI,timeout:90000},async()=>{
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.CI,'true');assert.equal(process.env.REFERENCE_TEST_URI,URI);
 await mongoose.connect(URI,{autoIndex:false,serverSelectionTimeoutMS:10000});
 try{
  const db=mongoose.connection.db;assert.equal(db.databaseName,DB);
  const c=await db.createCollection('query_benchmark_fixture_only');
  const rows=[];
  for(let year=2015;year<=2024;year++)for(let s=0;s<36;s++)for(let cat=0;cat<10;cat++)for(let rep=0;rep<4;rep++)rows.push({year,state:'S'+String(s).padStart(2,'0'),category:'C'+String(cat).padStart(2,'0'),count:rep,population:null,crimeRate:null,dataKind:'synthetic-demo',internalNote:'fixture only'});
  await c.insertMany(rows);
  for(const field of ['year','state','category'])await c.createIndex({[field]:1});
  const before={};for(const s of scenarios)before[s.name]=await measure(c,s.filter);
  for(const idx of candidateIndexes)await c.createIndex(idx.key,{name:idx.name});
  const after={};for(const s of scenarios)after[s.name]=await measure(c,s.filter);
  const ids=[];const filter={year:2024,state:'S10'};
  for(let offset=0;offset<40;offset+=7){const page=await c.find(filter,{projection:publicProjection}).sort(sort).skip(offset).limit(7).toArray();assert.ok(page.every(r=>!Object.hasOwn(r,'internalNote')));ids.push(...page.map(r=>String(r._id)))}
  assert.equal(ids.length,40);assert.equal(new Set(ids).size,40);
  const expected=await c.find(filter).sort(sort).toArray();assert.deepEqual(ids,expected.map(r=>String(r._id)));
  assert.ok(after.year.stages.includes('IXSCAN'));assert.ok(!after.year.stages.includes('SORT'));
  const report={fixtureRows:rows.length,scope:'disposable synthetic fixture, not production latency',candidateIndexes,before,after};
  console.log('QUERY_BENCHMARK '+JSON.stringify(report));
  if(process.env.RUNNER_TEMP)await writeFile(join(process.env.RUNNER_TEMP,'query-benchmark.json'),JSON.stringify(report,null,2)+'\n');
 }finally{await mongoose.disconnect()}
});
