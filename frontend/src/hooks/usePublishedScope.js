import {useEffect,useState} from 'react'
import {publishedScopeFromSearch,publishedScopeSearch,normalizePublishedScope} from '../data/publishedScope.js'
export function usePublishedScope(view){
 const [scope,setScope]=useState(()=>publishedScopeFromSearch(view,window.location.search))
 useEffect(()=>{
  const onPop=()=>setScope(publishedScopeFromSearch(view,window.location.search))
  window.addEventListener('popstate',onPop)
  return()=>window.removeEventListener('popstate',onPop)
 },[view])
 function update(patch){
  // Read current URL at the event boundary so rapid successive updates merge
  // with the latest selection, not a stale React closure.
  const current=publishedScopeFromSearch(view,window.location.search)
  const next=normalizePublishedScope(view,{...current,...patch})
  const url=window.location.pathname+'?'+publishedScopeSearch(view,next,window.location.search)+window.location.hash
  window.history.replaceState(window.history.state,'',url)
  setScope(next)
 }
 return [scope,update]
}
