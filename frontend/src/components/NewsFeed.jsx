import React from 'react'

const SOURCES=[
 {name:'National Crime Records Bureau',url:'https://www.ncrb.gov.in/',hi:'राष्ट्रीय अपराध रिकॉर्ड ब्यूरो',hiDescription:'आधिकारिक अपराध आँकड़े और प्रकाशन',description:'Official crime statistics and publications'},
 {name:'Ministry of Home Affairs',url:'https://www.mha.gov.in/',hi:'गृह मंत्रालय',hiDescription:'सरकारी घोषणाएँ और रिपोर्ट',description:'Government announcements and reports'},
 {name:'Press Information Bureau',url:'https://www.pib.gov.in/',hi:'पत्र सूचना कार्यालय',hiDescription:'सरकारी प्रेस विज्ञप्तियाँ',description:'Government press releases'}
]
export default function NewsFeed({language='en'}) {
 const t=(en,hi)=>language==='hi'?hi:en
 return <section>
  <p role="status" style={{color:'var(--text-secondary)',marginBottom:20}}>{t('No verified news articles are currently available in this dashboard. Visit the official sources below for dated releases. This is a source directory, not a live news feed.','इस डैशबोर्ड में अभी सत्यापित समाचार उपलब्ध नहीं हैं। दिनांकित विज्ञप्तियों के लिए नीचे दिए गए आधिकारिक स्रोत देखें। यह स्रोत निर्देशिका है, लाइव समाचार फ़ीड नहीं।')}</p>
  <div style={{display:'grid',gap:12}}>
   {SOURCES.map(source=><article key={source.url} style={{padding:16,border:'1px solid var(--border)',borderRadius:8}}>
    <a href={source.url} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>{t(source.name,source.hi)}</a>
    <p style={{color:'var(--text-muted)',marginTop:6}}>{t(source.description,source.hiDescription)}</p>
   </article>)}
  </div>
 </section>
}
