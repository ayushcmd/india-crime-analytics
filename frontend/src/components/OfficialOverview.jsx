import React,{useMemo,useState} from 'react'
import {usePublishedScope} from '../hooks/usePublishedScope.js'
import data from '../data/official-ipc-bns.json'
import {stateLabel} from '../data/localization.js'
import {officialMeasures} from '../data/officialMeasures.js'
import {overviewModel,filterJurisdictions,chartScale} from '../data/overviewModel.js'
import './official-overview.css'

const fmt=n=>n.toLocaleString('en-IN')
const short=n=>new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(n)
function MetricIcon({kind}){
 return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='cases'?<><path d="M4 19h16M7 15v-4m5 4V7m5 8V4"/></>:kind==='coverage'?<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}</svg>
}
function AnnualChart({series,year,onYear,t}){
 const max=chartScale(series)
 return <div className="ov-chart">
  <div className="ov-chart-top"><span>{t('Registered cases','दर्ज मामले')}</span><span className="ov-legend"><i/>{t('Selected year','चयनित वर्ष')}</span></div>
  <div className="ov-plot">
   <div className="ov-axis" aria-hidden="true">{[1,.75,.5,.25,0].map(r=><span key={r}>{short(max*r)}</span>)}</div>
   <div className="ov-bars">
    <div className="ov-gridlines" aria-hidden="true">{[0,1,2,3,4].map(i=><span key={i}/>)}</div>
    {series.map(r=><button type="button" key={r.year} className="ov-bar-button" aria-label={t('Select reporting year','रिपोर्टिंग वर्ष चुनें')+' '+r.year+' · '+fmt(r.count)} aria-pressed={r.year===year} onClick={()=>onYear(r.year)}>
     <span className="ov-bar-track"><span className="ov-bar" style={{height:(r.count/max*100)+'%'}}><span className="ov-bar-value">{short(r.count)}</span></span></span>
     <span className="ov-bar-year">{r.year}{r.year===2024&&<sup>†</sup>}</span>
    </button>)}
   </div>
  </div>
 </div>
}
export default function OfficialOverview({language='en',onExplore,onGeography,onCyber,onResearch}){
 const [{year,state,measure},updateScope]=usePublishedScope('overview')
 const setYear=year=>updateScope({year})
 const setState=state=>updateScope({state})
 const [query,setQuery]=useState(''),[sort,setSort]=useState('count')
 const config=officialMeasures[measure]
 const {view,national,leaders,share,change}=useMemo(()=>overviewModel(measure,year,state),[measure,year,state])
 const t=(en,hi)=>language==='hi'?hi:en
 const label=name=>stateLabel(name,language)
 const rows=filterJurisdictions(view.rows,query,sort,label)
 const title=config[language==='hi'?'hi':'en']
 const top=Math.max(1,...leaders.map(r=>r.count))
 const changeText=change.status==='available'?(change.pct>0?'+':'')+change.pct.toFixed(1)+'%':change.status==='break'?t('Not comparable','तुलनीय नहीं'):t('Not available','उपलब्ध नहीं')
 return <section className="intel-module official-overview">
  <div className="ov-context">
   <div><div className="ov-kicker"><span className="ov-source-dot"/>{t('Published government reference','प्रकाशित सरकारी आँकड़े')}</div>
   <p>{t('Explore registered crime counts across India using published NCRB references.','प्रकाशित NCRB संदर्भों के आधार पर भारत में दर्ज अपराधों की संख्या देखें।')}</p></div>
   <span className="ov-edition">{t('Reporting coverage','रिपोर्टिंग कवरेज')}<strong>{config.years[0]}–{config.years.at(-1)}</strong></span>
  </div>
  <div className="ov-filter">
   <label>{t('Measure','माप')}<select aria-label={t('Measure','माप')} value={measure} onChange={e=>{updateScope({measure:e.target.value})}}>{Object.entries(officialMeasures).map(([id,m])=><option key={id} value={id}>{m[language==='hi'?'hi':'en']}</option>)}</select></label>
   <label>{t('Reporting year','रिपोर्टिंग वर्ष')}<select aria-label={t('Reporting year','रिपोर्टिंग वर्ष')} value={year} onChange={e=>setYear(Number(e.target.value))}>{config.years.map(y=><option key={y}>{y}</option>)}</select></label>
   <label>{t('Jurisdiction','क्षेत्र')}<select aria-label={t('Jurisdiction','क्षेत्र')} value={state} onChange={e=>{setState(e.target.value);setQuery('')}}><option value="all">{label('All India')}</option>{data.states.map(r=><option key={r.name} value={r.name}>{label(r.name)}</option>)}</select></label>
   <button type="button" className="ov-reset" onClick={()=>{updateScope({measure:'ipc',year:data.years.at(-1),state:'all'});setQuery('');setSort('count')}}>{t('Reset filters','फ़िल्टर रीसेट करें')}</button>
  </div>
  <div className="ov-kpis">
   <article className="ov-kpi ov-kpi-primary"><div className="ov-kpi-top"><span>{title}</span><span className="ov-metric-icon"><MetricIcon kind="cases"/></span></div><strong className="ov-number">{fmt(view.count)}</strong><p><span className="ov-scope-name">{label(view.geography)}</span> · <span className="ov-scope-year">{year}</span></p></article>
   <article className="ov-kpi ov-kpi-coverage"><div className="ov-kpi-top"><span>{t('Jurisdictions in selection','चयनित क्षेत्र')}</span><span className="ov-metric-icon"><MetricIcon kind="coverage"/></span></div><strong className="ov-number">{view.rows.length}<span className="ov-outof"> / 36</span></strong><p>{state==='all'?t('28 states · 8 union territories','28 राज्य · 8 केंद्र शासित प्रदेश'):share===null?t('National share unavailable','राष्ट्रीय हिस्सेदारी उपलब्ध नहीं'):(share.toFixed(1)+'% '+t('of the published national count','प्रकाशित राष्ट्रीय संख्या का'))}</p></article>
   <article className="ov-kpi ov-kpi-context"><div className="ov-kpi-top"><span>{t('Change from previous year','पिछले वर्ष से बदलाव')}</span><span className="ov-metric-icon"><MetricIcon kind="change"/></span></div><strong className={'ov-number'+(change.status!=='available'?' ov-number-text':'')}>{changeText}</strong><p>{change.status==='available'?t('Recorded count change, not risk','दर्ज मामलों की संख्या में बदलाव, जोखिम नहीं'):change.status==='break'?t('2024 IPC/BNS classification transition','2024 IPC/BNS वर्गीकरण परिवर्तन'):t('No usable previous-year baseline','पिछले वर्ष का उपयुक्त आधार नहीं')}</p></article>
  </div>
  <div className="ov-analysis">
   <section className="ov-panel ov-annual"><div className="ov-panel-heading"><div><h2>{t('Annual observations','वार्षिक आँकड़े')}</h2><p>{label(view.geography)} · {title}</p></div><span className="ov-panel-tag">{t('Annual','वार्षिक')}</span></div>
    <AnnualChart series={view.series} year={year} onYear={setYear} t={t}/>
    <p className="ov-footnote">{t('Select a bar to change the reporting year. † 2024 is a legal classification transition; do not interpret the change as a safety trend.','रिपोर्टिंग वर्ष बदलने के लिए बार चुनें। † 2024 कानूनी वर्गीकरण परिवर्तन का वर्ष है; इसे सुरक्षा का रुझान न समझें।')}</p>
    <details className="ov-details"><summary>{t('View exact annual values','सटीक वार्षिक आँकड़े देखें')}</summary><table className="intel-table"><thead><tr><th scope="col">{t('Year','वर्ष')}</th><th scope="col">{t('Cases','मामले')}</th></tr></thead><tbody>{view.series.map(r=><tr key={r.year}><td>{r.year}</td><td>{fmt(r.count)}</td></tr>)}</tbody></table></details>
   </section>
   <section className="ov-panel ov-jurisdiction"><div className="ov-panel-heading"><div><h2>{t('Jurisdiction comparison','क्षेत्रों की तुलना')}</h2><p>{t('National context · highest recorded counts','राष्ट्रीय संदर्भ · सबसे अधिक दर्ज मामले')} · {year}</p></div></div>
    <div className="ov-ranks">{leaders.map(r=><button type="button" className="ov-rank" key={r.name} aria-label={t('Select jurisdiction','क्षेत्र चुनें')+' '+label(r.name)} aria-pressed={state===r.name} onClick={()=>{setState(r.name);setQuery('')}}><span className="ov-rank-head"><span>{label(r.name)}</span><strong>{fmt(r.count)}</strong></span><span className="ov-rank-track"><span style={{width:r.count/top*100+'%'}}/></span></button>)}</div>
    <div className="ov-rank-note"><span>{t('Raw counts, not safety rankings or population-adjusted rates.','कच्ची संख्या, सुरक्षा रैंकिंग या जनसंख्या-समायोजित दरें नहीं।')}</span>{state!=='all'&&<button className="ov-link" onClick={()=>{setState('all');setQuery('')}}>{t('Back to all India','सम्पूर्ण भारत पर लौटें')}</button>}</div>
   </section>
  </div>
  <aside className="ov-method-note"><span className="ov-info-icon" aria-hidden="true">i</span><div><strong>{t('How to read these numbers','इन आँकड़ों को कैसे समझें')}</strong><p>{t('Registered cases are not estimates of actual crime incidence or safety. IPC/BNS, SLL and combined totals overlap; do not add them together. Rates and forecasts are withheld. 2024 SLL and combined counts are unavailable in these references.','दर्ज मामले वास्तविक अपराध या सुरक्षा का अनुमान नहीं हैं। IPC/BNS, SLL और संयुक्त आँकड़े एक-दूसरे में शामिल हैं; इन्हें न जोड़ें। दरें और पूर्वानुमान उपलब्ध नहीं हैं। इन संदर्भों में 2024 के SLL और संयुक्त आँकड़े उपलब्ध नहीं हैं।')}</p></div></aside>
  <section className="ov-panel ov-records"><div className="ov-panel-heading"><div><h2>{t('State and UT counts','राज्य और केंद्र शासित प्रदेश के मामले')}</h2><p>{label(view.geography)} · {year} · {title}</p></div><span className="ov-panel-tag">{rows.length} / {view.rows.length}</span></div>
   <div className="ov-table-controls"><label>{t('Search jurisdictions','क्षेत्र खोजें')}<input aria-label={t('Search jurisdictions','क्षेत्र खोजें')} type="search" placeholder={t('e.g. Bihar','जैसे बिहार')} value={query} onChange={e=>setQuery(e.target.value)}/></label><label>{t('Sort by','क्रम')}<select aria-label={t('Sort jurisdictions','क्षेत्रों का क्रम')} value={sort} onChange={e=>setSort(e.target.value)}><option value="count">{t('Highest count','सबसे अधिक मामले')}</option><option value="ascending">{t('Lowest count','सबसे कम मामले')}</option><option value="name">{t('Name','नाम')}</option></select></label></div>
   <div className="ov-table-wrap"><table className="intel-table ov-table"><thead><tr><th scope="col">{t('Jurisdiction','क्षेत्र')}</th><th scope="col">{t('Cases','मामले')}</th><th scope="col">{t('National share','राष्ट्रीय हिस्सा')}</th></tr></thead><tbody>{rows.map(r=><tr key={r.name}><th scope="row"><button className="ov-link" onClick={()=>{setState(r.name);setQuery('')}}>{label(r.name)}</button></th><td>{fmt(r.count)}</td><td>{national.count===0?'—':(100*r.count/national.count).toFixed(1)+'%'}</td></tr>)}</tbody></table>{rows.length===0&&<p className="ov-empty" role="status">{t('No matching jurisdiction. Try a different name.','कोई मेल खाता क्षेत्र नहीं मिला। दूसरा नाम खोजें।')}</p>}</div>
  </section>
  <div className="ov-bottom"><section className="ov-panel ov-sources"><div className="ov-panel-heading"><div><h2>{t('Sources and provenance','स्रोत और डेटा की उत्पत्ति')}</h2><p>{t('Published tables · bundled reference data','प्रकाशित तालिकाएँ · संग्रहित संदर्भ डेटा')}</p></div></div>{view.sources.map(s=><div className="ov-source-row" key={s.version}><span>{s.published}</span><a href={s.url} target="_blank" rel="noopener noreferrer">{s.reference} ↗</a><small>{s.version}</small></div>)}<p className="ov-footnote">{t('This reference works offline. It does not authenticate or modify the legacy database.','यह संदर्भ ऑफ़लाइन उपलब्ध है। यह पुराने डेटाबेस को सत्यापित या बदलता नहीं है।')}</p></section>
   <section className="ov-panel ov-next"><h2>{t('Explore further','आगे देखें')}</h2><button onClick={onCyber}>{t('Cybercrime reference','साइबर अपराध संदर्भ')} <span aria-hidden="true">↗</span></button><button onClick={onGeography}>{t('Published geography','प्रकाशित भूगोल')} <span aria-hidden="true">↗</span></button><button onClick={onResearch}>{t('Research workspace','शोध केंद्र')} <span aria-hidden="true">↗</span></button><button className="ov-experimental-link" onClick={onExplore}>{t('Open legacy experimental analytics','पुराने प्रायोगिक विश्लेषण खोलें')} <span aria-hidden="true">↗</span></button><p className="ov-footnote">{t('Experimental records are unverified.','प्रायोगिक रिकॉर्ड असत्यापित हैं।')}</p></section></div>
 </section>
}
