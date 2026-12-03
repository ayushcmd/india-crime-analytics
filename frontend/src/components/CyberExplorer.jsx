import React,{useEffect,useMemo,useState} from 'react'
import axios from 'axios'
import {API_URL} from '../data/api'
import {getSnapshotData} from '../data/snapshot'
export default function CyberExplorer({filters}){
 const [response,setResponse]=useState(null)
 const key=filters.state
 const fallback=useMemo(()=>getSnapshotData({...filters,category:'Cybercrime'}).trends,[filters.year,filters.state])
 useEffect(()=>{
  const ctrl=new AbortController()
  axios.get(API_URL+'/api/analytics/trends',{params:{state:key==='all'?undefined:key,category:'Cybercrime'},signal:ctrl.signal,timeout:65000})
    .then(({data})=>{if(!Array.isArray(data)||data.some(r=>!Number.isInteger(r?._id?.year)||r._id.category!=='Cybercrime'||!Number.isFinite(r.total)||r.total<0))throw Error('Invalid response');if(!ctrl.signal.aborted)setResponse({key,data})})
    .catch(()=>{if(!ctrl.signal.aborted)setResponse({key,data:null})})
  return ()=>ctrl.abort()
 },[key])
 const source=response?.key===key?response.data:null
 const rows=[...(source??fallback)].sort((a,b)=>a._id.year-b._id.year)
 const max=Math.max(1,...rows.map(r=>r.total))
 return <section className="intel-module">
  <p>Recorded cybercrime category in the current experimental dataset. All available years for {key==='all'?'all states/UTs':key}; the global category and year are not applied here. These are not verified official cases, complaint counts or financial losses.</p>
  <p role="status">{source?'Live API response':'Saved snapshot (unverified)'}</p>
  {!rows.length?<p>No cybercrime observations available.</p>:<table className="intel-table"><thead><tr><th>Year</th><th>Selected record sum</th><th>Relative volume</th></tr></thead><tbody>{rows.map(r=><tr key={r._id.year}><td>{r._id.year}</td><td>{r.total.toLocaleString('en-IN')}</td><td><div aria-hidden="true" style={{width:(r.total/max*100)+'%',height:8,background:'var(--accent)',borderRadius:4}}/></td></tr>)}</tbody></table>}
  <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">Official National Cyber Crime Reporting Portal</a>
 </section>
}
