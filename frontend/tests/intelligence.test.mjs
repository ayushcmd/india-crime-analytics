import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseView,viewSearch} from '../src/data/navigation.js'
import {csvCell,exportRecords} from '../src/data/exports.js'
import {pearson,validatePairs} from '../src/data/researchMath.js'
test('navigation round-trips and rejects invalid views',()=>{
 assert.equal(parseView('?view=research'),'research')
 assert.equal(parseView('?view=unknown'),'home')
 assert.equal(new URLSearchParams(viewSearch('?year=2024','cyber')).get('year'),'2024')
})
test('exports preserve zero/null and neutralize spreadsheet formulas',()=>{
 assert.equal(csvCell('=1+1'),'"\'=1+1"')
 const data=exportRecords([{state:'Bihar',year:2024,count:0,population:null}],{year:2024},{source:'test'})
 const json=JSON.parse(data.json)
 assert.equal(json.records[0].count,0);assert.equal(json.records[0].population,null);assert.equal(json.metadata.provenance,'unverified')
})
test('correlation rejects duplicates, missing values and constant series',()=>{
 const v={year:2024,xLabel:'x',yLabel:'y',xSource:'https://example.invalid/x',ySource:'https://example.invalid/y',rows:[{geography:'a',x:1,y:2},{geography:'b',x:2,y:4},{geography:'c',x:3,y:6}]}
 assert.equal(pearson(validatePairs(v).rows),1)
 assert.equal(pearson(v.rows.map(r=>({...r,y:0}))),null)
 assert.throws(()=>validatePairs({...v,rows:[v.rows[0],v.rows[0],v.rows[2]]}))
 assert.throws(()=>validatePairs({...v,rows:v.rows.map(r=>({...r,x:null}))}))
})
