export function mapCount(name,data=[]) {
 const value=data.find(row=>row.state===name)?.totalCrimes
 return Number.isFinite(value)&&value>=0?value:null
}
export function mapBand(name,data=[]) {
 const value=mapCount(name,data)
 if(value===null)return 'missing'
 const max=Math.max(1,...data.map(row=>Number.isFinite(row.totalCrimes)&&row.totalCrimes>=0?row.totalCrimes:0))
 const ratio=value/max
 return ratio>.55?'critical':ratio>.28?'high':ratio>.10?'moderate':'safe'
}
