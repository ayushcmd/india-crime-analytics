// A combined rate needs a documented non-overlapping numerator and population.
// Until provenance is verified, expose only a single-category, single-year,
// single-record rate with a positive population; no averaging of rates.
const MAX_SAFE=Number.MAX_SAFE_INTEGER;
// Protect arithmetic from malformed legacy BSON without silently rounding counts.
function safeInteger(field,minimum){
 return {$cond:[{$isNumber:field},{$and:[{$gte:[field,minimum]},{$lte:[field,MAX_SAFE]},{$eq:[field,{$trunc:field}]}]},false]};
}
function comparisonPipeline(filter) {
 return [
  {$match:filter},
  {$group:{_id:'$state',total:{$sum:'$count'},records:{$sum:1},population:{$first:'$population'},firstCount:{$first:'$count'}}},
  {$project:{total:1,avgRate:{$cond:[
   {$and:[{$eq:['$records',1]},safeInteger('$population',1),safeInteger('$firstCount',0)]},
   {$multiply:[{$divide:['$firstCount','$population']},100000]},null
  ]},rateMethod:{$literal:'single-record-population-v1'}}},
  {$sort:{total:-1,_id:1}}
 ];
}
module.exports={comparisonPipeline};
