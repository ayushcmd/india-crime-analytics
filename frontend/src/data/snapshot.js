import snapshot from './dashboard-snapshot.json' with { type: 'json' }
import {groupedCounts as totals} from './rateMetrics.js'
export {snapshot}
const rows=snapshot.rows.map(([state,year,category,count,crimeRate,population])=>({state:snapshot.states[state],year,category:snapshot.categories[category],count,crimeRate,population:population??null}))
export const availableYears=[...new Set(rows.map(r=>r.year))].sort((a,b)=>b-a)
export function getSnapshotData({year,state,category}) {
 const matches=row=>(state==='all'||row.state===state)&&(category==='all'||row.category===category)
 const selected=rows.filter(row=>row.year===year&&matches(row))
 const trendGroups=totals(rows.filter(matches),row=>JSON.stringify([row.year,row.category]))
 return {
  dashboard:{totalCrimes:selected.reduce((s,r)=>s+r.count,0),topCategory:totals(selected,r=>r.category)[0]?.[0]||'N/A',topState:totals(selected,r=>r.state)[0]?.[0]||'N/A'},
  crimes:selected,
  trends:trendGroups.map(([key,g])=>{const [year,category]=JSON.parse(key);return {_id:{year,category},total:g.total}}).sort((a,b)=>a._id.year-b._id.year),
  comparison:totals(selected,r=>r.state).map(([_id,g])=>({_id,total:g.total,avgRate:g.rate,rateMethod:'single-record-population-v1'})),
 }
}
