// Fixed public read-only URLs; no secrets, AI calls or writes.
const api='https://india-crime-analytics.onrender.com'
const site='https://india-crime-analytics.vercel.app'
const checks=[
 ['frontend',site,r=>r.headers.get('content-type')?.includes('text/html')],
 ['liveness',api+'/health',async r=>(await r.json()).status==='OK'],
 ['readiness',api+'/ready',async r=>(await r.json()).status==='READY'],
 ['bounded records',api+'/api/crimes?page=1&limit=1',async r=>{const d=await r.json();return d.page===1&&d.limit===1&&Array.isArray(d.data)&&d.data.length<=1&&Number.isSafeInteger(d.total)}],
 ['dashboard summary',api+'/api/analytics/dashboard?year=2024',async r=>Number.isFinite((await r.json()).totalCrimes)],
 ['invalid filter rejection',api+'/api/crimes?year=invalid',async r=>r.status===400]
]
for(const [name,url,valid] of checks){
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(90000),redirect:'error',headers:{Accept:'application/json, text/html'}})
  if((name!=='invalid filter rejection'&&!response.ok)||!await valid(response))throw Error('Unexpected response status or schema: '+response.status)
  console.log('PASS '+name)
 }catch(e){console.error('FAIL '+name+': '+e.message);process.exitCode=1}
}
