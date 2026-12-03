import React,{useState} from 'react'
import OfficialReferences from './OfficialReferences'
import AnnualResearch from './AnnualResearch'
import {pearson,validatePairs} from '../data/researchMath.js'
const links=[
 ['Legal classifications','IPC and BNS categories are not interchangeable. BNS commenced on 1 July 2024, with exceptions; transition-year totals need source-level review.','https://www.indiacode.nic.in/'],
 ['Criminal justice','Charge-sheeting, conviction, disposal and pendency measure different stages and denominators. The current crime record database does not contain these measures.','https://data.gov.in/ministrydepartment/National%20Crime%20Records%20Bureau%20%28NCRB%29'],
 ['Socioeconomic indicators','Use aligned geography, time period, unit and population definitions. Correlation is not causation.','https://www.mospi.gov.in/'],
 ['Geospatial boundaries','Use authoritative Survey of India data and retain its vintage and licence. District statistics cannot be derived from state totals.','https://onlinemaps.surveyofindia.gov.in/']
]
export default function ResearchWorkspace(){
 const [result,setResult]=useState(null),[error,setError]=useState('')
 async function load(file){
  setResult(null);setError('')
  if(!file)return
  try{
   if(file.size>1000000)throw Error('Maximum file size is 1 MB')
   const data=validatePairs(JSON.parse(await file.text()))
   setResult({...data,r:pearson(data.rows)})
  }catch(e){setError(e.message)}
 }
 return <section className="intel-module">
  <div className="intel-split">{links.map(([title,description,url])=><article key={title} style={{padding:14,border:'1px solid var(--border)',borderRadius:8}}><h3>{title}</h3><p>{description}</p><a href={url} target="_blank" rel="noopener noreferrer">Official reference</a></article>)}</div>
  <OfficialReferences/>
  <AnnualResearch/>
  <h3>Local socioeconomic correlation calculator</h3>
  <p>Import an aligned JSON dataset for exploratory analysis. Nothing is uploaded. Source information is supplied by you and is not independently verified by this tool. The global filters do not apply to local research files.</p>
  <details><summary>Input format</summary><pre style={{overflowX:'auto'}}>{JSON.stringify({year:2024,xLabel:'Indicator X',yLabel:'Indicator Y',xSource:'https://example.invalid/source-x',ySource:'https://example.invalid/source-y',rows:[{geography:'Example A',x:10,y:20},{geography:'Example B',x:20,y:25},{geography:'Example C',x:30,y:22}]},null,2)}</pre></details>
  <label>Local research JSON <input type="file" accept=".json,application/json" onChange={e=>load(e.target.files?.[0])}/></label>
  {error&&<p role="alert">{error}</p>}
  {result&&<><p>Year: {result.year} · {result.rows.length} aligned observations · Pearson r: {result.r===null?'Unavailable (constant or insufficient sample)':result.r.toFixed(3)}</p><p>Inputs: {result.xLabel} / {result.yLabel}. Sources: {result.xSource} and {result.ySource}. No causal or individual-level inference.</p><div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>Geography</th><th>{result.xLabel}</th><th>{result.yLabel}</th></tr></thead><tbody>{result.rows.map(r=><tr key={r.geography}><td>{r.geography}</td><td>{r.x}</td><td>{r.y}</td></tr>)}</tbody></table></div></>}
 </section>
}
