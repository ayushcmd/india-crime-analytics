import React,{useState} from 'react'
import data from '../data/official-ipc-bns.json'
import {selectOfficialOverview} from '../data/officialOverview.js'
export default function OfficialOverview({language='en',onExplore}){
 const [year,setYear]=useState(data.years.at(-1)),[state,setState]=useState('all')
 const view=selectOfficialOverview(year,state)
 const t=(en,hi)=>language==='hi'?hi:en
 const fmt=n=>n.toLocaleString('en-IN')
 return <section className="intel-module">
  <p><strong>{t('Published government reference','प्रकाशित सरकारी आँकड़े')}</strong> · {data.source.reference}. {t('Published 21 July 2026; reporting years 2022–2024.','प्रकाशन 21 जुलाई 2026; रिपोर्टिंग वर्ष 2022–2024।')}</p>
  <p>{t('Cognizable IPC/BNS registered cases only. Special and local laws are excluded. These are not estimates of actual crime or safety.','केवल IPC/BNS के अंतर्गत दर्ज संज्ञेय मामले। विशेष और स्थानीय कानून शामिल नहीं हैं। ये वास्तविक अपराध या सुरक्षा का अनुमान नहीं हैं।')}</p>
  <div className="intel-tools">
   <label>{t('Reporting year','रिपोर्टिंग वर्ष')} <select aria-label={t('Reporting year','रिपोर्टिंग वर्ष')} value={year} onChange={e=>setYear(Number(e.target.value))}>{data.years.map(y=><option key={y}>{y}</option>)}</select></label>
   <label>{t('Jurisdiction','क्षेत्र')} <select aria-label={t('Jurisdiction','क्षेत्र')} value={state} onChange={e=>setState(e.target.value)}><option value="all">{t('All India','सम्पूर्ण भारत')}</option>{data.states.map(r=><option key={r.name}>{r.name}</option>)}</select></label>
  </div>
  <div className="intel-kpis">
   <article style={{padding:18,border:'1px solid var(--border)',borderRadius:10,background:'var(--bg-card)'}}><p>{t('Registered IPC/BNS cases','दर्ज IPC/BNS मामले')} · {year}</p><strong style={{fontSize:'clamp(26px,5vw,42px)'}}>{fmt(view.count)}</strong><p>{view.geography}</p></article>
   <article style={{padding:18,border:'1px solid var(--border)',borderRadius:10,background:'var(--bg-card)'}}><p>{t('Jurisdictions in selection','चयनित क्षेत्र')}</p><strong style={{fontSize:32}}>{view.rows.length}</strong><p>{t('Published coverage: 28 states, 8 UTs','प्रकाशित कवरेज: 28 राज्य, 8 केंद्र शासित प्रदेश')}</p></article>
  </div>
  <p>{t('The 2024 IPC/BNS transition affects comparability. Rates and forecasts are deliberately omitted.','2024 में IPC/BNS परिवर्तन तुलना को प्रभावित करता है। दरें और पूर्वानुमान शामिल नहीं हैं।')}</p>
  <h3>{t('Annual observations','वार्षिक आँकड़े')}</h3><table className="intel-table"><thead><tr><th>{t('Year','वर्ष')}</th><th>{t('Cases','मामले')}</th></tr></thead><tbody>{view.series.map(r=><tr key={r.year}><td>{r.year}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table>
  <h3>{t('State and UT counts','राज्य और केंद्र शासित प्रदेश के मामले')}</h3><div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th>{t('Jurisdiction','क्षेत्र')}</th><th>{t('Cases','मामले')}</th></tr></thead><tbody>{view.rows.map(r=><tr key={r.name}><td>{r.name}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table></div>
  <p><a href={data.source.url} target="_blank" rel="noopener noreferrer">{t('Official source: Lok Sabha Question 332, Annexure I','आधिकारिक स्रोत: लोकसभा प्रश्न 332, अनुलग्नक I')}</a> · {data.version}</p>
  <button className="intel-button" onClick={onExplore}>{t('Open legacy experimental analytics','पुराने प्रायोगिक विश्लेषण खोलें')}</button>
  <small>{t('This reference is bundled and works offline. It does not authenticate or modify the legacy database.','यह संदर्भ ऑफ़लाइन उपलब्ध है। यह पुराने डेटाबेस को सत्यापित या बदलता नहीं है।')}</small>
 </section>
}
