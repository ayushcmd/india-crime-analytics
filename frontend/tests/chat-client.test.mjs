import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boundedHistory,chatScope,validateChatResponse} from '../src/data/chatClient.js'
test('history respects backend role, per-message and aggregate limits',()=>{
 const messages=Array.from({length:31},(_,i)=>({role:i%2?'assistant':'user',content:'x'.repeat(2000)}))
 const result=boundedHistory(messages)
 assert.equal(result.length,6);assert.equal(result.reduce((n,m)=>n+m.content.length,0),12000);assert.equal(result.at(-1).role,'user')
 assert.deepEqual(boundedHistory([{role:'assistant',content:'local error',localOnly:true},{role:'user',content:'question'}]),[{role:'user',content:'question'}])
 assert.throws(()=>boundedHistory([{role:'assistant',content:'no question'}]))
})
test('scope must match and malformed evidence is rejected',()=>{
 const scope=chatScope({year:2024,state:'Bihar',category:'Theft'})
 const value={reply:'No matching records',mode:'deterministic',evidence:{scope,rowCount:0,recordSum:null,provenance:'unverified',warning:'Experimental records',retrievedAt:'2026-12-03T00:00:00Z',sourcePaths:['/api/analytics/dashboard?year=2024']}}
 assert.equal(validateChatResponse(value,scope).mode,'deterministic')
 assert.throws(()=>validateChatResponse(value,{...scope,state:'Delhi'}))
 assert.throws(()=>validateChatResponse({...value,evidence:{...value.evidence,recordSum:0}},scope))
 assert.throws(()=>validateChatResponse({...value,evidence:{...value.evidence,sourcePaths:['https://example.invalid']}},scope))
 assert.throws(()=>validateChatResponse({reply:'unscoped'},scope))
})
