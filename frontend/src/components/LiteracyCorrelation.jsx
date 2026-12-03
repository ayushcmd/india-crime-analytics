import React from 'react'
import literacy from '../data/literacy-plfs-2023-24.json'
export default function LiteracyCorrelation() {
 const rows=Object.entries(literacy.states).sort(([a],[b])=>a.localeCompare(b))
 return <section>
  <p style={{color:'var(--text-secondary)',marginBottom:12}}>Crime–literacy correlation is disabled until verified crime records, comparable geography, time periods and population denominators are available. Correlation would not establish causation.</p>
  <p style={{marginBottom:12}}>Official literacy reference: PLFS July 2023–June 2024, persons aged 7+, rural and urban combined. All-India estimate: <strong>{literacy.national}%</strong>.</p>
  <p style={{marginBottom:16}}><a href={literacy.url} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>Source: MoSPI, Lok Sabha Question 4441 (20 August 2025), page 2</a>. This fixed reference is not filtered by crime year or category.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:8}}>
   {rows.map(([state,rate])=><div key={state} style={{padding:10,border:'1px solid var(--border)',borderRadius:6,display:'flex',justifyContent:'space-between',gap:8}}>
    <span>{state}</span><strong>{rate.toFixed(1)}%</strong>
   </div>)}
  </div>
 </section>
}
