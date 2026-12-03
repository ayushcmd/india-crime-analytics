import {resolveState} from './jurisdictionRegistry.js'
export function joinPublishedBoundaries(boundaries,rows,year){
 const compatible=boundaries.meta.level==='state'&&boundaries.meta.year===year
 const counts=new Map()
 for(const row of rows){
  const state=resolveState(row.name,row.stateCode)
  if(!state)continue
  counts.set(state.code,counts.has(state.code)||!Number.isSafeInteger(row.count)||row.count<0?null:row.count)
 }
 const codes=boundaries.features.map(f=>resolveState(f.name,f.stateCode)?.code??null)
 const duplicates=new Set(codes.filter((code,i)=>code&&codes.indexOf(code)!==i))
 return boundaries.features.map((f,i)=>{
  const code=codes[i]
  const status=!compatible?'incompatible geography/year':!code?'unmatched or conflicting identity':duplicates.has(code)?'duplicate jurisdiction':counts.get(code)==null?'no published count':'matched'
  return {...f,count:status==='matched'?counts.get(code):null,joinStatus:status}
 })
}

export function geographicLegend(features){
 const values=features.map(f=>f.count).filter(n=>Number.isSafeInteger(n)&&n>=0)
 const max=Math.max(0,...values)
 const thresholds=max?Array.from(new Set([Math.ceil(max/4),Math.ceil(max/2),Math.ceil(max*3/4),max])):[]
 const colors=['#fbd9bd','#f6a66c','#db701e','#9e3f06']
 return {max,bins:thresholds.map((upper,i)=>({lower:i===0?1:thresholds[i-1]+1,upper,color:colors[i]}))}
}
export function geographicColor(count,legend){
 if(!Number.isSafeInteger(count)||count<0)return '#cbd5e1'
 if(count===0)return '#ffffff'
 return legend.bins.find(b=>count>=b.lower&&count<=b.upper)?.color??'#cbd5e1'
}
