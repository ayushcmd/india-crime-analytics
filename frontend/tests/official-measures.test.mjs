import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/data/official-ipc-sll.json' with {type:'json'}
import current from '../src/data/official-ipc-bns.json' with {type:'json'}
import {selectMeasure} from '../src/data/officialMeasures.js'
test('all published measures, national/state/UT subtotals and overlap reconcile',()=>{
 assert.equal(data.states.length,36)
 assert.equal(new Set(data.states.map(r=>r.name)).size,36)
 for(let i=0;i<3;i++){
  for(const m of ['ipc','sll','combined']){
   assert.equal(data.states.reduce((s,r)=>s+r[m][i],0),data.national[m][i])
   assert.equal(data.states.filter(r=>r.type==='state').reduce((s,r)=>s+r[m][i],0),data.stateTotals[m][i])
   assert.equal(data.states.filter(r=>r.type==='union territory').reduce((s,r)=>s+r[m][i],0),data.utTotals[m][i])
  }
  for(const r of data.states)assert.equal(r.ipc[i]+r.sll[i],r.combined[i])
 }
 for(const r of data.states){const other=current.states.find(s=>s.name===r.name);assert.deepEqual(r.ipc.slice(1),other.counts.slice(0,2))}
})
test('published measure selection does not invent missing years',()=>{
 assert.equal(selectMeasure('combined',2023).count,6241569)
 assert.equal(selectMeasure('sll',2023,'Bihar').count,121875)
 assert.equal(selectMeasure('ipc',2021).count,3663360)
 assert.equal(selectMeasure('ipc',2024).count,3544608)
 assert.throws(()=>selectMeasure('combined',2024))
 assert.throws(()=>selectMeasure('sll',2024))
 assert.throws(()=>selectMeasure('ipc',2024,'Unknown'))
})
