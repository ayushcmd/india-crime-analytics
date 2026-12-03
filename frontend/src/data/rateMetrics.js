export function singleRecordRate(rows) {
 if(rows.length!==1)return null
 const {count,population}=rows[0]
 return Number.isSafeInteger(count)&&count>=0&&Number.isSafeInteger(population)&&population>0 ? count/population*100000 : null
}
export function groupedCounts(rows,key) {
 const groups=new Map()
 for(const row of rows) {
  const id=key(row),group=groups.get(id)||[]
  group.push(row);groups.set(id,group)
 }
 return [...groups].map(([id,rows])=>[id,{total:rows.reduce((s,r)=>s+r.count,0),rate:singleRecordRate(rows)}]).sort((a,b)=>b[1].total-a[1].total||String(a[0]).localeCompare(String(b[0])))
}
