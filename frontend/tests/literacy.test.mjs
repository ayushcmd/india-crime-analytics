import {test} from 'node:test'
import assert from 'node:assert/strict'
import literacy from '../src/data/literacy-plfs-2023-24.json' with {type:'json'}
test('official literacy reference has 36 jurisdictions and source metadata',()=>{
 assert.equal(Object.keys(literacy.states).length,36)
 assert.equal(literacy.states.Kerala,95.3)
 assert.equal(literacy.states.Bihar,74.3)
 assert.equal(literacy.national,80.9)
 assert.equal(literacy.periodStart,'2023-07-01')
 assert.ok(Object.values(literacy.states).every(x=>Number.isFinite(x)&&x>=0&&x<=100))
 assert.ok(literacy.url.startsWith('https://sansad.in/'))
})
