export function validatePairs(value){
 if(!value||!Number.isInteger(value.year)||value.year<1900||value.year>2100||!Array.isArray(value.rows)||value.rows.length<3||value.rows.length>5000)throw Error('Provide 3–5000 aligned rows and one valid year')
 for(const k of ['xLabel','yLabel','xSource','ySource'])if(typeof value[k]!=='string'||!value[k].trim()||value[k].length>500)throw Error('Missing '+k)
 for(const k of ['xSource','ySource']){let url;try{url=new URL(value[k])}catch{throw Error('Invalid source URL')}if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS source URLs required')}
 const seen=new Set(),rows=value.rows.map(r=>{
  if(!r||typeof r.geography!=='string'||!r.geography.trim()||r.geography.length>150||!Number.isFinite(r.x)||!Number.isFinite(r.y))throw Error('Invalid or missing observation')
  const geography=r.geography.trim()
  if(seen.has(geography))throw Error('Duplicate geography')
  seen.add(geography);return {geography,x:r.x,y:r.y}
 })
 return {year:value.year,xLabel:value.xLabel,yLabel:value.yLabel,xSource:value.xSource,ySource:value.ySource,rows}
}
export function pearson(rows){
 if(rows.length<3)return null
 const sx=Math.max(...rows.map(r=>Math.abs(r.x))),sy=Math.max(...rows.map(r=>Math.abs(r.y)))
 if(!sx||!sy)return null
 const x=rows.map(r=>r.x/sx),y=rows.map(r=>r.y/sy),n=x.length
 const mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n
 let xy=0,xx=0,yy=0
 for(let i=0;i<n;i++){const a=x[i]-mx,b=y[i]-my;xy+=a*b;xx+=a*a;yy+=b*b}
 if(!xx||!yy)return null
 return Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy)))
}
