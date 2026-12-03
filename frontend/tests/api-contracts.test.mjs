import {test} from 'node:test'
import assert from 'node:assert/strict'
import {responseValidators as v,isCrimePage} from '../src/data/api-contracts.ts'
import {validators} from '../src/data/api-cache.js'
import {getSnapshotData,availableYears} from '../src/data/snapshot.js'
test('runtime cache and live API share the typed validators',()=>{
 assert.equal(validators,v)
 for(const year of availableYears){
  const data=getSnapshotData({year,state:'all',category:'all'})
  for(const key of Object.keys(v))assert.ok(v[key](data[key]),key+' '+year)
 }
})
test('negative fractional or malformed numeric values cannot enter the UI',()=>{
 const row={state:'Bihar',year:2024,category:'Theft',count:0,crimeRate:null,population:null}
 assert.ok(v.crimes([row]))
 for(const patch of [{count:-1},{count:1.5},{year:2024.5},{crimeRate:-1},{population:0},{state:''}])assert.equal(v.crimes([{...row,...patch}]),false)
 assert.equal(v.dashboard({totalCrimes:-1,topCategory:'A',topState:'B'}),false)
 assert.equal(v.trends([{_id:{year:2024,category:'A'},total:NaN}]),false)
 assert.ok(v.comparison([{_id:'Bihar',total:0,avgRate:null,rateMethod:'single-record-population-v1'}]))
 assert.equal(v.comparison([{_id:'Bihar',total:0,avgRate:0}]),false)
 assert.ok(isCrimePage({success:true,page:1,limit:500,count:1,total:1,hasMore:false,data:[row]}))
})
