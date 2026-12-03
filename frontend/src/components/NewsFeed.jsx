import React from 'react'

const SOURCES=[
 {name:'National Crime Records Bureau',url:'https://www.ncrb.gov.in/',description:'Official crime statistics and publications'},
 {name:'Ministry of Home Affairs',url:'https://www.mha.gov.in/',description:'Government announcements and reports'},
 {name:'Press Information Bureau',url:'https://www.pib.gov.in/',description:'Government press releases'}
]
export default function NewsFeed() {
 return <section>
  <p role="status" style={{color:'var(--text-secondary)',marginBottom:20}}>No verified news articles are currently available in this dashboard. Visit the official sources below for dated releases. This is a source directory, not a live news feed.</p>
  <div style={{display:'grid',gap:12}}>
   {SOURCES.map(source=><article key={source.url} style={{padding:16,border:'1px solid var(--border)',borderRadius:8}}>
    <a href={source.url} target="_blank" rel="noopener noreferrer" style={{color:'var(--accent)'}}>{source.name}</a>
    <p style={{color:'var(--text-muted)',marginTop:6}}>{source.description}</p>
   </article>)}
  </div>
 </section>
}
