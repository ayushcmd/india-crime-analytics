import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/data/official-ipc-bns.json' with {type:'json'}
import {jurisdictions,resolveState} from '../src/data/jurisdictionRegistry.js'
import {joinPublishedBoundaries} from '../src/data/publishedGeo.js'
test('registry covers every published jurisdiction exactly once',()=>{
 assert.equal(jurisdictions.length,36)
 assert.equal(new Set(jurisdictions.map(j=>j.code)).size,36)
 for(const row of data.states)assert.ok(resolveState(row.name),row.name)
 assert.equal(resolveState('Bihar',10).code,'10')
 assert.equal(resolveState('Orissa','21').name,'Odisha')
 assert.equal(resolveState('Delhi','10'),null)
 assert.equal(resolveState('Daman & Diu'),null)
})
test('published joins reject conflicting, duplicate and incompatible features',()=>{
 const b={meta:{level:'state',year:2024},features:[{id:'a',name:'Bihar',stateCode:'10'},{id:'b',name:'Delhi',stateCode:'10'},{id:'c',name:'Orissa'},{id:'d',name:'Odisha'}]}
 const rows=[{name:'Bihar',count:238753},{name:'Odisha',count:171193}]
 const r=joinPublishedBoundaries(b,rows,2024)
 assert.equal(r[0].count,238753);assert.equal(r[1].count,null)
 assert.equal(r[2].joinStatus,'duplicate jurisdiction');assert.equal(r[3].count,null)
 assert.ok(joinPublishedBoundaries(b,rows,2023).every(f=>f.count===null))
 assert.ok(joinPublishedBoundaries({...b,meta:{...b.meta,level:'district'}},rows,2024).every(f=>f.count===null))
 assert.equal(joinPublishedBoundaries({...b,features:[b.features[0]]},[{name:'Bihar',count:0}],2024)[0].count,0)
})
