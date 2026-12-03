import ipc from './official-ipc-bns.json' with {type:'json'}
import cyber from './official-cybercrime.json' with {type:'json'}
import {officialMeasures} from './officialMeasures.js'
// Published views have separate query namespaces. Never interpret legacy state/year
// as official selection or apply a national-only crime head to a state.
const keys={overview:['measure','year','state'],cyber:['metric','year','state'],map:['measure','year']}
const one=(p,key)=>p.getAll(key).length===1?p.get(key):null
const latest=years=>Math.max(...years)
const yearOf=(v,years)=>years.includes(Number(v))?Number(v):latest(years)
const stateOf=(v,data)=>data.states.some(s=>s.name===v)?v:'all'
export function normalizePublishedScope(view,input={}){
 if(view==='overview'){
  const measure=Object.hasOwn(officialMeasures,input.measure)?input.measure:'ipc'
  return {measure,year:yearOf(input.year,officialMeasures[measure].years),state:stateOf(input.state,ipc)}
 }
 if(view==='cyber'){
  const state=stateOf(input.state,cyber)
  return {metric:state==='all'&&cyber.selectedHeads.some(r=>r.name===input.metric)?input.metric:'total',year:yearOf(input.year,cyber.years),state}
 }
 if(view==='map'){
  const measure=Object.hasOwn(officialMeasures,input.measure)?input.measure:'ipc'
  return {measure,year:yearOf(input.year,officialMeasures[measure].years)}
 }
 throw Error('Unknown published scope')
}
export function publishedScopeFromSearch(view,search){
 const p=new URLSearchParams(search)
 return normalizePublishedScope(view,Object.fromEntries(keys[view].map(k=>[k,one(p,view+'-'+k)])))
}
export function publishedScopeSearch(view,scope,search=''){
 const p=new URLSearchParams(search),valid=normalizePublishedScope(view,scope)
 for(const key of keys[view])p.set(view+'-'+key,String(valid[key]))
 return p.toString()
}
