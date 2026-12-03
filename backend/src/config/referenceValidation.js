// New isolated reference collections only. No collMod or production index writes.
const KEY={state:1,year:1,measure:1,datasetVersion:1};
function referenceValidator(ref){
 const names=[...new Set(ref.rows.map(r=>r.state))].sort();
 if(names.length!==36||ref.rows.length!==36*ref.spec.years.length)throw Error('Incomplete canonical reference');
 const first=ref.rows[0];
 const required=['state','year','measure','count','unit','datasetVersion','sourceUrl','sourcePublished','sourceReference','dataKind','population','crimeRate'];
 return {$jsonSchema:{bsonType:'object',required,additionalProperties:false,properties:{
  _id:{bsonType:'objectId'},
  state:{enum:names},
  year:{enum:ref.spec.years},
  measure:{enum:[ref.spec.measure]},
  count:{bsonType:['int','long','double','decimal'],minimum:0,maximum:Number.MAX_SAFE_INTEGER,multipleOf:1},
  unit:{enum:['cases']},
  datasetVersion:{enum:[ref.spec.version]},
  sourceUrl:{enum:[first.sourceUrl]},
  sourcePublished:{enum:[first.sourcePublished]},
  sourceReference:{enum:[first.sourceReference]},
  dataKind:{enum:['source-backed-reference']},
  population:{bsonType:'null'},crimeRate:{bsonType:'null'}
 }}};
}
module.exports={KEY,referenceValidator};
