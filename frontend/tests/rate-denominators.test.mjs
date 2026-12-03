import {test} from 'node:test'
import assert from 'node:assert/strict'
import {singleRecordRate,groupedCounts} from '../src/data/rateMetrics.js'
test('offline denominator policy matches single-record API rules',()=>{
 for(const p of [null,0,-1,1.5,Infinity,NaN,'100',Number.MAX_SAFE_INTEGER+1])assert.equal(singleRecordRate([{count:3,population:p}]),null)
 assert.equal(singleRecordRate([{count:1.5,population:100}]),null)
 assert.equal(singleRecordRate([{count:0,population:100}]),0)
 assert.equal(singleRecordRate([{count:10,population:1000},{count:100,population:100000}]),null)
 assert.equal(groupedCounts([{state:'A',count:10,population:1000},{state:'B',count:100,population:100000}],r=>r.state).length,2)
})
