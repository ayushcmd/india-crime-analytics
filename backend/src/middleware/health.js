const {randomUUID}=require('node:crypto');
function requestMetadata(req,res,next){
 const id=randomUUID();
 req.requestId=id;
 res.set('X-Request-ID',id);
 const start=process.hrtime.bigint();
 res.on('finish',()=>{
  // Never log raw URL queries, credentials, bodies or response content.
  console.log(JSON.stringify({event:'http_request',id,method:req.method,status:res.statusCode,durationMs:Number(process.hrtime.bigint()-start)/1e6}));
 });
 next();
}
function readiness(connection,timeoutMs=2000) {
 return async (_req,res)=>{
  if(connection.readyState!==1 || !connection.db)return res.status(503).json({status:'NOT_READY'});
  let timer;
  try{
   await Promise.race([connection.db.admin().command({ping:1},{maxTimeMS:timeoutMs}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),timeoutMs);})]);
   return res.json({status:'READY'});
  }catch{return res.status(503).json({status:'NOT_READY'});}
  finally{clearTimeout(timer);}
 };
}
module.exports={requestMetadata,readiness};
