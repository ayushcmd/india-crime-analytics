import React,{useMemo,useRef,useState} from 'react'
import cyber from '../data/official-cybercrime.json'
import {validateSeries,forecastAnnual,changeRows,METHOD_VERSION} from '../data/annualResearch.js'
const official=state=>validateSeries({label:(state==='all'?'All India':state)+' registered cybercrime cases',source:cyber.source.url,definition:cyber.source.measure,rows:cyber.years.map((year,i)=>({year,count:(state==='all'?cyber.national:cyber.states.find(s=>s.name===state).counts)[i]})),breakYears:[2024]})
const labels={'comparability-break':'Comparability break — review source','zero-baseline':'Percentage unavailable (previous count zero)','insufficient-history':'Insufficient prior changes','zero-dispersion':'No robust dispersion estimate','review':'Unusual change — investigate reporting','within-baseline':'Within historical baseline'}
const example={label:'Example aggregate annual count (replace with real data)',source:'https://example.invalid/source',definition:'Same measure and geography in every year',breakYears:[],rows:[{year:2000,count:120},{year:2001,count:123}]}
export default function AnnualResearch(){
 const [state,setState]=useState('all'),[local,setLocal]=useState(null),[error,setError]=useState(''),[confirmed,setConfirmed]=useState(false)
 const request=useRef(0)
 const series=useMemo(()=>local||official(state),[local,state])
 const result=useMemo(()=>forecastAnnual(series),[series])
 const changes=useMemo(()=>changeRows(series),[series])
 async function load(file){
  const token=++request.current;setLocal(null);setConfirmed(false);setError('')
  if(!file)return
  try{if(file.size>500000)throw Error('Maximum file size is 500 KB');const parsed=validateSeries(JSON.parse(await file.text()));if(token===request.current)setLocal(parsed)}
  catch(e){if(token===request.current)setError(e.message)}
 }
 return <section className="intel-module">
  <h2>Annual trend research</h2>
  <p>Aggregate exploratory analysis only. No individual risk predictions, no safety ranking. Official cybercrime reference is separate from the experimental dashboard. Global filters do not apply here.</p>
  <label>Official reference jurisdiction <select value={state} disabled={!!local} onChange={e=>setState(e.target.value)}><option value="all">All India</option>{cyber.states.map(s=><option key={s.name}>{s.name}</option>)}</select></label>
  <details><summary>Use a longer local series</summary><p>Provide consecutive annual counts of the same aggregate measure and geography, with a source URL and known comparability breaks. Local data is not uploaded or authenticated. Do not include personal data.</p><pre style={{overflowX:'auto'}}>{JSON.stringify(example,null,2)}</pre><label>Local JSON <input type="file" accept=".json,application/json" onChange={e=>load(e.target.files?.[0])}/></label>{local&&<button className="intel-button" onClick={()=>{request.current++;setLocal(null);setConfirmed(false)}}>Return to official reference</button>}</details>
  {error&&<p role="alert">{error}</p>}
  <p><strong>{series.label}</strong> · {series.rows[0].year}–{series.rows.at(-1).year} · {series.rows.length} observations</p>
  <p>Source: <a href={series.source} target="_blank" rel="noopener noreferrer">{local?'User-declared source (unverified)':'MHA / PIB official reference'}</a> · {series.definition}</p>
  <h3>Forecasting and backtesting</h3>
  {local&&<label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I checked the source, units, geography and reporting comparability.</label>}
  {!result.available?<p role="status">Forecast withheld. {result.reason}</p>:!confirmed?<p role="status">Confirm comparability before displaying the exploratory result.</p>:<>
   <p>Next-year exploratory estimate ({result.year}): <strong>{result.point.toLocaleString('en-IN')}</strong>. Empirical error envelope: {result.lower.toLocaleString('en-IN')}–{result.upper.toLocaleString('en-IN')} cases. Not a calibrated probability or guaranteed prediction interval.</p>
   <p>Selected model: {result.model}. Model selection uses rolling one-step MAE; the last {result.calibration.n} observations are reserved for error calibration (MAE {result.calibration.mae.toFixed(2)}). Maximum held-out error forms the envelope. No extrapolation beyond one year.</p>
   <table className="intel-table"><thead><tr><th>Model</th><th>Selection MAE</th><th>Held-out errors</th></tr></thead><tbody>{result.selection.map(s=><tr key={s.name}><td>{s.name}</td><td>{s.mae.toFixed(2)}</td><td>{s.n}</td></tr>)}</tbody></table>
  </>}
  <h3>Historical change review</h3>
  <p>Year-on-year changes are descriptive, not evidence of causes. Robust flags require at least five earlier comparable percentage changes, nonzero median absolute deviation and a modified z-score above 3.5 in magnitude. The 2024 legal transition is flagged as a comparability break, not an anomaly.</p>
  <div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>Year</th><th>Observed count</th><th>Change</th><th>Review status</th></tr></thead><tbody>{changes.map(r=><tr key={r.year}><td>{r.year}</td><td>{r.count.toLocaleString('en-IN')}</td><td>{r.pct===null?'N/A':r.pct.toFixed(1)+'%'}</td><td>{labels[r.status]} (prior n={r.baselineN})</td></tr>)}</tbody></table></div>
  <small>Method: {METHOD_VERSION}. Source revisions, changes in reporting and classification can invalidate comparisons. An anomaly is a review prompt, not a crime prediction.</small>
 </section>
}
