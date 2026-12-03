import { writeFile } from 'node:fs/promises'
import { collectCrimePages } from '../src/data/collectCrimePages.js'

// Run explicitly when updating the bundled fallback; builds never depend on the API.
const api = (process.env.VITE_API_URL || 'https://india-crime-analytics.onrender.com').replace(/\/$/, '')
const data=await collectCrimePages(async(page,limit)=>{
 let response=await fetch(`${api}/api/crimes?page=${page}&limit=${limit}`,{signal:AbortSignal.timeout(90000)})
 if(page===1&&response.status===400){
  const error=await response.clone().json().catch(()=>null)
  if(error?.error==='Unsupported query parameter')response=await fetch(`${api}/api/crimes`,{signal:AbortSignal.timeout(90000)})
 }
 if(!response.ok)throw Error(`Snapshot request failed: ${response.status}`)
 return response.json()
})
const payload={data}
if (!Array.isArray(payload.data) || !payload.data.length) throw new Error('Refusing to replace snapshot with empty data')
const states = [...new Set(payload.data.map(row => row.state))].sort()
const categories = [...new Set(payload.data.map(row => row.category))].sort()
const rows = payload.data.map(row => {
  if (!row.state || !row.category || !Number.isFinite(row.year) || !Number.isFinite(row.count) || !(row.crimeRate===null || Number.isFinite(row.crimeRate))) {
    throw new Error('Invalid crime data in snapshot response')
  }
  // Columnar analytics only: omit database IDs, timestamps, and other record metadata.
  return [states.indexOf(row.state), row.year, categories.indexOf(row.category), row.count, row.crimeRate, Number.isFinite(row.population)&&row.population>0?row.population:null]
}).sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2])
const snapshot = { version: 2, capturedAt: new Date().toISOString(), source: api, states, categories, rows }
await writeFile(new URL('../src/data/dashboard-snapshot.json', import.meta.url), JSON.stringify(snapshot) + '\n')
console.log(`Saved ${rows.length} analytics rows across ${states.length} states`)
