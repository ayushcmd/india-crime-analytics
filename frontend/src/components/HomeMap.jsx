import React,{useState,useMemo,useRef} from 'react'
import {validateBoundaries,projectBoundaries,joinStateCounts} from '../data/boundaryGeo.js'
export default function HomeMap({comparisonData=[],year}){
 const [boundary,setBoundary]=useState(null),[error,setError]=useState(''),[parent,setParent]=useState('all')
 const request=useRef(0)
 // Older dashboard calls do not pass year: use the explicit URL filter instead.
 const selectedYear=year??Number(new URLSearchParams(window.location.search).get('year'))
 async function load(file){
  const token=++request.current
  setBoundary(null);setError('');setParent('all')
  if(!file)return
  try{
   if(file.size>5000000)throw Error('Maximum file size is 5 MB; simplify boundaries first.')
   const result=validateBoundaries(JSON.parse(await file.text()))
   if(token===request.current)setBoundary(result)
  }catch(e){if(token===request.current)setError(e.message)}
 }
 const rows=[...comparisonData].filter(r=>Number.isFinite(r.totalCrimes)&&r.totalCrimes>=0).sort((a,b)=>b.totalCrimes-a.totalCrimes)
 const parents=boundary?.meta.level==='district'?[...new Set(boundary.features.map(f=>f.state))].sort():[]
 const features=useMemo(()=>{
  if(!boundary)return []
  return projectBoundaries(joinStateCounts(boundary,comparisonData,selectedYear).filter(f=>parent==='all'||f.state===parent))
 },[boundary,comparisonData,selectedYear,parent])
 const max=Math.max(1,...features.map(f=>f.count??0))
 return <section style={{display:'grid',gap:16,minWidth:0}}>
  <h2 style={{fontSize:22}}>Geographic explorer</h2>
  <p>Authoritative boundary files are not yet bundled. Import a licensed Survey of India-derived GeoJSON to explore geography locally; the uploaded file is not independently authenticated. <a href="https://onlinemaps.surveyofindia.gov.in/" target="_blank" rel="noopener noreferrer">Official boundary source</a>.</p>
  <details><summary>Boundary input format</summary><p>FeatureCollection of WGS84 Polygon or MultiPolygon features; metadata: year, level (state/district), source (HTTPS), license, version. Each feature requires properties.id and properties.name; districts also require properties.state. State names must exactly match API names. Maximum 5 MB.</p></details>
  <label>Load local GeoJSON <input type="file" accept=".geojson,.json,application/geo+json,application/json" onChange={e=>load(e.target.files?.[0])}/></label>
  {error&&<p role="alert">{error}</p>}
  {boundary&&<>
   <p>Declared source: {boundary.meta.source} · vintage {boundary.meta.year} · {boundary.meta.version} · licence {boundary.meta.license}. {boundary.meta.level==='district'?'District geometry only; no district counts are available.':boundary.meta.year!==selectedYear?'Boundary vintage does not match the selected year; counts withheld.':'State names joined exactly to the current experimental dataset.'}</p>
   {parents.length>0&&<label>District parent state <select value={parent} onChange={e=>setParent(e.target.value)}><option value="all">All</option>{parents.map(p=><option key={p}>{p}</option>)}</select></label>}
   <svg role="img" aria-label="Locally supplied geographic boundaries; table below provides available values" viewBox="0 0 640 480" style={{width:'100%',maxHeight:520}}>
    {features.map(f=><path key={f.id} d={f.path} fillRule="evenodd" stroke="var(--text-muted)" strokeWidth=".6" fill={f.count===null?'#cbd5e1':'rgba(180,83,9,'+(.12+.8*f.count/max)+')'}><title>{f.name}: {f.count===null?'No data':f.count.toLocaleString('en-IN')}</title></path>)}
   </svg>
   <p>Gray = unavailable · Orange intensity = relative recorded volume, not safety. Simple longitude/latitude projection; not intended for navigation.</p>
  </>}
  <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',borderCollapse:'collapse'}}><caption>Selected state/UT record sums (unverified)</caption><thead><tr><th>State / UT</th><th>Record sum</th></tr></thead><tbody>{rows.map(r=><tr key={r.state}><td style={{padding:8}}>{r.state}</td><td style={{padding:8}}>{r.totalCrimes.toLocaleString('en-IN')}</td></tr>)}</tbody></table></div>
  {!rows.length&&<p role="status">No state observations available.</p>}
 </section>
}
