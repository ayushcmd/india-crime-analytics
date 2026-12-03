import {selectMeasure} from './officialMeasures.js'
export function annualComparison(series,year){
 const current=series.find(r=>r.year===year)
 const previous=series.find(r=>r.year===year-1)
 if(!current||!previous)return {status:'missing',previous:null,delta:null,pct:null}
 // IPC to BNS in 2024 is a classification break, not a safety trend.
 if(year===2024)return {status:'break',previous:previous.count,delta:null,pct:null}
 if(previous.count===0)return {status:'zero',previous:0,delta:current.count,pct:null}
 return {status:'available',previous:previous.count,delta:current.count-previous.count,pct:100*(current.count-previous.count)/previous.count}
}
export function overviewModel(measure,year,state='all'){
 const view=selectMeasure(measure,year,state),national=selectMeasure(measure,year,'all')
 const ranked=[...national.rows].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name))
 const leaders=ranked.slice(0,5)
 const selected=ranked.find(r=>r.name===state)
 if(selected&&!leaders.some(r=>r.name===state))leaders.push(selected)
 return {view,national,leaders,share:state==='all'||national.count===0?null:100*view.count/national.count,change:annualComparison(view.series,year)}
}
export function filterJurisdictions(rows,query,sort,label=name=>name){
 const q=query.trim().toLocaleLowerCase()
 return rows.filter(r=>!q||r.name.toLocaleLowerCase().includes(q)||label(r.name).toLocaleLowerCase().includes(q))
 .sort((a,b)=>sort==='count'?b.count-a.count||a.name.localeCompare(b.name):sort==='ascending'?a.count-b.count||a.name.localeCompare(b.name):label(a.name).localeCompare(label(b.name)))
}
export function chartScale(series){
 const max=Math.max(0,...series.map(r=>r.count))
 if(max===0)return 1
 const magnitude=10**Math.floor(Math.log10(max))
 return Math.ceil(max/magnitude*2)/2*magnitude
}
