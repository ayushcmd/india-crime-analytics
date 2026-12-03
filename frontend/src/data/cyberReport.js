import {BRAND_LOGO} from './brand.js'
import cyber from './official-cybercrime.json' with {type:'json'}
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function buildCyberReport({state='all',metric='total',year},generatedAt=new Date().toISOString()){
 const geography=state==='all'?'All India':cyber.states.find(r=>r.name===state)?.name
 if(!geography)throw Error('No matching jurisdiction in the official reference')
 if(!Number.isInteger(year)||year<1900||year>2100)throw Error('Invalid reporting year')
 const selected=metric==='total'?null:cyber.selectedHeads.find(r=>r.name===metric)
 if(metric!=='total'&&(!selected||state!=='all'))throw Error('Selected crime heads are national only')
 const series=selected?selected.counts:state==='all'?cyber.national:cyber.states.find(r=>r.name===state).counts
 const rows=cyber.years.map((year,i)=>({year,count:series[i]??null}))
 const selectedCount=rows.find(r=>r.year===year)?.count??null
 const warnings=[
  'Registered cases, not complaints, financial losses or estimates of actual incidence or safety.',
  'The IPC/BNS transition in 2024 may affect comparability. Do not sum selected heads with their parent totals.',
  'The reference is a fixed government publication, separate from the unverified general database. No population-adjusted rates or forecasts are provided.'
 ]
 return {schemaVersion:1,title:'Registered cybercrime research brief',geography,metric:selected?.name??'All registered cybercrime cases',selectedYear:year,selectedCount,rows,generatedAt,source:{...cyber.source},datasetVersion:'mha-pib-2287039-2026-07-21',warnings}
}
export function renderReportHtml(report){
 const max=Math.max(1,...report.rows.map(r=>r.count??0))
 const fmt=v=>v===null?'Not available':v.toLocaleString('en-IN')
 const rows=report.rows.map(r=>'<tr><th scope="row">'+safe(r.year)+'</th><td>'+safe(fmt(r.count))+'</td><td>'+(r.count===null?'—':'<div class="track"><div class="bar" style="width:'+(r.count/max*100).toFixed(2)+'%"></div></div>')+'</td></tr>').join('')
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+safe(report.title)+'</title><style>body{font:15px/1.6 system-ui,sans-serif;color:#172033;background:#fff;max-width:780px;margin:40px auto;padding:0 24px}h1{font-size:30px;line-height:1.2;margin-bottom:8px}h2{font-size:19px;margin-top:30px}p,li{overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th,td{padding:10px;text-align:left;border-bottom:1px solid #ccd3dd}.track{height:12px;background:#eef2f7}.bar{height:12px;background:#ed6504}.meta{color:#45546a;font-size:13px}.stat{font-size:25px;font-weight:700}a{color:#a64100;overflow-wrap:anywhere}@media print{@page{margin:18mm}body{margin:0;padding:0;font-size:11pt}.bar,.track{print-color-adjust:exact;-webkit-print-color-adjust:exact}tr{break-inside:avoid}.print-note{display:none}}</style></head><body><header><div style="max-width:290px;margin-bottom:16px">'+BRAND_LOGO+'</div><div class="meta">RESEARCH REFERENCE · INDEPENDENT DATA PROJECT</div><h1>'+safe(report.title)+'</h1><p>'+safe(report.geography)+' · '+safe(report.metric)+'</p><p class="print-note">Use your browser’s Print command to save this brief as PDF.</p></header><h2>Selected reporting year: '+safe(report.selectedYear)+'</h2><p class="stat">'+safe(fmt(report.selectedCount))+'</p><h2>Published annual observations</h2><table><thead><tr><th>Year</th><th>Cases</th><th>Relative count</th></tr></thead><tbody>'+rows+'</tbody></table><h2>Interpretation and limitations</h2><ul>'+report.warnings.map(w=>'<li>'+safe(w)+'</li>').join('')+'</ul><h2>Source and reproducibility</h2><p>'+safe(report.source.publisher)+' · '+safe(report.source.published)+' · '+safe(report.source.reference)+'</p><p>Source: '+safe(report.source.url)+'</p><p>Measure: '+safe(report.source.measure)+'</p><p class="meta">Dataset version: '+safe(report.datasetVersion)+'<br>Generated: '+safe(report.generatedAt)+'<br>Schema: '+safe(report.schemaVersion)+'</p></body></html>'
}
