import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mapCount,mapBand} from '../src/data/mapMetrics.js'
test('missing data is not zero and only supplied counts are used',()=>{
 const rows=[{state:'Bihar',totalCrimes:10},{state:'Delhi',totalCrimes:0}]
 assert.equal(mapCount('Goa',rows),null)
 assert.equal(mapBand('Goa',rows),'missing')
 assert.equal(mapCount('Delhi',rows),0)
 assert.equal(mapBand('Delhi',rows),'safe')
 assert.equal(mapBand('Bihar',rows),'critical')
})
