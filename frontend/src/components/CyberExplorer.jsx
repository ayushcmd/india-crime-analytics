import React,{useState} from 'react'
import data from '../data/official-cybercrime.json'
import CyberReport from './CyberReport'
export default function CyberExplorer({language='en'}){
 const t=(en,hi)=>language==='hi'?hi:en
 const [year,setYear]=useState(data.years.at(-1)),[state,setState]=useState('all')
 const [metric,setMetric]=useState('total')
 const [showAll,setShowAll]=useState(false)
 const series=state==='all'?data.national:data.states.find(r=>r.name===state)?.counts
 const index=data.years.indexOf(year)
 const rows=state==='all'?data.states:[...data.states].filter(r=>r.name===state)
 const ranked=index<0?[]:[...rows].sort((a,b)=>b.counts[index]-a.counts[index]||a.name.localeCompare(b.name))
 const active=state!=='all'||metric==='total'?series:data.selectedHeads.find(r=>r.name===metric)?.counts
 const selectedCount=index<0?null:active?.[index]??null
 const max=Math.max(1,...(active||[]).filter(Number.isFinite))
 return <section className="intel-module">
  <h2>Official cybercrime reference · 2020–2024</h2>
  <p>Registered cases from NCRB Crime in India, republished by the Ministry of Home Affairs on 21 July 2026. Separate from the experimental database; not complaint counts, financial losses or safety scores. This page has its own published-data filters.</p>
  <a href={data.source.url} target="_blank" rel="noopener noreferrer">Official source — Annexures I and II</a>
  <div className="intel-tools"><label>{t("Reporting year","रिपोर्टिंग वर्ष")} <select aria-label={t("Reporting year","रिपोर्टिंग वर्ष")} value={year} onChange={e=>setYear(Number(e.target.value))}>{data.years.map(y=><option key={y}>{y}</option>)}</select></label><label>{t("Jurisdiction","क्षेत्र")} <select aria-label={t("Jurisdiction","क्षेत्र")} value={state} onChange={e=>{setState(e.target.value);setMetric("total");setShowAll(false)}}><option value="all">{t("All India","सम्पूर्ण भारत")}</option>{data.states.map(r=><option key={r.name}>{r.name}</option>)}</select></label></div>
  <label>{t("Metric","माप")} <select aria-label={t("Metric","माप")} value={state==='all'?metric:'total'} onChange={e=>setMetric(e.target.value)} disabled={state!=='all'}><option value="total">{t('All registered cybercrime cases','दर्ज साइबर अपराध के सभी मामले')}</option>{data.selectedHeads.map(r=><option key={r.name} value={r.name}>{r.name} (national only)</option>)}</select></label>
  <p>{state==='all'?'All India':state} · selected year: {year} · {selectedCount!==null?selectedCount.toLocaleString('en-IN')+' registered cases':'No published value in this reference'}</p>
  <table className="intel-table"><caption>Annual series — {state==='all'?metric:'total'}</caption><thead><tr><th>Year</th><th>Cases</th><th>Relative volume</th></tr></thead><tbody>{data.years.map((y,i)=><tr key={y}><td>{y}</td><td>{active?.[i]==null?'Not available':active[i].toLocaleString('en-IN')}</td><td>{active?.[i]!=null&&<div aria-hidden="true" style={{height:8,width:active[i]/max*100+'%',background:'var(--accent)',borderRadius:4}}/>}</td></tr>)}</tbody></table>
  {index>=0&&ranked.length>0&&<><h3>All registered cybercrime cases by state/UT in {year} (all heads)</h3><table className="intel-table"><thead><tr><th>State / UT</th><th>Registered cases</th></tr></thead><tbody>{ranked.slice(0,showAll?36:10).map(r=><tr key={r.name}><td>{r.name}</td><td>{r.counts[index].toLocaleString('en-IN')}</td></tr>)}</tbody></table>{ranked.length>10&&<button className="intel-button" onClick={()=>setShowAll(v=>!v)}>{showAll?'Show top 10':'Show all jurisdictions'}</button>}</>}
  <p>Categories may change across the IPC/BNS transition. Do not sum selected crime heads with their parent totals. Population-adjusted rates are withheld until appropriate denominators are verified.</p>
  <CyberReport state={state} metric={state==='all'?metric:'total'} year={year}/>
  <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">National Cyber Crime Reporting Portal</a>
 </section>
}
