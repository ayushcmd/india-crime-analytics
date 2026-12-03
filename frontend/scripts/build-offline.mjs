import {readdir,readFile,writeFile} from 'node:fs/promises'
import {resolve,relative,join} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const hash=(bytes,encoding='hex')=>createHash('sha256').update(bytes).digest(encoding)
export async function createOfflineWorker(dist,template){
 const root=resolve(dist)
 const entries=[]
 async function visit(dir){
  for(const file of await readdir(dir,{withFileTypes:true})){
   const path=join(dir,file.name),name=relative(root,path).split('\\').join('/')
   if(file.isDirectory()){if(name==='assets'||name.startsWith('assets/'))await visit(path);continue}
   if(!file.isFile())continue
   if(name==='index.html'||name==='manifest.webmanifest'||['app-icon.svg','brand-logo.svg','app-icon-192.png','app-icon-512.png','apple-touch-icon.png'].includes(name)||(name.startsWith('assets/')&&/\.(?:js|css|woff2?|png|jpg|jpeg|svg|webp|ico)$/.test(name))){
    const bytes=await readFile(path)
    entries.push({path:'/'+name,integrity:'sha256-'+hash(bytes,'base64'),size:bytes.length})
   }
  }
 }
 await visit(root)
 entries.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0)
 if(!entries.some(e=>e.path==='/index.html')||!entries.some(e=>/^\/assets\/.*\.js$/.test(e.path))||!entries.some(e=>e.path==='/manifest.webmanifest')||["app-icon.svg","brand-logo.svg","app-icon-192.png","app-icon-512.png","apple-touch-icon.png"].some(name=>!entries.some(e=>e.path==='/'+name)))throw Error('Incomplete offline application build')
 if(entries.length>200||entries.reduce((n,e)=>n+e.size,0)>20_000_000)throw Error('Offline asset budget exceeded')
 const version=hash(JSON.stringify(entries)+'\n'+template).slice(0,24)
 const source=template.replace('__BUILD_VERSION__',JSON.stringify(version)).replace('__BUILD_ASSETS__',JSON.stringify(entries))
 if(source.includes('__BUILD_VERSION__')||source.includes('__BUILD_ASSETS__'))throw Error('Invalid worker template')
 await writeFile(join(root,'sw.js'),source)
 return {version,entries}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const template=await readFile(new URL('./offline-worker.template.js',import.meta.url),'utf8')
 const result=await createOfflineWorker(fileURLToPath(new URL('../dist/',import.meta.url)),template)
 console.log('Offline build '+result.version+' · '+result.entries.length+' public assets')
}
