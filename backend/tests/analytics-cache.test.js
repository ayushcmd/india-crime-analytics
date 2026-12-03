const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createAnalyticsCache,cacheKey,analyticsCache}=require('../src/middleware/analyticsCache');
test('bounded cache expires and evicts least recently used',()=>{
 let time=0;const cache=createAnalyticsCache({ttl:30,max:2,now:()=>time});
 cache.set('a',1);cache.set('b',2);assert.equal(cache.get('a').value,1);
 cache.set('c',3);assert.equal(cache.get('b'),null);assert.equal(cache.size(),2);
 time=30;assert.equal(cache.get('a'),null);cache.clear();assert.equal(cache.size(),0);
});
test('filter and path are part of key',()=>{
 const req={path:'/dashboard',query:{year:'2024',state:'Bihar',category:'Theft'}};
 assert.notEqual(cacheKey(req),cacheKey({...req,query:{...req.query,state:'Delhi'}}));
 assert.notEqual(cacheKey(req),cacheKey({...req,path:'/trends'}));
});
test('only successful GET aggregates are cached, with computation time',()=>{
 let now=1000;const cache=createAnalyticsCache({now:()=>now}),mw=analyticsCache(cache);
 const req={method:'GET',path:'/dashboard',query:{year:'2024'}};
 function response(code){return {statusCode:code,headers:{},set(k,v){this.headers[k]=v;return this},json(value){this.value=value;return this}}}
 let a=response(500);mw(req,a,()=>a.json({error:'x'}));assert.equal(cache.size(),0);
 let b=response(200);mw(req,b,()=>b.json({totalCrimes:5}));assert.equal(b.headers['X-Analytics-Cache'],'MISS');
 now=2000;let c=response(200);mw(req,c,()=>assert.fail('cache miss'));assert.equal(c.headers['X-Analytics-Cache'],'HIT');assert.equal(c.headers['X-Analytics-Computed-At'],new Date(1000).toISOString());
 assert.deepEqual(c.value,{totalCrimes:5});
});
