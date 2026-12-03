import React from 'react'
export default function StateReportCard({data=[]}) {
 const rows=[...(data||[])].filter(r=>Number.isFinite(r.total)&&r.total>=0).sort((a,b)=>b.total-a.total||a._id.localeCompare(b._id))
 const available=rows.filter(r=>Number.isFinite(r.avgRate))
 return <section>
  <p style={{color:'var(--text-secondary)',marginBottom:16}}>Selected record sums are not safety scores. Illustrative rate = one stored case count ÷ its positive integer population × 100,000 residents. Duplicate, overlapping or multi-year records and missing or invalid denominators have no rate. National and combined rates are withheld; never average state rates. Verified coverage and comparable year-on-year changes are unavailable. Reporting differences and overlapping categories may affect counts.</p>
  {!rows.length?<p role="status">No data available.</p>:<div style={{overflowX:'auto'}}>
   <table style={{width:'100%',textAlign:'left',borderCollapse:'collapse'}}>
    <thead><tr>{['State / UT','Record sum','Rate / 100k','Rate percentile (visible rows)'].map(s=><th key={s} style={{padding:10,borderBottom:'1px solid var(--border)'}}>{s}</th>)}</tr></thead>
    <tbody>{rows.map(r=><tr key={r._id}>
      <td style={{padding:10}}>{r._id}</td><td style={{padding:10}}>{r.total.toLocaleString('en-IN')}</td>
      <td style={{padding:10}}>{Number.isFinite(r.avgRate)?r.avgRate.toFixed(2):'Unavailable'}</td>
      <td style={{padding:10}}>{Number.isFinite(r.avgRate)&&available.length>1?((available.filter(x=>x.avgRate<r.avgRate).length+available.filter(x=>x.avgRate===r.avgRate).length/2)/available.length*100).toFixed(1)+'%':'Unavailable'}</td>
    </tr>)}</tbody>
   </table>
  </div>}
 </section>
}
