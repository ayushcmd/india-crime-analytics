import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {BRAND_LOGO,BRAND_ICON,BRAND_ORANGE} from '../src/data/brand.js'
const read=name=>readFile(new URL('../public/'+name,import.meta.url))
test('public brand SVGs and embedded report artwork match',async()=>{
 assert.equal((await read('brand-logo.svg')).toString().trim(),BRAND_LOGO)
 assert.equal((await read('app-icon.svg')).toString().trim(),BRAND_ICON)
 assert.equal(BRAND_ORANGE,'#ed6504')
 for(const artwork of [BRAND_LOGO,BRAND_ICON]){assert.ok(artwork.includes(BRAND_ORANGE));assert.ok(!/<script|<image|<foreignObject/i.test(artwork))}
})
test('PWA and social assets have matching declared dimensions',async()=>{
 const manifest=JSON.parse(await read('manifest.webmanifest'))
 assert.equal(manifest.theme_color,BRAND_ORANGE)
 for(const [name,w,h] of [['app-icon-192.png',192,192],['app-icon-512.png',512,512],['apple-touch-icon.png',180,180],['social-preview.png',1200,630]]){
  const b=await read(name)
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h)
 }
 assert.ok(manifest.icons.some(i=>i.src==='/app-icon-192.png'&&i.sizes==='192x192'))
 assert.ok(manifest.icons.some(i=>i.src==='/app-icon-512.png'&&i.sizes==='512x512'))
})
