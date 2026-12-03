// Fetch all pages only for bounded dashboard/snapshot workloads. Never accept a partial dataset.
export async function collectCrimePages(requestPage,{maxRows=25000,pageSize=500}={}) {
 let total,rows=[],seen=new Set()
 for(let page=1;page<=Math.ceil(maxRows/pageSize)+1;page++){
  const payload=await requestPage(page,pageSize)
  if(!payload||!Array.isArray(payload.data))throw Error('Invalid crime page')
  // Compatibility with the pre-pagination API during deployment.
  if(page===1&&payload.page===undefined&&payload.total===undefined&&payload.count===payload.data.length&&payload.count<=maxRows){
   const ids=new Set()
   for(const row of payload.data){if(!row||typeof row._id!=='string'||ids.has(row._id))throw Error('Invalid or duplicate legacy record');ids.add(row._id)}
   return payload.data
  }
  if(payload.page!==page||payload.limit!==pageSize||payload.count!==payload.data.length||!Number.isSafeInteger(payload.total)||payload.total<0||payload.total>maxRows||payload.data.length>pageSize||typeof payload.hasMore!=='boolean')throw Error('Invalid or oversized crime page')
  if(total===undefined)total=payload.total
  if(total!==payload.total)throw Error('Dataset changed during pagination; retry')
  for(const row of payload.data){
   if(!row||typeof row._id!=='string'||seen.has(row._id))throw Error('Invalid or duplicate crime record')
   seen.add(row._id);rows.push(row)
  }
  if(rows.length>total)throw Error('Unexpected record count')
  if(!payload.hasMore){if(rows.length!==total)throw Error('Incomplete crime data');return rows}
  if(payload.data.length!==pageSize||rows.length>=total)throw Error('Inconsistent pagination')
 }
 throw Error('Page limit exceeded')
}
