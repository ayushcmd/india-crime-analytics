// Prefix spreadsheet formulas to protect downstream CSV consumers.
export function csvCell(value){
 if(value==null)return ''
 let s=String(value)
 if(typeof value==='string'&&/^[\s\uFEFF]*[=+\-@\t\r\n]/.test(s))s="'"+s
 return '"'+s.replaceAll('"','""')+'"'
}
export function exportRecords(records,filters,metadata){
 const fields=['state','stateCode','year','category','count','population','crimeRate','datasetVersion','dataKind']
 const csv=[fields.join(','),...records.map(r=>fields.map(k=>csvCell(r[k])).join(','))].join('\r\n')
 const json=JSON.stringify({metadata:{...metadata,filters,recordCount:records.length,provenance:'unverified',warning:'Do not use as official NCRB statistics'},records:records.map(r=>Object.fromEntries(fields.map(k=>[k,r[k]??null])))},null,2)
 return {csv,json}
}
