// Local GeoJSON only. Metadata is declared by the file supplier, not authenticated.
export function validateBoundaries(input){
 if(!input||input.type!=='FeatureCollection'||!Array.isArray(input.features)||!input.features.length||input.features.length>1000)throw Error('Expected a GeoJSON FeatureCollection with 1–1000 features')
 const meta=input.metadata
 if(!meta||!Number.isInteger(meta.year)||meta.year<1900||meta.year>2100||!['state','district'].includes(meta.level))throw Error('Provide metadata.year and metadata.level (state or district)')
 for(const key of ['source','license','version'])if(typeof meta[key]!=='string'||!meta[key].trim()||meta[key].length>300)throw Error('Missing boundary metadata: '+key)
 const url=new URL(meta.source);if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS source required')
 let positions=0;const seen=new Set()
 const features=input.features.map(f=>{
  const p=f?.properties,g=f?.geometry
  if(f?.type!=='Feature'||!p||typeof p.id!=='string'||!p.id.trim()||seen.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>150)throw Error('Missing or duplicate geography identifier')
  seen.add(p.id)
  if(meta.level==='district'&&(typeof p.state!=='string'||!p.state.trim()))throw Error('District requires parent state name')
  if(!g||!['Polygon','MultiPolygon'].includes(g.type)||!Array.isArray(g.coordinates))throw Error('Polygon/MultiPolygon required')
  const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates
  if(!polygons.length)throw Error('Empty polygon')
  for(const poly of polygons){
   if(!Array.isArray(poly)||!poly.length)throw Error('Empty ring collection')
   for(const ring of poly){
    if(!Array.isArray(ring)||ring.length<4)throw Error('Invalid ring')
    for(const pt of ring){
     if(++positions>150000||!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)||pt[0]<-180||pt[0]>180||pt[1]<-90||pt[1]>90)throw Error('Invalid or excessive WGS84 coordinates')
    }
    const a=ring[0],b=ring.at(-1)
    if(a[0]!==b[0]||a[1]!==b[1])throw Error('Polygon rings must be closed')
    let area=0
    for(let i=1;i<ring.length;i++)area+=ring[i-1][0]*ring[i][1]-ring[i][0]*ring[i-1][1]
    if(Math.abs(area)<1e-12)throw Error('Degenerate polygon ring')
   }
  }
  return {id:p.id,name:p.name,state:p.state,stateCode:p.stateCode,polygons}
 })
 return {meta,features}
}
export function projectBoundaries(features,width=640,height=480){
 if(!features.length)return []
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
 for(const f of features)for(const p of f.polygons)for(const r of p)for(const [x,y] of r){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
 const scale=Math.min((width-24)/Math.max(maxX-minX,.001),(height-24)/Math.max(maxY-minY,.001))
 const left=(width-(maxX-minX)*scale)/2,top=(height-(maxY-minY)*scale)/2
 return features.map(f=>({...f,path:f.polygons.map(p=>p.map(r=>r.map(([x,y],i)=>(i?'L':'M')+(left+(x-minX)*scale).toFixed(2)+','+(top+(maxY-y)*scale).toFixed(2)).join(' ')+' Z').join(' ')).join(' ')}))
}
export function joinStateCounts(boundaries,rows,year){
 const counts=new Map()
 for(const row of rows){if(typeof row.state==='string'&&Number.isFinite(row.totalCrimes)&&row.totalCrimes>=0){counts.set(row.state,counts.has(row.state)?null:row.totalCrimes)}}
 const compatible=boundaries.meta.level==='state'&&boundaries.meta.year===year
 return boundaries.features.map(f=>({...f,count:compatible?(counts.get(f.name)??null):null}))
}
