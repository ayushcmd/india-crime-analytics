import {test} from 'node:test'
import assert from 'node:assert/strict'
import {overviewModel,annualComparison,filterJurisdictions,chartScale} from '../src/data/overviewModel.js'
import {stateLabel} from '../src/data/localization.js'
test('overview uses the published count and national context without overlapping totals',()=>{
 const all=overviewModel('ipc',2024)
 assert.equal(all.view.count,3544608)
 assert.equal(all.view.rows.length,36)
 assert.equal(all.change.status,'break')
 assert.equal(all.change.pct,null)
 assert.equal(all.share,null)
 assert.equal(all.leaders.length,5)
 assert.ok(all.leaders.every((r,i)=>i===0||all.leaders[i-1].count>=r.count))
 const b=overviewModel('ipc',2024,'Bihar')
 assert.equal(b.view.count,238753)
 assert.equal(b.view.rows.length,1)
 assert.equal(b.national.count,3544608)
 assert.ok(b.leaders.some(r=>r.name==='Bihar'))
 assert.equal(b.share,238753/3544608*100)
 assert.equal(overviewModel('combined',2023).view.count,6241569)
 assert.throws(()=>overviewModel('combined',2024))
})
test('comparison withholds missing, zero-baseline and classification-break values',()=>{
 assert.equal(annualComparison([{year:2021,count:10}],2021).status,'missing')
 assert.equal(annualComparison([{year:2022,count:0},{year:2023,count:5}],2023).status,'zero')
 assert.equal(annualComparison([{year:2023,count:10},{year:2024,count:5}],2024).status,'break')
 assert.equal(annualComparison([{year:2022,count:10},{year:2023,count:15}],2023).pct,50)
})
test('jurisdiction search supports display labels and canonical names, sort does not mutate rows',()=>{
 const rows=[{name:'Bihar',count:20},{name:'Delhi',count:10}]
 assert.deepEqual(filterJurisdictions(rows,'बिहार','name',name=>stateLabel(name,'hi')),[rows[0]])
 assert.deepEqual(filterJurisdictions(rows,'del','name'),[rows[1]])
 assert.deepEqual(filterJurisdictions(rows,'','ascending'),[rows[1],rows[0]])
 assert.equal(rows[0].name,'Bihar')
 assert.equal(chartScale([{count:0}]),1)
 assert.ok(chartScale([{count:3544608}])>=3544608)
})
