import {readFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
export async function measureBuild(root){
 const manifest=JSON.parse(await readFile(join(root,'.vite/manifest.json'),'utf8'))
 const entries=Object.keys(manifest).filter(k=>manifest[k].isEntry)
 if(entries.length!==1)throw Error('Expected one application entry')
 const initial=new Set(),all=new Set(),seen=new Set()
 function collect(key){
  if(seen.has(key))return;seen.add(key)
  const entry=manifest[key]
  if(!entry)throw Error('Missing manifest import: '+key)
  for(const file of [entry.file,...(entry.css??[])])if(/\.(?:js|css)$/.test(file))initial.add(file)
  for(const imported of entry.imports??[])collect(imported)
 }
 collect(entries[0])
 for(const entry of Object.values(manifest))for(const file of [entry.file,...(entry.css??[])])if(/\.(?:js|css)$/.test(file))all.add(file)
 async function size(files){let raw=0,gzip=0;for(const file of files){if(!/^assets\/[A-Za-z0-9_./-]+$/.test(file)||file.includes('..'))throw Error('Unexpected asset path');const bytes=await readFile(join(root,file));raw+=bytes.length;gzip+=gzipSync(bytes).length}return {files:files.size,raw,gzip}}
 return {initial:await size(initial),total:await size(all)}
}
export function assertBudget(result){
 if(result.initial.gzip>240000)throw Error('Initial static JS/CSS exceeds 240 kB gzip')
 if(result.total.gzip>450000)throw Error('Total JS/CSS exceeds 450 kB gzip')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await measureBuild(fileURLToPath(new URL('../dist/',import.meta.url)))
 console.log('BUILD_BUDGET '+JSON.stringify(result))
 assertBudget(result)
}
