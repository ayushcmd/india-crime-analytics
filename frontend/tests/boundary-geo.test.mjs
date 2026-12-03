import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateBoundaries,projectBoundaries,joinStateCounts} from '../src/data/boundaryGeo.js'
const fixture={type:'FeatureCollection',metadata:{year:2024,level:'state',source:'https://example.invalid/fixture',license:'test',version:'1'},features:[{type:'Feature',properties:{id:'x',name:'Bihar'},geometry:{type:'Polygon',coordinates:[[[85,25],[86,25],[86,26],[85,25]]]}}]}
test('polygon validation and projection',()=>{const b=validateBoundaries(fixture);assert.match(projectBoundaries(b.features)[0].path,/^M.* Z$/);assert.throws(()=>validateBoundaries({...fixture,features:[fixture.features[0],fixture.features[0]]}))})
test('unmatched years and district geometry never receive state totals',()=>{const b=validateBoundaries(fixture),rows=[{state:'Bihar',totalCrimes:0}];assert.equal(joinStateCounts(b,rows,2024)[0].count,0);assert.equal(joinStateCounts(b,rows,2023)[0].count,null);assert.equal(joinStateCounts({...b,meta:{...b.meta,level:'district'}},rows,2024)[0].count,null)})
