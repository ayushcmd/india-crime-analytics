import React,{useState} from 'react'
import data from '../data/official-ipc-bns.json'
import {stateLabel} from '../data/localization.js'
import {officialMeasures,selectMeasure} from '../data/officialMeasures.js'
export default function OfficialOverview({language='en',onExplore}){
 const [year,setYear]=useState(data.years.at(-1)),[state,setState]=useState('all')
 const [measure,setMeasure]=useState('ipc')
 const config=officialMeasures[measure]
 const view=selectMeasure(measure,year,state)
 const t=(en,hi)=>language==='hi'?hi:en
 const fmt=n=>n.toLocaleString('en-IN')
 return <section className="intel-module">
  <p><strong>{t('Published government reference','प्रकाशित सरकारी आँकड़े')}</strong> · {t('Reporting years depend on the selected measure.','रिपोर्टिंग वर्ष चुने गए माप पर निर्भर हैं।')}</p>
  <p>{t('Cognizable registered cases. IPC/BNS, Special and Local Laws (SLL), and the published combined IPC + SLL measure are separate selections. Do not add overlapping totals. These are not estimates of actual crime or safety.','दर्ज संज्ञेय मामले। IPC/BNS, विशेष और स्थानीय कानून (SLL) और संयुक्त IPC + SLL अलग माप हैं। इन्हें दोबारा न जोड़ें। ये वास्तविक अपराध या सुरक्षा का अनुमान नहीं हैं।')}</p>
  <div className="intel-tools">
   <label>{t("Measure","माप")} <select aria-label={t("Measure","माप")} value={measure} onChange={e=>{const next=e.target.value;setMeasure(next);if(!officialMeasures[next].years.includes(year))setYear(officialMeasures[next].years.at(-1))}}>{Object.entries(officialMeasures).map(([id,m])=><option key={id} value={id}>{m[language==="hi"?"hi":"en"]}</option>)}</select></label>
   <label>{t('Reporting year','रिपोर्टिंग वर्ष')} <select aria-label={t('Reporting year','रिपोर्टिंग वर्ष')} value={year} onChange={e=>setYear(Number(e.target.value))}>{config.years.map(y=><option key={y}>{y}</option>)}</select></label>
   <label>{t('Jurisdiction','क्षेत्र')} <select aria-label={t('Jurisdiction','क्षेत्र')} value={state} onChange={e=>setState(e.target.value)}><option value="all">{t('All India','सम्पूर्ण भारत')}</option>{data.states.map(r=><option key={r.name} value={r.name}>{stateLabel(r.name,language)}</option>)}</select></label>
  </div>
  <div className="intel-kpis">
   <article style={{padding:18,border:'1px solid var(--border)',borderRadius:10,background:'var(--bg-card)'}}><p>{config[language==='hi'?'hi':'en']} · {year}</p><strong style={{fontSize:'clamp(26px,5vw,42px)'}}>{fmt(view.count)}</strong><p>{stateLabel(view.geography,language)}</p></article>
   <article style={{padding:18,border:'1px solid var(--border)',borderRadius:10,background:'var(--bg-card)'}}><p>{t('Jurisdictions in selection','चयनित क्षेत्र')}</p><strong style={{fontSize:32}}>{view.rows.length}</strong><p>{t('Published coverage: 28 states, 8 UTs','प्रकाशित कवरेज: 28 राज्य, 8 केंद्र शासित प्रदेश')}</p></article>
  </div>
  <p>{t('The 2024 IPC/BNS transition affects comparability. Rates and forecasts are deliberately omitted.','2024 में IPC/BNS परिवर्तन तुलना को प्रभावित करता है। दरें और पूर्वानुमान शामिल नहीं हैं।')}</p>
  <h2>{t('Annual observations','वार्षिक आँकड़े')}</h2><table className="intel-table"><thead><tr><th scope="col">{t('Year','वर्ष')}</th><th scope="col">{t('Cases','मामले')}</th></tr></thead><tbody>{view.series.map(r=><tr key={r.year}><td>{r.year}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table>
  <h2>{t('State and UT counts','राज्य और केंद्र शासित प्रदेश के मामले')}</h2><div style={{overflowX:'auto'}}><table className="intel-table"><thead><tr><th scope="col">{t('Jurisdiction','क्षेत्र')}</th><th scope="col">{t('Cases','मामले')}</th></tr></thead><tbody>{view.rows.map(r=><tr key={r.name}><td>{stateLabel(r.name,language)}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table></div>
  <p>{t('Sources for displayed series','प्रदर्शित आँकड़ों के स्रोत')}:</p><ul>{view.sources.map(s=><li key={s.version}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.reference}</a> · {s.published} · {s.version}</li>)}</ul><p>{t('2024 SLL and combined totals are not available in these references.','इन संदर्भों में 2024 के SLL और संयुक्त आँकड़े उपलब्ध नहीं हैं।')}</p>
  <button className="intel-button" onClick={onExplore}>{t('Open legacy experimental analytics','पुराने प्रायोगिक विश्लेषण खोलें')}</button>
  <small>{t('This reference is bundled and works offline. It does not authenticate or modify the legacy database.','यह संदर्भ ऑफ़लाइन उपलब्ध है। यह पुराने डेटाबेस को सत्यापित या बदलता नहीं है।')}</small>
 </section>
}
