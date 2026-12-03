import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateSeries,forecastAnnual,changeRows} from '../src/data/annualResearch.js'
const make=(counts,breakYears=[])=>validateSeries({label:'Test fixture',source:'https://example.invalid/fixture',definition:'Synthetic comparable aggregate counts',rows:counts.map((count,i)=>({year:1980+i,count})),breakYears})
test('rejects missing, duplicate and gapped annual observations',()=>{
 const s=make([1,2,3])
 assert.throws(()=>validateSeries({...s,rows:[s.rows[0],s.rows[2]]}))
 assert.throws(()=>validateSeries({...s,rows:[s.rows[0],s.rows[0]]}))
 assert.throws(()=>validateSeries({...s,rows:[{year:2000,count:null},{year:2001,count:1}]}))
})
test('five official years are not sufficient for prediction',()=>{
 assert.equal(forecastAnnual(make([50035,52974,65893,86420,101928],[1984])).available,false)
 assert.equal(forecastAnnual(make(Array.from({length:19},(_,i)=>100+i*3),[1984])).available,false)
})
test('rolling selection chooses drift for linear series; calibration separate',()=>{
 const r=forecastAnnual(make(Array.from({length:19},(_,i)=>100+3*i)))
 assert.equal(r.available,true);assert.equal(r.model,'drift');assert.equal(r.point,157)
 assert.equal(r.lower,157);assert.equal(r.upper,157);assert.equal(r.calibration.n,9)
 assert.equal(r.selection.find(x=>x.name==='drift').n,5)
 assert.ok(r.selection.find(x=>x.name==='naive').mae>0)
})
test('robust flags require prior history, reset on breaks and do not divide by zero',()=>{
 const s=make([100,103,105,110,112,116,120,350,400,0,10],[1988])
 const r=changeRows(s)
 assert.equal(r[0].status,'insufficient-history')
 assert.equal(r.find(x=>x.year===1987).status,'review')
 assert.equal(r.find(x=>x.year===1988).status,'comparability-break')
 assert.equal(r.find(x=>x.year===1990).pct,null)
 assert.equal(r.find(x=>x.year===1990).status,'zero-baseline')
})
test('constant changes do not produce infinite z-scores',()=>{
 const r=changeRows(make([1,1,1,1,1,1,1,10]))
 assert.equal(r.at(-1).status,'zero-dispersion');assert.equal(r.at(-1).score,null)
})
