import React,{useState} from 'react'
import law from '../data/ipc-bns-reference.json'
import justice from '../data/justice-reference.json'
export default function OfficialReferences(){
 const [query,setQuery]=useState('')
 const q=query.trim().toLowerCase().replace(/\s+/g,'')
 const rows=law.mappings.filter(r=>!q||[r.ipc,r.bns,r.subject,r.status].some(v=>v?.toLowerCase().replace(/\s+/g,'').includes(q)))
 return <section className="intel-module">
  <h3>IPC / BNS section lookup (selected entries)</h3><p>BNS commenced on 1 July 2024 subject to exceptions. This reference does not establish statistical equivalence, and the old crime series must not be automatically merged. Not legal advice.</p>
  <a href={law.source} target="_blank" rel="noopener noreferrer">NCRB comparison table — full reference</a>
  <label>Search section or topic <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. 379 or theft"/></label>
  <div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>IPC</th><th>BNS</th><th>Subject</th><th>Mapping note</th></tr></thead><tbody>{rows.map(r=><tr key={r.bns}><td>{r.ipc??'—'}</td><td>{r.bns}</td><td>{r.subject}</td><td>{r.status}</td></tr>)}</tbody></table></div>
  {!rows.length&&<p>No entry in this subset; consult the full official table.</p>}
  <h3>Criminal justice reference</h3><p>{justice.source.scope}. Published national conviction rates, not all crimes, and not probabilities for individual cases. The reference does not provide denominator counts, so rates are not recalculated or combined. Global crime filters do not apply.</p>
  <a href={justice.source.url} target="_blank" rel="noopener noreferrer">Official parliamentary response · 27 July 2026</a>
  <div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>Year</th>{justice.series.map(r=><th key={r.label}>{r.label}</th>)}</tr></thead><tbody>{justice.years.map((year,i)=><tr key={year}><td>{year}</td>{justice.series.map(r=><td key={r.label}>{r.rates[i].toFixed(1)}%</td>)}</tr>)}</tbody></table></div>
  <p>Other justice indicators, including charge-sheeting, court disposal and police capacity, are not available in this reference.</p>
 </section>
}
