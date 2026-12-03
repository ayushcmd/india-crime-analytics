import React,{useEffect,useState} from 'react'
export default function OfflineStatus(){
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
 return <div role="status" style={{fontSize:13,lineHeight:1.5}}>
  {!online?<strong>Offline: showing bundled references or saved responses. Live API and AI are unavailable. </strong>:null}
  {ready&&<span>Offline application shell ready. </span>}
  {update&&<span>New version available. Close all dashboard tabs and reopen online to update.</span>}
 </div>
}
