// Bounded process-local cache for public aggregate responses only.
// TTL starts when a successful query completes; failures are never cached.
function createAnalyticsCache({ttl=30000,max=128,now=Date.now}={}){
 const map=new Map();
 return {
  get(key){
   const entry=map.get(key);
   if(!entry)return null;
   if(now()-entry.computedAt>=ttl){map.delete(key);return null;}
   map.delete(key);map.set(key,entry);return entry;
  },
  set(key,value){
   map.delete(key);map.set(key,{value,computedAt:now()});
   while(map.size>max)map.delete(map.keys().next().value);
   return map.get(key);
  },
  clear(){map.clear()},
  size(){return map.size}
 };
}
function cacheKey(req){
 return JSON.stringify([req.path,req.query.year??null,req.query.state??null,req.query.category??null]);
}
function analyticsCache(cache=createAnalyticsCache()){
 const allowed=new Set(['/dashboard','/comparison','/trends']);
 return (req,res,next)=>{
  if(req.method!=='GET'||!allowed.has(req.path))return next();
  const key=cacheKey(req);
  const headers=(entry,hit)=>{
   res.set('Cache-Control','no-store');
   res.set('X-Analytics-Cache',hit?'HIT':'MISS');
   res.set('X-Analytics-Computed-At',new Date(entry.computedAt).toISOString());
  };
  const cached=cache.get(key);
  if(cached){headers(cached,true);return res.json(cached.value);}
  const json=res.json.bind(res);
  res.json=value=>{
   if(res.statusCode===200){
    // Limit retained response size as well as key count.
    const encoded=JSON.stringify(value);
    if(Buffer.byteLength(encoded)<=256000){
     const entry=cache.set(key,JSON.parse(encoded));headers(entry,false);
    }else res.set('Cache-Control','no-store');
   }
   return json(value);
  };
  next();
 };
}
module.exports={createAnalyticsCache,cacheKey,analyticsCache};
