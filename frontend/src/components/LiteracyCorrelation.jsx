import React from 'react'
import {stateLabel} from '../data/localization.js'
import literacy from '../data/literacy-plfs-2023-24.json'
export default function LiteracyCorrelation({language='en'}) {
 const t=(en,hi)=>language==='hi'?hi:en
 const rows=Object.entries(literacy.states).sort(([a],[b])=>a.localeCompare(b))
 return <section>
  <p style={{color:'var(--text-secondary)',marginBottom:12}}>{t('Crime–literacy correlation is disabled until verified crime records, comparable geography, time periods and population denominators are available. Correlation would not establish causation.','सत्यापित अपराध आँकड़े, तुलनीय क्षेत्र, समयावधि और जनसंख्या आधार उपलब्ध होने तक अपराध और साक्षरता का सहसंबंध नहीं दिखाया जाएगा। सहसंबंध से कारण सिद्ध नहीं होता।')}</p>
  <p style={{marginBottom:12}}>{t('Official literacy reference: PLFS July 2023–June 2024, persons aged 7+, rural and urban combined. All-India estimate:','आधिकारिक साक्षरता संदर्भ: PLFS जुलाई 2023–जून 2024, 7 वर्ष और उससे अधिक आयु, ग्रामीण और शहरी संयुक्त। अखिल भारतीय अनुमान:')} <strong>{literacy.national}%</strong>.</p>
  <p style={{marginBottom:16}}><a href={literacy.url} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>{t('Source: MoSPI, Lok Sabha Question 4441 (20 August 2025), page 2','स्रोत: MoSPI, लोकसभा प्रश्न 4441 (20 अगस्त 2025), पृष्ठ 2')}</a>. {t('This fixed reference is not filtered by crime year or category.','यह संदर्भ अपराध वर्ष या श्रेणी के अनुसार नहीं बदलता।')}</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,210px),1fr))',gap:8}}>
   {rows.map(([state,rate])=><div key={state} style={{padding:10,border:'1px solid var(--border)',borderRadius:6,display:'flex',justifyContent:'space-between',gap:8}}>
    <span>{stateLabel(state,language)}</span><strong>{rate.toFixed(1)}%</strong>
   </div>)}
  </div>
 </section>
}
