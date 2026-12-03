import {test} from 'node:test'
import assert from 'node:assert/strict'
import {publishedScopeFromSearch,publishedScopeSearch,normalizePublishedScope} from '../src/data/publishedScope.js'
test('published scopes preserve independent URL selections without legacy leakage',()=>{
 let search='view=home&year=2025&state=Delhi&category=Theft'
 search=publishedScopeSearch('overview',{measure:'combined',year:2023,state:'Bihar'},search)
 search=publishedScopeSearch('cyber',{year:2022,state:'Delhi',metric:'Fraud'},search)
 search=publishedScopeSearch('map',{year:2022},search)
 assert.deepEqual(publishedScopeFromSearch('overview',search),{measure:'combined',year:2023,state:'Bihar'})
 assert.deepEqual(publishedScopeFromSearch('cyber',search),{metric:'total',year:2022,state:'Delhi'})
 assert.deepEqual(publishedScopeFromSearch('map',search),{measure:'ipc',year:2022})
 assert.equal(new URLSearchParams(search).get('year'),'2025')
 assert.equal(new URLSearchParams(search).get('state'),'Delhi')
})
test('invalid, duplicate and unavailable values resolve to supported defaults',()=>{
 assert.deepEqual(publishedScopeFromSearch('overview','?year=2025&state=Bihar'),{measure:'ipc',year:2024,state:'all'})
 assert.deepEqual(publishedScopeFromSearch('overview','?overview-measure=sll&overview-year=2024&overview-state=unknown'),{measure:'sll',year:2023,state:'all'})
 assert.equal(publishedScopeFromSearch('overview','?overview-measure=ipc&overview-measure=sll').measure,'ipc')
 assert.equal(normalizePublishedScope('overview',{measure:'__proto__'}).measure,'ipc')
 assert.deepEqual(normalizePublishedScope('cyber',{metric:'Fraud',year:2020,state:'all'}),{metric:'Fraud',year:2020,state:'all'})
})

test('map scope independently normalizes unavailable years',()=>{assert.deepEqual(normalizePublishedScope('map',{measure:'sll',year:2024}),{measure:'sll',year:2023});assert.deepEqual(normalizePublishedScope('map',{measure:'ipc',year:2021}),{measure:'ipc',year:2021})})
