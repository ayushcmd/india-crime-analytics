import React from 'react'
import {exportRecords} from '../data/exports.js'
function save(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}))
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export default function DataExport({records,filters,live,refreshing,failed,fetchedAt}){
 const enabled=records.length>0&&!refreshing
 function download(format){
  const metadata={source:live?'live API':'saved API response',fetchedAt,refreshFailed:failed}
  const result=exportRecords(records,filters,metadata)
  const name='crime-records-'+filters.year
  if(format==='csv'){
   save(name+'.csv',result.csv,'text/csv;charset=utf-8')
   save(name+'-metadata.json',JSON.stringify(JSON.parse(result.json).metadata,null,2),'application/json')
  }else save(name+'.json',result.json,'application/json')
 }
 return <div className="intel-module" style={{marginBottom:16}}>
  <p>Export the complete loaded filter selection, not just the visible table page. Data is unverified; CSV includes a separate metadata file.</p>
  <div className="intel-tools"><button className="intel-button" disabled={!enabled} onClick={()=>download('csv')}>CSV + metadata</button><button className="intel-button" disabled={!enabled} onClick={()=>download('json')}>JSON</button></div>
  <small>Export is unavailable while data is refreshing or if no detailed records were loaded. Table-local search does not change the export.</small>
 </div>
}
