// Aggregate annual counts only. No individual or neighborhood risk prediction.
export const METHOD_VERSION='annual-baseline-v1'
export function validateSeries(input){
 if(!input||typeof input.label!=='string'||!input.label.trim()||input.label.length>160||typeof input.source!=='string'||input.source.length>500||typeof input.definition!=='string'||!input.definition.trim()||input.definition.length>500||!Array.isArray(input.rows)||input.rows.length<2||input.rows.length>150)throw Error('Provide label, HTTPS source, measure definition and 2–150 annual rows')
 const url=new URL(input.source)
 if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS source required')
 const rows=input.rows.map(r=>{
  if(!r||!Number.isInteger(r.year)||r.year<1900||r.year>2100||!Number.isSafeInteger(r.count)||r.count<0||r.count>1e12)throw Error('Invalid annual count or year; missing values must not be replaced with zero')
  return {year:r.year,count:r.count}
 }).sort((a,b)=>a.year-b.year)
 for(let i=1;i<rows.length;i++)if(rows[i].year!==rows[i-1].year+1)throw Error('Annual years must be consecutive and unique; do not interpolate gaps')
 const breaks=input.breakYears??[]
 if(!Array.isArray(breaks)||breaks.some(y=>!Number.isInteger(y)||!rows.some(r=>r.year===y)))throw Error('Invalid comparability break years')
 return {label:input.label,source:input.source,definition:input.definition,rows,breakYears:[...new Set(breaks)].sort((a,b)=>a-b)}
}
const median=values=>{const sorted=[...values].sort((a,b)=>a-b),m=Math.floor(sorted.length/2);return sorted.length%2?sorted[m]:(sorted[m-1]+sorted[m])/2}
const mean=values=>values.reduce((a,b)=>a+b,0)/values.length
const models={
 naive:history=>history.at(-1),
 drift:history=>Math.max(0,history.at(-1)+(history.at(-1)-history[0])/(history.length-1))
}
export function forecastAnnual(series){
 const {rows,breakYears}=series
 // Compare models before a separate nine-error calibration period.
 // At least five training values, five selection errors and nine calibration errors.
 if(rows.length<19)return {available:false,reason:'At least 19 consecutive comparable annual observations are required (5 training, 5 model-selection and 9 calibration observations).'}
 if(breakYears.length)return {available:false,reason:'A documented comparability break is present. Supply a homogeneous post-break series instead.'}
 const values=rows.map(r=>r.count),cut=values.length-9
 const selection=Object.keys(models).map(name=>{
  const errors=[]
  for(let i=5;i<cut;i++)errors.push(Math.abs(values[i]-models[name](values.slice(0,i))))
  return {name,mae:mean(errors),n:errors.length}
 }).sort((a,b)=>a.mae-b.mae||(a.name==='naive'?-1:1))
 const chosen=selection[0].name,errors=[]
 for(let i=cut;i<values.length;i++)errors.push(Math.abs(values[i]-models[chosen](values.slice(0,i))))
 const point=models[chosen](values)
 // Maximum of nine held-out absolute errors is a deliberately conservative
 // empirical envelope. No claimed coverage guarantee for dependent annual data.
 const radius=Math.max(...errors)
 return {available:true,year:rows.at(-1).year+1,model:chosen,point:Math.round(point),lower:Math.max(0,Math.floor(point-radius)),upper:Math.ceil(point+radius),selection,calibration:{n:errors.length,mae:mean(errors),maxAbsoluteError:radius},method:METHOD_VERSION}
}
export function changeRows(series){
 const {rows,breakYears}=series,prior=[],breaks=new Set(breakYears),output=[]
 for(let i=1;i<rows.length;i++){
  const prev=rows[i-1],curr=rows[i],delta=curr.count-prev.count
  const pct=prev.count===0?null:delta/prev.count*100
  // Reset baseline on a known structural break; never flag that transition.
  if(breaks.has(curr.year)){prior.length=0;output.push({year:curr.year,count:curr.count,delta,pct,status:'comparability-break',baselineN:0,score:null});continue}
  const baselineN=prior.length
  let status='insufficient-history',score=null
  if(pct===null)status='zero-baseline'
  else if(baselineN>=5){
   const center=median(prior),mad=median(prior.map(v=>Math.abs(v-center)))
   if(mad===0)status='zero-dispersion'
   else{score=.67448975*(pct-center)/mad;status=Math.abs(score)>3.5?'review':'within-baseline'}
  }
  output.push({year:curr.year,count:curr.count,delta,pct,status,baselineN,score})
  if(pct!==null)prior.push(pct)
 }
 return output
}
