const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validateChat,createChatBudget}=require('../src/middleware/chatGuard');
test('chat validates role, size and filter types',()=>{
  const valid={messages:[{role:'user',content:'Hello'}],context:{year:2024,state:'Bihar'}};
  assert.equal(validateChat(valid),true);
  for(const body of [null,{messages:[{role:'system',content:'x'}]},{messages:[{role:'user',content:'x'.repeat(2001)}]},{...valid,context:{state:{$ne:'x'}}},{messages:Array(21).fill({role:'user',content:'x'})}]) assert.equal(validateChat(body),false);
});
test('budget caps concurrency and rate and recovers after window',()=>{
  let clock=0;
  const b=createChatBudget({limit:2,maxConcurrent:1,now:()=>clock});
  const release=b.acquire();assert.ok(release);assert.equal(b.acquire(),null);
  release();release();const second=b.acquire();assert.ok(second);second();
  assert.equal(b.acquire(),null);clock=60000;assert.ok(b.acquire());
});
