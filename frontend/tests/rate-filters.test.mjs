import {test} from 'node:test'
import assert from 'node:assert/strict'
import {singleRecordRate,groupedCounts} from '../src/data/rateMetrics.js'
import {defaultFilters,filtersFromSearch,filterSearch} from '../src/data/filterState.js'
test('never average rates or silently combine overlapping categories',()=>{
 assert.equal(singleRecordRate([{count:10,population:20000}]),50)
 assert.equal(singleRecordRate([{count:0,population:20000}]),0)
 assert.equal(singleRecordRate([{count:10,population:0}]),null)
 assert.equal(singleRecordRate([{count:10,population:20000},{count:20,population:20000}]),null)
 assert.equal(groupedCounts([{state:'X',count:2,population:100},{state:'X',count:3,population:100}],r=>r.state)[0][1].rate,null)
})
test('filter URL round trips and rejects unavailable years',()=>{
 const filters={...defaultFilters(),state:'Jammu & Kashmir',category:'Theft'}
 assert.deepEqual(filtersFromSearch(filterSearch(filters)),filters)
 assert.equal(filtersFromSearch('?year=1900').year,defaultFilters().year)
 assert.equal(filtersFromSearch('?state='+encodeURIComponent('x'.repeat(101))).state,'all')
})
