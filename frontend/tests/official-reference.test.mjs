import {test} from 'node:test'
import assert from 'node:assert/strict'
import cyber from '../src/data/official-cybercrime.json' with {type:'json'}
import law from '../src/data/ipc-bns-reference.json' with {type:'json'}
import justice from '../src/data/justice-reference.json' with {type:'json'}
test('all 36 jurisdiction rows and published totals reconcile',()=>{
 assert.equal(cyber.states.length,36)
 assert.equal(new Set(cyber.states.map(r=>r.name)).size,36)
 for(let i=0;i<cyber.years.length;i++){
  assert.equal(cyber.states.reduce((s,r)=>s+r.counts[i],0),cyber.national[i])
  assert.equal(cyber.states.slice(0,28).reduce((s,r)=>s+r.counts[i],0),cyber.stateTotals[i])
  assert.equal(cyber.states.slice(28).reduce((s,r)=>s+r.counts[i],0),cyber.utTotals[i])
  assert.equal(cyber.heads.reduce((s,r)=>s+r.counts[i],0),cyber.national[i])
 }
 assert.equal(cyber.national[4],101928)
 assert.equal(cyber.selectedHeads.find(r=>r.name==='Organized cyber crimes').counts[0],null)
})
test('legal mappings and justice references are scoped',()=>{
 assert.equal(law.mappings.find(r=>r.ipc==='379').bns,'303(2)')
 assert.equal(law.mappings.find(r=>r.bns==='304').ipc,null)
 assert.equal(justice.series[0].rates[2],33.9)
 assert.ok(justice.source.denominator.includes('not included'))
})
