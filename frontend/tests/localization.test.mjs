import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/data/official-ipc-bns.json' with {type:'json'}
import {stateLabel,metricLabel} from '../src/data/localization.js'
test('all published jurisdictions have Hindi labels, preserving English identifiers',()=>{
 const labels=data.states.map(s=>stateLabel(s.name,'hi'))
 assert.equal(new Set(labels).size,36)
 for(const s of data.states){assert.notEqual(stateLabel(s.name,'hi'),s.name);assert.equal(stateLabel(s.name,'en'),s.name)}
 assert.equal(stateLabel('Bihar','hi'),'बिहार')
 assert.equal(stateLabel('Unknown','hi'),'Unknown')
 assert.equal(metricLabel('Fraud','en'),'Fraud')
 assert.notEqual(metricLabel('Fraud','hi'),'Fraud')
})
