// Match the backend chat guard. Preserve the newest contiguous valid suffix.
export const CHAT_LIMITS=Object.freeze({messages:20,each:2000,total:12000})
export function boundedHistory(messages){
 const result=[];let total=0
 for(let i=messages.length-1;i>=0&&result.length<CHAT_LIMITS.messages;i--){
  const m=messages[i]
  if(!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.localOnly)continue
  const content=m.content.trim().slice(0,CHAT_LIMITS.each)
  if(total+content.length>CHAT_LIMITS.total)break
  total+=content.length;result.unshift({role:m.role,content})
 }
 if(result.at(-1)?.role!=='user')throw Error('A user question is required')
 return result
}
export function chatScope(filters){
 return {year:filters?.year,state:filters?.state??'all',category:filters?.category??'all'}
}
export function validateChatResponse(value,scope){
 const e=value?.evidence
 if(typeof value?.reply!=='string'||!value.reply.trim()||value.reply.length>20000||!['ai-explanation','deterministic'].includes(value.mode))throw Error('Invalid assistant response')
 if(!e||e.scope?.year!==scope.year||e.scope?.state!==scope.state||e.scope?.category!==scope.category||e.provenance!=='unverified')throw Error('Unexpected evidence scope')
 if(!Number.isSafeInteger(e.rowCount)||e.rowCount<0||typeof e.warning!=='string'||!Number.isFinite(Date.parse(e.retrievedAt))||!Array.isArray(e.sourcePaths)||e.sourcePaths.some(p=>typeof p!=='string'||!/^\/api\/analytics\/(dashboard|trends)\?/.test(p)))throw Error('Invalid evidence')
 if(e.rowCount===0?e.recordSum!==null:!Number.isSafeInteger(e.recordSum)||e.recordSum<0)throw Error('Invalid evidence count')
 return {content:value.reply,evidence:e,mode:value.mode}
}
