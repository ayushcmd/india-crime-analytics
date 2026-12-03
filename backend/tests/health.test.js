const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readiness}=require('../src/middleware/health');
async function check(connection,ms=10){
 let status=200,body;
 const res={status(code){status=code;return this},json(data){body=data;return this}};
 await readiness(connection,ms)({},res);
 return {status,body};
}
test('readiness distinguishes disconnected, successful ping and errors',async()=>{
 assert.equal((await check({readyState:0})).status,503);
 assert.deepEqual(await check({readyState:1,db:{admin:()=>({command:async()=>({ok:1})})}}),{status:200,body:{status:'READY'}});
 assert.equal((await check({readyState:1,db:{admin:()=>({command:async()=>{throw Error('private connection details')}})}})).status,503);
 assert.equal((await check({readyState:1,db:{admin:()=>({command:()=>new Promise(()=>{})})}},5)).status,503);
});
