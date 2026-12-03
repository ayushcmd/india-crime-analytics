import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildCyberReport,renderReportHtml} from '../src/data/cyberReport.js'
test('report reproduces official totals, scope and source',()=>{
 const r=buildCyberReport({state:'all',metric:'total',year:2024},'2026-12-03T00:00:00Z')
 assert.equal(r.selectedCount,101928);assert.equal(r.rows.length,5)
 assert.equal(r.source.published,'2026-07-21');assert.match(r.datasetVersion,/2287039/)
 const b=buildCyberReport({state:'Bihar',year:2024})
 assert.equal(b.selectedCount,6380);assert.equal(b.geography,'Bihar')
})
test('missing years and head observations are not zero',()=>{
 assert.equal(buildCyberReport({year:2025}).selectedCount,null)
 assert.equal(buildCyberReport({year:2020,metric:'Organized cyber crimes'}).selectedCount,null)
 assert.throws(()=>buildCyberReport({state:'Bihar',year:2024,metric:'Fraud'}))
 assert.throws(()=>buildCyberReport({state:'Unknown',year:2024}))
})
test('static HTML escapes content and contains no executable scripts',()=>{
 const r=buildCyberReport({year:2024})
 const html=renderReportHtml({...r,title:'<script>alert(1)</script>'})
 assert.ok(!html.includes('<script>'));assert.match(html,/&lt;script&gt;/)
 assert.match(html,/Content-Security-Policy/);assert.match(html,/101,928|1,01,928/)
 assert.match(html,/@media print/)
})

test('downloaded HTML includes the offline-safe approved brand without remote assets',()=>{
 const html=renderReportHtml(buildCyberReport({year:2024}));assert.match(html,/<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);assert.match(html,/India Crime Intelligence/);assert.ok(!html.includes('<img src="http'));assert.ok(!html.includes('<script>'));
})
