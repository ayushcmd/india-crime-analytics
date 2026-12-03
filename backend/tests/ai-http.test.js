const {test}=require('node:test');
const assert=require('node:assert/strict');
const express=require('express');
const {createRouter}=require('../src/routes/ai');
const {createChatBudget}=require('../src/middleware/chatGuard');
const {configuredModel,verifyProvider}=require('../src/config/groqProvider');
const scope={year:2024,state:'Bihar',category:'all'};
const body={context:scope,messages:[{role:'user',content:'Summarize'}]};
const evidence={scope,rowCount:1,recordSum:10,provenance:'unverified'};
const client=fn=>({chat:{completions:{create:fn}}});
async function withServer(deps,fn){
 const app=express();app.use(express.json({limit:'64kb'}));app.use('/api/ai',createRouter({readEvidence:async()=>evidence,...deps}));
 const server=app.listen(0,'127.0.0.1');
 try{await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port+'/api/ai/chat';return await fn(payload=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}))}
 finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
}
test('configured model and bounded completion on actual HTTP route',async()=>{
 await withServer({getModel:()=> 'openai/gpt-oss-120b',getClient:()=>client(async opts=>{
  assert.equal(opts.model,'openai/gpt-oss-120b');assert.equal(opts.max_completion_tokens,1024);return {choices:[{message:{content:'Unverified count: 10'}}]}
 })},async post=>{
  const r=await post(body);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal((await r.json()).mode,'ai-explanation');
 })
})
test('provider 429 is surfaced with retry hint; errors never expose provider details',async()=>{
 await withServer({getClient:()=>client(async()=>{throw Object.assign(Error('SECRET raw provider details'),{status:429})})},async post=>{
  const r=await post(body);assert.equal(r.status,429);assert.equal(r.headers.get('retry-after'),'60');assert.ok(!(await r.text()).includes('SECRET'));
 })
 await withServer({getClient:()=>client(async()=>{throw Object.assign(Error('SECRET'),{status:404})})},async post=>{
  const r=await post(body);assert.equal(r.status,200);const data=await r.json();assert.equal(data.mode,'deterministic');assert.ok(!JSON.stringify(data).includes('SECRET'));
 })
})
test('local quota returns 429 and invalid messages do not consume the budget',async()=>{
 await withServer({getClient:()=>null,budget:createChatBudget({limit:1})},async post=>{
  assert.equal((await post({...body,messages:[{role:'system',content:'bad'}]})).status,400);
  assert.equal((await post(body)).status,200);assert.equal((await post(body)).status,429);
 })
})
test('opt-in model smoke validates accessible model before a completion',async()=>{
 assert.equal(configuredModel({}),'openai/gpt-oss-120b');assert.throws(()=>configuredModel({GROQ_MODEL:'invalid model'}));
 let calls=0;
 const c={models:{list:async()=>({data:[{id:'test-model',active:true}]})},chat:{completions:{create:async()=>{calls++;return {choices:[{message:{content:'READY'}}]}}}}};
 await assert.rejects(verifyProvider(c,'missing'),/not active/);assert.equal(calls,0);
 assert.equal(await verifyProvider(c,'test-model'),true);assert.equal(calls,1);
});
