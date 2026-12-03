import {test} from 'node:test'
import assert from 'node:assert/strict'
import {collectCrimePages} from '../src/data/collectCrimePages.js'
const make=(page,limit,data,total,hasMore)=>({page,limit,data,count:data.length,total,hasMore})
test('collects bounded pages without silently truncating',async()=>{
 const rows=await collectCrimePages((p,l)=>p===1?make(p,l,[{_id:'a'},{_id:'b'}],3,true):make(p,l,[{_id:'c'}],3,false),{maxRows:5,pageSize:2})
 assert.deepEqual(rows.map(r=>r._id),['a','b','c'])
})
test('rejects oversized, incomplete and duplicate pages',async()=>{
 await assert.rejects(collectCrimePages((p,l)=>make(p,l,[],999,false),{maxRows:5,pageSize:2}))
 await assert.rejects(collectCrimePages((p,l)=>make(p,l,[{_id:'a'}],3,false),{maxRows:5,pageSize:2}))
 await assert.rejects(collectCrimePages((p,l)=>make(p,l,[{_id:'a'},{_id:'a'}],2,false),{maxRows:5,pageSize:2}))
})

test('legacy responses require a matching total and unique IDs',async()=>{
 const rows=await collectCrimePages(()=>({count:1,data:[{_id:'x'}]}))
 assert.deepEqual(rows,[{_id:'x'}])
 await assert.rejects(collectCrimePages(()=>({count:2,data:[{_id:'x'},{_id:'x'}]})))
})
