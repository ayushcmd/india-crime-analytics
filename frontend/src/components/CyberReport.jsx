import React from 'react'
import {buildCyberReport,renderReportHtml} from '../data/cyberReport.js'
function download(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type}))
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export default function CyberReport({state,metric,year,language='en'}){
 const t=(en,hi)=>language==='hi'?hi:en
 let report
 try{report=buildCyberReport({state,metric,year})}catch{return <p>{t('Report unavailable for this selection.','इस चयन की रिपोर्ट उपलब्ध नहीं है।')}</p>}
 function save(format){
  const current=buildCyberReport({state,metric,year})
  const name='cybercrime-research-'+year
  if(format==='json')download(name+'.json',JSON.stringify(current,null,2),'application/json')
  else download(name+'.html',renderReportHtml(current),'text/html;charset=utf-8')
 }
 return <section className="intel-module" style={{borderTop:'1px solid var(--border)',paddingTop:16}}>
  <h3>{t('Download a research brief','शोध सारांश डाउनलोड करें')}</h3>
  <p>{t('Uses only the selected published cybercrime series and includes source, reporting year, version, all available annual observations and limitations. No AI-generated factual claims.','केवल चयनित प्रकाशित साइबर अपराध आँकड़ों पर आधारित है। स्रोत, रिपोर्टिंग वर्ष, संस्करण, उपलब्ध वार्षिक आँकड़े और सीमाएँ शामिल हैं। AI से बनाए गए तथ्य नहीं हैं।')}</p>
  <div className="intel-tools"><button className="intel-button" onClick={()=>save('html')}>{t('Print-ready report (HTML)','प्रिंट के लिए रिपोर्ट (HTML)')}</button><button className="intel-button" onClick={()=>save('json')}>{t('Reproducible report (JSON)','पुनरुत्पाद्य रिपोर्ट (JSON)')}</button></div>
  <small>{t('Open the downloaded HTML in your browser and choose Print → Save as PDF. Works without a PDF service or an AI key.','डाउनलोड की गई HTML रिपोर्ट ब्राउज़र में खोलें और Print → Save as PDF चुनें। PDF सेवा या AI कुंजी की आवश्यकता नहीं है।')}{language==='hi'&&' डाउनलोड की गई रिपोर्ट की भाषा अंग्रेज़ी है।'}</small>
 </section>
}
