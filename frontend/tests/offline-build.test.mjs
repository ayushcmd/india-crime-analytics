import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createOfflineWorker} from '../scripts/build-offline.mjs'
test('offline build is content versioned and only includes explicit public assets',async()=>{
 const root=await mkdtemp(join(tmpdir(),'offline-test-'))
 try{
  await mkdir(join(root,'assets'))
  for(const [file,body] of [['index.html','<html>test</html>'],['manifest.webmanifest','{}'],['app-icon.svg','<svg/>'],['brand-logo.svg','<svg/>'],['app-icon-192.png','icon'],['app-icon-512.png','icon'],['apple-touch-icon.png','icon'],['social-preview.png','social'],['assets/a.js','public app'],['assets/a.js.map','private map'],['secret.txt','never cache']])await writeFile(join(root,file),body)
  const template=await readFile(new URL('../scripts/offline-worker.template.js',import.meta.url),'utf8')
  const a=await createOfflineWorker(root,template),b=await createOfflineWorker(root,template)
  assert.equal(a.version,b.version)
  assert.deepEqual(a.entries.map(e=>e.path),['/app-icon-192.png','/app-icon-512.png','/app-icon.svg','/apple-touch-icon.png','/assets/a.js','/brand-logo.svg','/index.html','/manifest.webmanifest'])
  assert.ok(a.entries.every(e=>e.integrity.startsWith('sha256-')))
  await writeFile(join(root,'assets/a.js'),'new app')
  assert.notEqual((await createOfflineWorker(root,template)).version,a.version)
  const sw=await readFile(join(root,'sw.js'),'utf8')
  assert.ok(!sw.includes('__BUILD_VERSION__'));assert.ok(!sw.includes('secret.txt'));assert.ok(!sw.includes('social-preview.png'));assert.ok(!sw.includes('skipWaiting()'))
 }finally{await rm(root,{recursive:true,force:true})}
})
