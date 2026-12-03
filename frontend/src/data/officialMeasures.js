import historical from './official-ipc-sll.json' with {type:'json'}
import current from './official-ipc-bns.json' with {type:'json'}
export const officialMeasures={
 ipc:{en:'Registered IPC/BNS cases',hi:'दर्ज IPC/BNS मामले',years:[2021,2022,2023,2024]},
 sll:{en:'Registered SLL cases',hi:'दर्ज विशेष और स्थानीय कानून के मामले',years:historical.years},
 combined:{en:'Combined IPC + SLL cases',hi:'कुल IPC और SLL मामले',years:historical.years}
}
export function selectMeasure(measure,year,state='all'){
 const config=officialMeasures[measure]
 if(!config||!config.years.includes(year))throw Error('Measure or reporting year unavailable')
 if(state!=='all'&&!historical.states.some(s=>s.name===state))throw Error('Jurisdiction unavailable')
 function value(y,name){
  if(measure==='ipc'&&current.years.includes(y)){
   const i=current.years.indexOf(y)
   return name==='all'?current.national[i]:current.states.find(r=>r.name===name).counts[i]
  }
  const i=historical.years.indexOf(y)
  return name==='all'?historical.national[measure][i]:historical.states.find(r=>r.name===name)[measure][i]
 }
 const refs=measure==='ipc'?[historical,current]:[historical]
 return {year,measure,geography:state==='all'?'All India':state,count:value(year,state),series:config.years.map(y=>({year:y,count:value(y,state)})),rows:historical.states.filter(r=>state==='all'||r.name===state).map(r=>({name:r.name,count:value(year,r.name)})).sort((a,b)=>a.name.localeCompare(b.name)),sources:refs.map(r=>({version:r.version,...r.source}))}
}
