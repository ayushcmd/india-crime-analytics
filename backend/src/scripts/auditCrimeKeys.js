// Read-only audit: explicit URI required. Never delete or reconcile automatically.
require('dotenv').config();
const mongoose=require('mongoose');
const Crime=require('../models/Crime');
async function audit(){
 if(!process.env.MONGODB_URI)throw Error('MONGODB_URI must be explicitly configured');
 try{
  await mongoose.connect(process.env.MONGODB_URI,{autoIndex:false,serverSelectionTimeoutMS:10000});
  const duplicates=await Crime.aggregate([
   {$group:{_id:{state:'$state',year:'$year',category:'$category',datasetVersion:{$ifNull:['$datasetVersion','legacy']}},n:{$sum:1}}},
   {$match:{n:{$gt:1}}},{$sort:{n:-1}},{$limit:100}
  ]).option({maxTimeMS:30000});
  console.log(JSON.stringify({duplicateGroupsSample:duplicates,limit:100,note:'Read-only, no changes made. Reconcile keys and verify measure/geography before enforcing uniqueness.'},null,2));
  if(duplicates.length)process.exitCode=2;
 }finally{await mongoose.disconnect();}
}
audit().catch(()=>{console.error('Index audit failed');process.exitCode=1;});
