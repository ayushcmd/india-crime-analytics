// Local reviewed-reference staging only. Never replace the legacy collection.
const {readFile}=require('node:fs/promises');
const {createHash,randomUUID}=require('node:crypto');
const path=require('node:path');
const {KEY,referenceValidator}=require('../config/referenceValidation');
const URI='mongodb://127.0.0.1:27017/crime-data-verified-staging';
const DB='crime-data-verified-staging';
const sources=[
 {file:'official-ipc-bns.json',version:'mha-ls332-2026-07-21',measure:'cognizable-ipc-bns',years:[2022,2023,2024],totals:[3561379,3763102,3544608]},
 {file:'official-cybercrime.json',version:'mha-pib-2287039-2026-07-21',measure:'registered-cybercrime',years:[2020,2021,2022,2023,2024],totals:[50035,52974,65893,86420,101928]},
 {file:'official-ipc-sll.json',version:'mha-rs407-2025-12-03',measure:'cognizable-ipc-bns',field:'ipc',years:[2021,2022,2023],totals:[3663360,3561379,3763102]},
 {file:'official-ipc-sll.json',version:'mha-rs407-2025-12-03',measure:'cognizable-sll',field:'sll',years:[2021,2022,2023],totals:[2432950,2263567,2478467]},
 {file:'official-ipc-sll.json',version:'mha-rs407-2025-12-03',measure:'cognizable-ipc-sll-combined',field:'combined',years:[2021,2022,2023],totals:[6096310,5824946,6241569]}
];
const root=path.resolve(__dirname,'../../../frontend/src/data');
function validateReference(data,spec){
 if(spec.field){
  if(data.version!==spec.version)throw Error('Unexpected dataset version');
  for(const r of data.states)for(let i=0;i<data.years.length;i++)if(r.ipc[i]+r.sll[i]!==r.combined[i])throw Error('IPC/SLL identity mismatch');
  data={...data,national:data.national[spec.field],stateTotals:data.stateTotals[spec.field],utTotals:data.utTotals[spec.field],states:data.states.map(r=>({...r,counts:r[spec.field]}))};
 }
 if(data.version&&data.version!==spec.version)throw Error('Unexpected dataset version');
 if(JSON.stringify(data.years)!==JSON.stringify(spec.years)||JSON.stringify(data.national)!==JSON.stringify(spec.totals))throw Error('Unexpected reference years or national totals');
 if(!data.source||typeof data.source.url!=='string'||!data.source.url.startsWith('https://')||!data.source.published||!data.source.reference||data.source.unit!=='cases')throw Error('Missing source provenance');
 if(!Array.isArray(data.states)||data.states.length!==36||new Set(data.states.map(r=>r.name)).size!==36)throw Error('Expected 36 distinct jurisdictions');
 const rows=[];
 const expectedNames=spec.names;
 if(expectedNames&&data.states.some(r=>!expectedNames.includes(r.name)))throw Error('Unexpected jurisdiction name');
 for(const state of data.states){
  if(typeof state.name!=='string'||!state.name.trim()||!Array.isArray(state.counts)||state.counts.length!==spec.years.length||state.counts.some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Malformed jurisdiction row');
  for(let i=0;i<spec.years.length;i++)rows.push({state:state.name,year:spec.years[i],measure:spec.measure,count:state.counts[i],unit:'cases',datasetVersion:spec.version,sourceUrl:data.source.url,sourcePublished:data.source.published,sourceReference:data.source.reference,dataKind:'source-backed-reference',population:null,crimeRate:null});
 }
 for(let i=0;i<spec.years.length;i++){
  const sum=data.states.reduce((s,r)=>s+r.counts[i],0);
  const stateSum=data.states.slice(0,28).reduce((s,r)=>s+r.counts[i],0);
  const utSum=data.states.slice(28).reduce((s,r)=>s+r.counts[i],0);
  if(sum!==spec.totals[i]||stateSum!==data.stateTotals[i]||utSum!==data.utTotals[i])throw Error('Reference subtotal mismatch');
 }
 return rows.sort((a,b)=>a.year-b.year||a.state.localeCompare(b.state));
}
async function loadReferences(){
 const result=[];
 for(const spec of sources){
  const bytes=await readFile(path.join(root,spec.file));
  const data=JSON.parse(bytes);
  const rows=validateReference(data,spec);
  const digest=createHash('sha256').update(bytes).digest('hex');
  result.push({spec,rows,sha256:digest,collection:'reference_'+spec.measure.replaceAll('-','_')+'_'+digest.slice(0,16)});
 }
 const current=result[0],historical=result[2];
 const prior=new Map(historical.rows.map(r=>[r.state+'|'+r.year,r.count]));
 for(const row of current.rows)if(row.year<=2023&&prior.get(row.state+'|'+row.year)!==row.count)throw Error('Overlapping IPC source mismatch');
 const names=new Set(current.rows.map(r=>r.state));
 if(names.size!==36||result.some(ref=>ref.rows.some(r=>!names.has(r.state))))throw Error('Jurisdiction coverage mismatch');
 return result;
}
function assertTarget(env,uri){
 if(env==='production'||uri!==URI)throw Error('Only the dedicated local staging URI is permitted outside production');
}
async function stageReference(db,ref){
 if(db.databaseName!==DB||!/^reference_[a-z_]+_[a-f0-9]{16}$/.test(ref.collection))throw Error('Unsafe staging destination');
 const manifest=await db.collection('reference_manifests').findOne({_id:ref.collection});
 if(manifest){
  if(manifest.sha256!==ref.sha256||manifest.rows!==ref.rows.length||await db.collection(ref.collection).countDocuments()!==ref.rows.length)throw Error('Existing version differs; investigate manually');
  const existing=await db.collection(ref.collection).find({},{projection:{_id:0}}).toArray();
  const keyed=existing.sort((a,b)=>a.year-b.year||a.state.localeCompare(b.state));
  if(JSON.stringify(keyed)!==JSON.stringify(ref.rows))throw Error('Existing reference contents differ');
  return 'already-staged';
 }
 if((await db.listCollections({name:ref.collection}).toArray()).length)throw Error('Unregistered collection exists; inspect manually, never overwrite');
 const temp='reference_tmp_'+randomUUID().replaceAll('-','');
 const stage=await db.createCollection(temp,{validator:referenceValidator(ref),validationLevel:'strict',validationAction:'error'});
 try{
  await stage.createIndex(KEY,{unique:true});
  await stage.createIndex({year:1,state:1});
  await stage.insertMany(ref.rows.map(r=>({...r})),{ordered:true});
  if(await stage.countDocuments()!==ref.rows.length)throw Error('Staging count mismatch');
  const stored=(await stage.find({},{projection:{_id:0}}).toArray()).sort((a,b)=>a.year-b.year||a.state.localeCompare(b.state));
  if(JSON.stringify(stored)!==JSON.stringify(ref.rows))throw Error('Staging contents differ');
  await stage.rename(ref.collection,{dropTarget:false});
  await db.collection('reference_manifests').insertOne({_id:ref.collection,sha256:ref.sha256,rows:ref.rows.length,datasetVersion:ref.spec.version,measure:ref.spec.measure,stagedAt:new Date(),status:'staged-not-published'});
  return 'staged';
 }catch(e){await db.collection(temp).drop().catch(()=>{});throw e;}
}
async function main(){
 const refs=await loadReferences();
 const uri=process.env.REFERENCE_STAGING_URI||URI;
 assertTarget(process.env.NODE_ENV,uri);
 console.log(JSON.stringify(refs.map(r=>({collection:r.collection,rows:r.rows.length,sha256:r.sha256,measure:r.spec.measure})),null,2));
 if(!process.argv.includes('--apply')){console.log('DRY RUN: no DB connection');return;}
 const mongoose=require('mongoose');
 try{
  await mongoose.connect(uri,{autoIndex:false,serverSelectionTimeoutMS:5000});
  for(const r of refs)console.log(r.collection+': '+await stageReference(mongoose.connection.db,r));
 }finally{await mongoose.disconnect();}
}
if(require.main===module)main().catch(()=>{console.error('Reference staging failed; inspect local DB and source validation. No production target is permitted.');process.exitCode=1;});
module.exports={URI,DB,sources,validateReference,loadReferences,assertTarget,stageReference};
