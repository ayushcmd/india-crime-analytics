import React from 'react'
import {buildCyberReport,renderReportHtml} from '../data/cyberReport.js'
function download(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type}))
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export default function CyberReport({state,metric,year}){
 let report
 try{report=buildCyberReport({state,metric,year})}catch{return <p>Report unavailable for this selection.</p>}
 function save(format){
  const current=buildCyberReport({state,metric,year})
  const name='cybercrime-research-'+year
  if(format==='json')download(name+'.json',JSON.stringify(current,null,2),'application/json')
  else download(name+'.html',renderReportHtml(current),'text/html;charset=utf-8')
 }
 return <section className="intel-module" style={{borderTop:'1px solid var(--border)',paddingTop:16}}>
  <h3>Download a research brief</h3>
  <p>Uses only the selected published cybercrime series and includes source, reporting year, version, all available annual observations and limitations. No AI-generated factual claims.</p>
  <div className="intel-tools"><button className="intel-button" onClick={()=>save('html')}>Print-ready report (HTML)</button><button className="intel-button" onClick={()=>save('json')}>Reproducible report (JSON)</button></div>
  <small>Open the downloaded HTML in your browser and choose Print → Save as PDF. Works without a PDF service or an AI key.</small>
 </section>
}
