// Local-only rehearsal: atomic selection pointer, never used by production API.
const {DB,URI,assertTarget}=require('./stageReferences');
function target(db){if(db.databaseName!==DB)throw Error('Unsafe rehearsal database');return db.collection('reference_rehearsal_pointer');}
async function switchReference(db,{measure,expected,next}){
 const pointers=target(db);
 if(!/^[a-z-]+$/.test(measure)||typeof next!=='string'||!/^reference_[a-z_]+_[a-f0-9]{16}$/.test(next))throw Error('Invalid selection');
 const m=await db.collection('reference_manifests').findOne({_id:next,measure,status:'staged-not-published'});
 if(!m||await db.collection(next).countDocuments()!==m.rows)throw Error('Target is not a staged reference');
 if(expected===null){
  await pointers.insertOne({_id:measure,collection:next,revision:1});
  return {previous:null,current:next,revision:1};
 }
 if(typeof expected.collection!=='string'||!Number.isSafeInteger(expected.revision))throw Error('Invalid expected pointer');
 const result=await pointers.updateOne({_id:measure,collection:expected.collection,revision:expected.revision},{$set:{collection:next},$inc:{revision:1}});
 if(result.modifiedCount!==1)throw Error('Reference pointer changed; inspect and retry');
 return {previous:expected.collection,current:next,revision:expected.revision+1};
}
module.exports={switchReference};
