// Read-only audit. Use an explicitly configured least-privilege read-only URI.
require('dotenv').config();
const mongoose=require('mongoose');
const canonicalKey={state:'$state',year:'$year',category:'$category',measure:{$ifNull:['$measure','<unknown-measure>']},datasetVersion:{$ifNull:['$datasetVersion','<unknown-version>']}};
function auditPipeline(){
 return [{$group:{_id:canonicalKey,n:{$sum:1}}},{$match:{n:{$gt:1}}},{$facet:{summary:[{$group:{_id:null,duplicateGroups:{$sum:1},excessRows:{$sum:{$subtract:['$n',1]}}}}],sample:[{$sort:{n:-1,'_id.state':1,'_id.year':1,'_id.category':1} },{$limit:100}]}}];
}
function invalidKeyPipeline(){
 const text=field=>({$cond:[{$eq:[{$type:field},'string']},{$ne:[{$trim:{input:field}},'']},false]});
 const validYear={$cond:[{$isNumber:'$year'},{$and:[{$gte:['$year',1900]},{$lte:['$year',2100]},{$eq:['$year',{$trunc:'$year'}]}]},false]};
 const validKey={$and:[text('$state'),text('$category'),text('$measure'),text('$datasetVersion'),validYear]};
 return [
  {$match:{$expr:{$not:[validKey]}}},
  {$count:'rowsWithIncompleteKeys'}
 ];
}
async function audit(){
 if(!process.env.MONGODB_URI)throw Error('MONGODB_URI must be explicitly configured');
 try{
  await mongoose.connect(process.env.MONGODB_URI,{autoIndex:false,autoCreate:false,serverSelectionTimeoutMS:10000});
  const c=mongoose.connection.db.collection('crimes');
  const [duplicates,incomplete]=await Promise.all([c.aggregate(auditPipeline(),{maxTimeMS:30000}).toArray(),c.aggregate(invalidKeyPipeline(),{maxTimeMS:30000}).toArray()]);
  const summary=duplicates[0]?.summary?.[0]||{duplicateGroups:0,excessRows:0};
  const rowsWithIncompleteKeys=incomplete[0]?.rowsWithIncompleteKeys||0;
  console.log(JSON.stringify({duplicateGroups:summary.duplicateGroups,excessRows:summary.excessRows,duplicateGroupsSample:duplicates[0]?.sample||[],rowsWithIncompleteKeys,limit:100,note:'Read-only. Missing measure/version and geography aliases require review; no automatic reconciliation or index creation.'},null,2));
  if(summary.duplicateGroups||rowsWithIncompleteKeys)process.exitCode=2;
 }finally{await mongoose.disconnect()}
}
if(require.main===module)audit().catch(()=>{console.error('Index audit failed');process.exitCode=1;});
module.exports={auditPipeline,invalidKeyPipeline};
