// Read-only allowlisted evidence. No model-generated MongoDB queries.
function scopeFromContext(context){
 if(!context||!Number.isInteger(context.year)||context.year<1900||context.year>2100)throw Error('Select a reporting year');
 const scope={year:context.year,state:'all',category:'all'};
 for(const k of ['state','category']){
  const v=context[k];
  if(v===undefined||v==='all')continue;
  if(typeof v!=='string'||!v.trim()||v.length>100||/[\x00-\x1f\x7f]/.test(v))throw Error('Invalid filter');
  scope[k]=v;
 }
 return scope;
}
function filterFor(scope,includeYear=true){
 const filter={};
 if(includeYear)filter.year=scope.year;
 for(const k of ['state','category'])if(scope[k]!=='all')filter[k]=scope[k];
 return filter;
}
function pipeline(scope){
 return [{$match:filterFor(scope)},{$match:{count:{$type:'number',$gte:0}}},{$facet:{
  summary:[{$group:{_id:null,recordSum:{$sum:'$count'},rows:{$sum:1}}}],
  states:[{$group:{_id:'$state',total:{$sum:'$count'}}},{$sort:{total:-1,_id:1}},{$limit:10}],
  categories:[{$group:{_id:'$category',total:{$sum:'$count'}}},{$sort:{total:-1,_id:1}},{$limit:10}]
 }}];
}
function trendPipeline(scope){
 return [{$match:filterFor(scope,false)},{$match:{count:{$type:'number',$gte:0}}},{$group:{_id:'$year',total:{$sum:'$count'},rows:{$sum:1}}},{$sort:{_id:1}},{$limit:201}];
}
async function loadEvidence(Model,context){
 const scope=scopeFromContext(context);
 const [groups,trends]=await Promise.all([Model.aggregate(pipeline(scope)).option({maxTimeMS:5000}),Model.aggregate(trendPipeline(scope)).option({maxTimeMS:5000})]);
 const selected=groups[0]||{};
 const summary=selected.summary?.[0];
 const query=new URLSearchParams(Object.entries(scope).filter(([,v])=>v!=='all').map(([k,v])=>[k,String(v)]));
 const trendQuery=new URLSearchParams(query);trendQuery.delete('year');
 return {scope,recordSum:summary?.recordSum??null,rowCount:summary?.rows??0,topStates:selected.states||[],topCategories:selected.categories||[],trends,
  provenance:'unverified',warning:'Record sums may overlap and are not official NCRB statistics or safety measures. Trend values are not necessarily comparable across years.',
  retrievedAt:new Date().toISOString(),sourcePaths:['/api/analytics/dashboard?'+query.toString(),'/api/analytics/trends?'+trendQuery.toString()]};
}
function deterministicSummary(e){
 if(!e.rowCount)return 'No matching records for the selected year and filters. Change the dashboard filters to inspect another scope. No observations are not zero cases.';
 return 'Selected record sum: '+e.recordSum.toLocaleString('en-IN')+' across '+e.rowCount+' stored rows. These are unverified records, not official crime statistics.';
}
module.exports={scopeFromContext,filterFor,pipeline,trendPipeline,loadEvidence,deterministicSummary};
