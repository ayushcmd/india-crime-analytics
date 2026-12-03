import React,{useState,useMemo,useRef} from 'react'
import {usePublishedScope} from '../hooks/usePublishedScope.js'
import {officialMeasures,selectMeasure} from '../data/officialMeasures.js'
import {validateBoundaries,projectBoundaries} from '../data/boundaryGeo.js'
import {joinPublishedBoundaries,geographicLegend,geographicColor} from '../data/publishedGeo.js'
import {resolveState} from '../data/jurisdictionRegistry.js'
import './published-geography.css'
const fmt=n=>n.toLocaleString('en-IN')
const describe=f=>f.name+': '+(f.count===null?'Unavailable':fmt(f.count))+' · '+f.joinStatus
export default function PublishedGeo(){
 const [{year,measure},updateScope]=usePublishedScope('map')
 const [boundary,setBoundary]=useState(null),[error,setError]=useState(''),[parent,setParent]=useState('all')
 const [selected,setSelected]=useState(null),[fingerprint,setFingerprint]=useState(null)
 const token=useRef(0)
 const view=useMemo(()=>selectMeasure(measure,year,'all'),[measure,year])
 const rows=view.rows
 async function load(file){
  const id=++token.current;setBoundary(null);setError('');setParent('all');setSelected(null);setFingerprint(null)
  if(!file)return
  try{
   if(file.size>5000000)throw Error('Maximum file size is 5 MB; simplify boundaries before importing.')
   const bytes=await file.arrayBuffer()
   const result=validateBoundaries(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
   let digest=null
   if(globalThis.crypto?.subtle)try{digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')}catch{}
   if(id===token.current){setBoundary(result);setFingerprint(digest)}
  }catch(e){if(id===token.current)setError(e.message)}
 }
 const joined=useMemo(()=>boundary?joinPublishedBoundaries(boundary,rows,year):[],[boundary,rows,year])
 const visible=useMemo(()=>projectBoundaries(joined.filter(f=>parent==='all'||f.state===parent)),[joined,parent])
 const parents=boundary?.meta.level==='district'?[...new Set(joined.map(f=>f.state))].sort():[]
 const legend=geographicLegend(visible)
 const active=visible.find(f=>f.id===selected)
 const matched=joined.filter(f=>f.joinStatus==='matched').length
 return <section className="intel-module geo-workspace">
  <div className="geo-panel">
   <h2>Published crime geographic explorer</h2>
   <p>Compare published recorded counts by jurisdiction, not safety or population-adjusted rates. Boundary geometry is user-supplied and not authenticated by this dashboard.</p>
   <div className="intel-tools"><label>Measure <select aria-label="Map measure" value={measure} onChange={e=>updateScope({measure:e.target.value})}>{Object.entries(officialMeasures).map(([id,m])=><option key={id} value={id}>{m.en}</option>)}</select></label>
   <label>Reporting year <select aria-label="Map reporting year" value={year} onChange={e=>updateScope({year:Number(e.target.value)})}>{officialMeasures[measure].years.map(y=><option key={y}>{y}</option>)}</select></label></div>
   <p>Sources: {view.sources.map((s,i)=><React.Fragment key={s.version}>{i>0?' · ':''}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.reference}</a></React.Fragment>)}</p>
   <p>Obtain boundary data from the <a href="https://onlinemaps.surveyofindia.gov.in/Digital_Products.aspx" target="_blank" rel="noopener noreferrer">Survey of India administrative boundary products</a>. Check the exact download's vintage and reuse terms before converting to WGS84 GeoJSON. No boundary archive is bundled.</p>
   <details><summary>GeoJSON input and matching rules</summary><p>FeatureCollection; metadata.year, level (state/district), source (HTTPS), license and version. Features require properties.id and properties.name. Optional properties.stateCode is the LGD state code and must agree with the name. District features require properties.state. Polygon/MultiPolygon only; 5 MB maximum. Duplicate identities, unknown names and mismatched years receive no counts. No district statistics are inferred.</p></details>
   <label className="geo-upload">Load boundary GeoJSON <input aria-label="Load boundary GeoJSON" type="file" accept=".geojson,.json,application/geo+json,application/json" onChange={e=>load(e.target.files?.[0])}/></label>
   <small>Files are processed locally, never uploaded. Fingerprints identify bytes, not authenticity or permission.</small>
   {error&&<p role="alert">{error}</p>}
  </div>
  {boundary?<section className="geo-panel">
   <h3>Boundary coverage</h3><p>Declared source: <a href={boundary.meta.source} target="_blank" rel="noopener noreferrer">{boundary.meta.source}</a> · {boundary.meta.year} · {boundary.meta.version} · {boundary.meta.license}</p>
   <p className="geo-fingerprint">SHA-256: {fingerprint??'Unavailable in this browser context'}</p>
   <div className="geo-coverage"><div><strong>{matched} / {joined.length}</strong><span>Matched features</span></div><div><strong>{boundary.meta.level==='state'?matched:0} / 36</strong><span>Published jurisdictions represented</span></div></div>
   {boundary.meta.year!==year&&<p role="status" className="intel-warning">Boundary year differs from the reporting year. All geographic counts are withheld.</p>}
   {boundary.meta.level==='district'&&<p role="status" className="intel-warning">District counts are unavailable. Parent state totals are not assigned to districts.</p>}
   {parents.length>0&&<label>District parent state <select value={parent} onChange={e=>{setParent(e.target.value);setSelected(null)}}><option value="all">All</option>{parents.map(p=><option key={p}>{p}</option>)}</select></label>}
   <svg role="group" aria-label="User-provided boundaries, select a feature for details" viewBox="0 0 640 480" className="geo-map">
    {visible.map(f=><path key={f.id} d={f.path} fillRule="evenodd" stroke={selected===f.id?'#172336':'#64748b'} strokeWidth={selected===f.id?2:0.8} fill={geographicColor(f.count,legend)} role="button" tabIndex={0} aria-label={describe(f)} aria-pressed={selected===f.id} onClick={()=>setSelected(f.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(f.id)}}}><title>{describe(f)}</title></path>)}
   </svg>
   <div className="geo-legend"><span><i style={{background:'#cbd5e1'}}/>Unavailable</span><span><i style={{background:'#ffffff'}}/>0 recorded cases</span>{legend.bins.map(b=><span key={b.upper}><i style={{background:b.color}}/>{fmt(b.lower)}–{fmt(b.upper)}</span>)}</div>
   <p>Legend ranges follow visible matched counts. Simple longitude/latitude projection; not suitable for navigation.</p>
   <div className="geo-detail" aria-live="polite">{active?describe(active):'Select a feature on the map or in the diagnostics table.'}</div>
   <details><summary>Boundary matching diagnostics</summary><div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th scope="col">Feature</th><th scope="col">Status</th><th scope="col">Cases</th></tr></thead><tbody>{visible.map(f=><tr key={f.id}><th scope="row"><button className="ov-link" onClick={()=>setSelected(f.id)}>{f.name}</button></th><td>{f.joinStatus}</td><td>{f.count===null?'Unavailable':fmt(f.count)}</td></tr>)}</tbody></table></div></details>
  </section>:<div className="geo-empty"><strong>Geographic layer not loaded</strong><p>Import a year-matched boundary file to display a map. The published data table remains available below.</p></div>}
  <section className="geo-panel"><h3>Published state and UT counts</h3><p>{officialMeasures[measure].en} · {year}. These records are available independently of boundary coverage.</p><div style={{overflowX:'auto'}}><table className="intel-table"><caption>Published state/UT counts, {year}</caption><thead><tr><th scope="col">Jurisdiction</th><th scope="col">LGD code</th><th scope="col">Cases</th></tr></thead><tbody>{[...rows].sort((a,b)=>a.name.localeCompare(b.name)).map(r=><tr key={r.name}><th scope="row">{r.name}</th><td>{resolveState(r.name)?.code??'Unavailable'}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table></div></section>
 </section>
}
