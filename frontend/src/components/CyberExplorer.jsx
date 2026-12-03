import React,{useState} from 'react'
import {usePublishedScope} from '../hooks/usePublishedScope.js'
import data from '../data/official-cybercrime.json'
import CyberReport from './CyberReport'
import {stateLabel,metricLabel} from '../data/localization.js'
export default function CyberExplorer({language='en'}){
 const t=(en,hi)=>language==='hi'?hi:en
 const [{year,state,metric},updateScope]=usePublishedScope('cyber')
 const setYear=year=>updateScope({year})
 const setMetric=metric=>updateScope({metric})
 const [showAll,setShowAll]=useState(false)
 const series=state==='all'?data.national:data.states.find(r=>r.name===state)?.counts
 const index=data.years.indexOf(year)
 const rows=state==='all'?data.states:[...data.states].filter(r=>r.name===state)
 const ranked=index<0?[]:[...rows].sort((a,b)=>b.counts[index]-a.counts[index]||a.name.localeCompare(b.name))
 const active=state!=='all'||metric==='total'?series:data.selectedHeads.find(r=>r.name===metric)?.counts
 const selectedCount=index<0?null:active?.[index]??null
 const max=Math.max(1,...(active||[]).filter(Number.isFinite))
 return <section className="intel-module">
  <h2>{t('Official cybercrime reference · 2020–2024','आधिकारिक साइबर अपराध संदर्भ · 2020–2024')}</h2>
  <p>{t('Registered cases from NCRB Crime in India, republished by the Ministry of Home Affairs on 21 July 2026. Separate from the experimental database; not complaint counts, financial losses or safety scores. This page has its own published-data filters.','NCRB की Crime in India रिपोर्ट के दर्ज मामले, जिन्हें गृह मंत्रालय ने 21 जुलाई 2026 को पुनः प्रकाशित किया। ये प्रायोगिक डेटाबेस से अलग हैं; शिकायतों की संख्या, वित्तीय हानि या सुरक्षा के संकेतक नहीं हैं। इस पृष्ठ के फ़िल्टर प्रकाशित आँकड़ों के लिए अलग हैं।')}</p>
  <a href={data.source.url} target="_blank" rel="noopener noreferrer">{t('Official source — Annexures I and II','आधिकारिक स्रोत — अनुलग्नक I और II')}</a>
  <div className="intel-tools"><label>{t("Reporting year","रिपोर्टिंग वर्ष")} <select aria-label={t("Reporting year","रिपोर्टिंग वर्ष")} value={year} onChange={e=>setYear(Number(e.target.value))}>{data.years.map(y=><option key={y}>{y}</option>)}</select></label><label>{t("Jurisdiction","क्षेत्र")} <select aria-label={t("Jurisdiction","क्षेत्र")} value={state} onChange={e=>{updateScope({state:e.target.value,metric:"total"});setShowAll(false)}}><option value="all">{t("All India","सम्पूर्ण भारत")}</option>{data.states.map(r=><option key={r.name} value={r.name}>{stateLabel(r.name,language)}</option>)}</select></label></div>
  <label>{t("Metric","माप")} <select aria-label={t("Metric","माप")} value={state==='all'?metric:'total'} onChange={e=>setMetric(e.target.value)} disabled={state!=='all'}><option value="total">{t('All registered cybercrime cases','दर्ज साइबर अपराध के सभी मामले')}</option>{data.selectedHeads.map(r=><option key={r.name} value={r.name}>{metricLabel(r.name,language)} ({t('national only','केवल राष्ट्रीय स्तर')})</option>)}</select></label>
  <p>{stateLabel(state==='all'?'All India':state,language)} · {t('selected year','चयनित वर्ष')}: {year} · {selectedCount!==null?selectedCount.toLocaleString('en-IN')+' '+t('registered cases','दर्ज मामले'):t('No published value in this reference','इस संदर्भ में प्रकाशित आँकड़ा उपलब्ध नहीं है')}</p>
  <table className="intel-table"><caption>{t('Annual series','वार्षिक आँकड़े')} — {metricLabel(state==='all'?metric:'total',language)}</caption><thead><tr><th scope="col">{t('Year','वर्ष')}</th><th scope="col">{t('Cases','मामले')}</th><th scope="col">{t('Relative volume','सापेक्ष संख्या')}</th></tr></thead><tbody>{data.years.map((y,i)=><tr key={y}><td>{y}</td><td>{active?.[i]==null?t('Not available','उपलब्ध नहीं'):active[i].toLocaleString('en-IN')}</td><td>{active?.[i]!=null&&<div aria-hidden="true" style={{height:8,width:active[i]/max*100+'%',background:'var(--accent)',borderRadius:4}}/>}</td></tr>)}</tbody></table>
  {index>=0&&ranked.length>0&&<><h3>{t('All registered cybercrime cases by state/UT','राज्य और केंद्र शासित प्रदेश के सभी दर्ज साइबर अपराध')} · {year} ({t('all heads','सभी श्रेणियाँ')})</h3><table className="intel-table"><thead><tr><th scope="col">{t('State / UT','राज्य / केंद्र शासित प्रदेश')}</th><th scope="col">{t('Registered cases','दर्ज मामले')}</th></tr></thead><tbody>{ranked.slice(0,showAll?36:10).map(r=><tr key={r.name}><td>{stateLabel(r.name,language)}</td><td>{r.counts[index].toLocaleString('en-IN')}</td></tr>)}</tbody></table>{ranked.length>10&&<button className="intel-button" onClick={()=>setShowAll(v=>!v)}>{showAll?t('Show top 10','शीर्ष 10 दिखाएँ'):t('Show all jurisdictions','सभी क्षेत्र दिखाएँ')}</button>}</>}
  <p>{t('Categories may change across the IPC/BNS transition. Do not sum selected crime heads with their parent totals. Population-adjusted rates are withheld until appropriate denominators are verified.','IPC/BNS परिवर्तन के दौरान श्रेणियाँ बदल सकती हैं। उपश्रेणियों को उनके कुल आँकड़ों में दोबारा न जोड़ें। उपयुक्त जनसंख्या आधार के सत्यापन तक दरें उपलब्ध नहीं हैं।')}</p>
  <CyberReport language={language} state={state} metric={state==='all'?metric:'total'} year={year}/>
  <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">{t('National Cyber Crime Reporting Portal','राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल')}</a>
 </section>
}
