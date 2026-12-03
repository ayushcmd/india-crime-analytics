const DEFAULT_LIMIT=250,MAX_LIMIT=500,MAX_OFFSET=100000;
function pagination(query){
 function integer(value,fallback){
  if(value===undefined)return fallback;
  if(typeof value!=='string'||!/^\d+$/.test(value))return NaN;
  const n=Number(value);return Number.isSafeInteger(n)&&n>0?n:NaN;
 }
 const page=integer(query.page,1),limit=integer(query.limit,DEFAULT_LIMIT);
 const offset=(page-1)*limit;
 if(!Number.isSafeInteger(offset)||limit>MAX_LIMIT||offset>MAX_OFFSET)throw Error('Invalid pagination');
 return {page,limit,offset};
}
const sort={year:-1,state:1,category:1,_id:1};
const publicProjection={_id:1,state:1,stateCode:1,year:1,category:1,count:1,population:1,crimeRate:1,dataKind:1,datasetVersion:1,createdAt:1};
async function queryPage(Model,filter,query){
 const {page,limit,offset}=pagination(query);
 const [total,data]=await Promise.all([
  Model.countDocuments(filter).maxTimeMS(10000),
  Model.find(filter,publicProjection).sort(sort).skip(offset).limit(limit).lean().maxTimeMS(10000)
 ]);
 return {success:true,count:data.length,total,page,limit,hasMore:offset+data.length<total,data};
}
module.exports={pagination,queryPage,MAX_LIMIT,sort,publicProjection};
