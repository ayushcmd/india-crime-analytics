import {resolveState} from './jurisdictionRegistry.js'
export function joinPublishedBoundaries(boundaries,rows,year){
 const compatible=boundaries.meta.level==='state'&&boundaries.meta.year===year
 const counts=new Map()
 for(const row of rows){
  const state=resolveState(row.name,row.stateCode)
  if(!state||!Number.isSafeInteger(row.count)||row.count<0)continue
  counts.set(state.code,counts.has(state.code)?null:row.count)
 }
 const codes=boundaries.features.map(f=>resolveState(f.name,f.stateCode)?.code??null)
 const duplicates=new Set(codes.filter((code,i)=>code&&codes.indexOf(code)!==i))
 return boundaries.features.map((f,i)=>{
  const code=codes[i]
  const status=!compatible?'incompatible geography/year':!code?'unmatched or conflicting identity':duplicates.has(code)?'duplicate jurisdiction':counts.get(code)==null?'no published count':'matched'
  return {...f,count:status==='matched'?counts.get(code):null,joinStatus:status}
 })
}
