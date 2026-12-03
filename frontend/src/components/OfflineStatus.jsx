import React,{useEffect,useState} from 'react'
export default function OfflineStatus({language='en'}){
 const t=(en,hi)=>language==='hi'?hi:en
 const [online,setOnline]=useState(()=>navigator.onLine!==false)
 const [ready,setReady]=useState(false),[update,setUpdate]=useState(false)
 useEffect(()=>{
  const status=()=>setOnline(navigator.onLine!==false)
  window.addEventListener('online',status);window.addEventListener('offline',status)
  let disposed=false,registration,waitingWorker
  const check=()=>{if(!disposed){setReady(!!navigator.serviceWorker.controller);setUpdate(!!registration?.waiting)}}
  const onState=()=>check()
  const onUpdate=()=>{waitingWorker?.removeEventListener('statechange',onState);waitingWorker=registration.installing;waitingWorker?.addEventListener('statechange',onState);check()}
  if('serviceWorker' in navigator){
   navigator.serviceWorker.addEventListener('controllerchange',check)
   navigator.serviceWorker.ready.then(r=>{if(disposed)return;registration=r;r.addEventListener('updatefound',onUpdate);onUpdate();check()}).catch(()=>{})
  }
  return()=>{disposed=true;window.removeEventListener('online',status);window.removeEventListener('offline',status);if('serviceWorker' in navigator)navigator.serviceWorker.removeEventListener('controllerchange',check);registration?.removeEventListener('updatefound',onUpdate);waitingWorker?.removeEventListener('statechange',onState)}
 },[])
 return <div role="status" className="intel-offline-status" style={{fontSize:12,lineHeight:1.5,color:"var(--text-muted)"}}>
  {!online?<strong>{t('Offline: showing bundled references or saved responses. Live API and AI are unavailable. ','ऑफ़लाइन: संग्रहित संदर्भ या उत्तर दिखाए जा रहे हैं। लाइव API और AI उपलब्ध नहीं हैं। ')}</strong>:null}
  {ready&&<span>{t('Offline application shell ready. ','ऑफ़लाइन ऐप तैयार है। ')}</span>}
  {update&&<span>{t('New version available. Close all dashboard tabs and reopen online to update.','नया संस्करण उपलब्ध है। अपडेट के लिए सभी डैशबोर्ड टैब बंद करें और ऑनलाइन फिर खोलें।')}</span>}
 </div>
}
