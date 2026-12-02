import {test} from 'node:test'
import assert from 'node:assert/strict'
import {annualCounts} from '../src/data/annualCounts.js'
test('annual values are exact sums, not monthly estimates',()=>{
  assert.deepEqual(annualCounts([{year:2024,count:12},{year:2023,count:7},{year:2024,count:8}]),[{year:2023,count:7},{year:2024,count:20}])
})
test('missing data is distinct from zero; malformed records ignored',()=>{
  assert.deepEqual(annualCounts([]),[])
  assert.deepEqual(annualCounts([{year:2024,count:0},{year:2025,count:null},{year:2026,count:-1}]),[{year:2024,count:0}])
})
