import React,{useState,useMemo,useRef} from 'react'
import {usePublishedScope} from '../hooks/usePublishedScope.js'
import data from '../data/official-ipc-bns.json'
import {validateBoundaries,projectBoundaries} from '../data/boundaryGeo.js'
import {joinPublishedBoundaries} from '../data/publishedGeo.js'
export default function PublishedGeo(){
 const [{year},updateScope]=usePublishedScope('map')
 const setYear=year=>updateScope({year})
 const [boundary,setBoundary]=useState(null),[error,setError]=useState(''),[parent,setParent]=useState('all')
 const token=useRef(0)
 const rows=useMemo(()=>data.states.map(s=>({name:s.name,count:s.counts[data.years.indexOf(year)]})),[year])
 async function load(file){
  const id=++token.current;setBoundary(null);setError('');setParent('all')
  if(!file)return
  try{
   if(file.size>5000000)throw Error('Maximum file size is 5 MB; simplify boundaries before importing.')
   const result=validateBoundaries(JSON.parse(await file.text()))
   if(id===token.current)setBoundary(result)
  }catch(e){if(id===token.current)setError(e.message)}
 }
 const joined=useMemo(()=>boundary?joinPublishedBoundaries(boundary,rows,year):[],[boundary,rows,year])
 const visible=useMemo(()=>projectBoundaries(joined.filter(f=>parent==='all'||f.state===parent)),[joined,parent])
 const parents=boundary?.meta.level==='district'?[...new Set(joined.map(f=>f.state))].sort():[]
 const max=Math.max(1,...visible.map(f=>f.count??0))
 return <section className="intel-module">
  <h2>Published crime geographic explorer</h2>
  <p>Registered cognizable IPC/BNS cases, not safety scores. Source: <a href={data.source.url} target="_blank" rel="noopener noreferrer">MHA Lok Sabha Question 332, Annexure I</a>. Boundary files are separate, user-supplied and not authenticated by this dashboard.</p>
  <label>Reporting year <select aria-label="Map reporting year" value={year} onChange={e=>setYear(Number(e.target.value))}>{data.years.map(y=><option key={y}>{y}</option>)}</select></label>
  <p>Obtain boundaries from the <a href="https://onlinemaps.surveyofindia.gov.in/" target="_blank" rel="noopener noreferrer">Survey of India Online Maps Portal</a> (Quick Access → Administrative Boundary Database). Check reuse terms and boundary vintage. Convert to WGS84 GeoJSON with a GIS tool. Nothing is uploaded.</p>
  <details><summary>GeoJSON input and matching rules</summary><p>FeatureCollection; metadata.year, level (state/district), source (HTTPS), license and version. Features require properties.id and properties.name. Optional properties.stateCode is the LGD state code, not a district code, and must agree with the name. District features require properties.state. Polygon/MultiPolygon only; 5 MB maximum. Duplicate state identities, unknown names and mismatched years receive no counts. No district statistics are inferred.</p></details>
  <label>Load boundary GeoJSON <input aria-label="Load boundary GeoJSON" type="file" accept=".geojson,.json,application/geo+json,application/json" onChange={e=>load(e.target.files?.[0])}/></label>
  {error&&<p role="alert">{error}</p>}
  {boundary&&<>
   <p>Declared boundary source: {boundary.meta.source} · {boundary.meta.year} · {boundary.meta.version} · {boundary.meta.license}. Matched features: {joined.filter(f=>f.joinStatus==='matched').length}/{joined.length}. A match checks identity/year only, not geometry authenticity.</p>
   {parents.length>0&&<label>District parent state <select value={parent} onChange={e=>setParent(e.target.value)}><option value="all">All</option>{parents.map(p=><option key={p}>{p}</option>)}</select></label>}
   <svg role="img" aria-label="User-provided boundaries with published state case counts where matched" viewBox="0 0 640 480" style={{width:'100%',maxHeight:520}}>
    {visible.map(f=><path key={f.id} d={f.path} fillRule="evenodd" stroke="var(--text-muted)" strokeWidth=".6" fill={f.count===null?'#cbd5e1':'rgba(180,83,9,'+(.12+.8*f.count/max)+')'}><title>{f.name}: {f.count===null?'No data':f.count.toLocaleString('en-IN')}</title></path>)}
   </svg>
   <p>Gray = unavailable · Orange intensity = relative recorded case volume. Simple longitude/latitude projection, not suitable for navigation.</p>
   <details><summary>Boundary matching diagnostics</summary><div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>Feature</th><th>Status</th><th>Cases</th></tr></thead><tbody>{joined.map(f=><tr key={f.id}><td>{f.name}</td><td>{f.joinStatus}</td><td>{f.count===null?'Unavailable':f.count.toLocaleString('en-IN')}</td></tr>)}</tbody></table></div></details>
  </>}
  <div style={{overflowX:'auto'}}><table className="intel-table"><caption>Published state/UT counts, {year}</caption><thead><tr><th>Jurisdiction</th><th>Cases</th></tr></thead><tbody>{[...rows].sort((a,b)=>a.name.localeCompare(b.name)).map(r=><tr key={r.name}><td>{r.name}</td><td>{r.count.toLocaleString('en-IN')}</td></tr>)}</tbody></table></div>
 </section>
}
