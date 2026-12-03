import data from './official-ipc-bns.json' with {type:'json'}
export function selectOfficialOverview(year,state='all'){
 const i=data.years.indexOf(year)
 if(i<0)throw Error('Reporting year unavailable')
 const selected=state==='all'?null:data.states.find(r=>r.name===state)
 if(state!=='all'&&!selected)throw Error('Jurisdiction unavailable')
 const counts=selected?selected.counts:data.national
 const rows=(selected?[selected]:data.states).map(r=>({name:r.name,count:r.counts[i]})).sort((a,b)=>a.name.localeCompare(b.name))
 return {geography:selected?.name??'All India',year,count:counts[i],series:data.years.map((year,index)=>({year,count:counts[index]})),rows}
}
