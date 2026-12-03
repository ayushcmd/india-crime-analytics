// A combined rate needs a documented non-overlapping numerator and population.
// Until provenance is verified, expose only a single-category, single-year,
// single-record rate with a positive population; no averaging of rates.
function comparisonPipeline(filter) {
 return [
  {$match:filter},
  {$group:{_id:'$state',total:{$sum:'$count'},records:{$sum:1},population:{$first:'$population'},firstCount:{$first:'$count'}}},
  {$project:{total:1,avgRate:{$cond:[
   {$and:[{$eq:['$records',1]},{$isNumber:'$population'},{$gt:['$population',0]},{$isNumber:'$firstCount'},{$gte:['$firstCount',0]}]},
   {$multiply:[{$divide:['$firstCount','$population']},100000]},null
  ]},rateMethod:{$literal:'single-record-population-v1'}}},
  {$sort:{total:-1,_id:1}}
 ];
}
module.exports={comparisonPipeline};
