import React,{useState,useRef,useEffect} from 'react'
const lines=[
 {number:'112',en:'Emergency response',hi:'आपातकालीन सेवा',url:'https://www.mha.gov.in/emergency-response-support-system-erss'},
 {number:'1930',en:'Cybercrime helpline',hi:'साइबर अपराध हेल्पलाइन',url:'https://cybercrime.gov.in/Webform/crmcondi.aspx'},
 {number:'181',en:'Women helpline',hi:'महिला हेल्पलाइन',url:'https://cybercrime.gov.in/Webform/crmcondi.aspx'},
 {number:'1098',en:'Child helpline',hi:'बाल हेल्पलाइन',url:'https://www.wcd.gov.in/child/child-helpline'}
]
export default function HelplinePopup(){
 const [open,setOpen]=useState(false)
 const button=useRef(null),panel=useRef(null)
 useEffect(()=>{if(open)panel.current?.focus()},[open])
 function close(){setOpen(false);button.current?.focus()}
 return <div onKeyDown={e=>{if(e.key==="Escape"&&open){e.stopPropagation();close()}}} style={{position:'fixed',bottom:16,left:16,zIndex:1000,maxWidth:'calc(100vw - 32px)'}}>
  {open&&<section ref={panel} id="public-helplines" tabIndex={-1} aria-label="Public helplines" style={{width:320,maxWidth:'100%',maxHeight:'65dvh',overflowY:'auto',background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:12,padding:14,marginBottom:8}}>
   <h3>Public helplines / सहायता</h3><p>For immediate danger, call 112.</p>
   {lines.map(l=><div key={l.number} style={{padding:'10px 0',borderBottom:'1px solid var(--border)'}}><strong>{l.en} / {l.hi}</strong><div><a href={'tel:'+l.number} style={{color:'var(--accent)',fontSize:20}}>{l.number}</a> · <a href={l.url} target="_blank" rel="noopener noreferrer">Official source</a></div></div>)}
   <small>Official source pages checked 3 December 2026. This dashboard does not dispatch emergency services.</small>
  </section>}
  <button ref={button} className="intel-button" aria-controls="public-helplines" aria-expanded={open} onClick={()=>open?close():setOpen(true)}>{open?'Close helplines':'Helplines / सहायता'}</button>
 </div>
}
