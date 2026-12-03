import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/data/official-ipc-bns.json' with {type:'json'}
import {selectOfficialOverview} from '../src/data/officialOverview.js'
test('all 36 rows reconcile with published national and state/UT subtotals',()=>{
 assert.equal(data.states.length,36)
 assert.equal(new Set(data.states.map(r=>r.name)).size,36)
 for(let i=0;i<3;i++){
  assert.equal(data.states.reduce((s,r)=>s+r.counts[i],0),data.national[i])
  assert.equal(data.states.filter(r=>r.type==='state').reduce((s,r)=>s+r.counts[i],0),data.stateTotals[i])
  assert.equal(data.states.filter(r=>r.type==='union territory').reduce((s,r)=>s+r.counts[i],0),data.utTotals[i])
 }
})
test('selection preserves exact published observations and rejects unsupported scopes',()=>{
 assert.equal(selectOfficialOverview(2024).count,3544608)
 assert.equal(selectOfficialOverview(2024,'Bihar').count,238753)
 assert.equal(selectOfficialOverview(2024,'Bihar').rows.length,1)
 assert.throws(()=>selectOfficialOverview(2025))
 assert.throws(()=>selectOfficialOverview(2024,'Unknown'))
})
