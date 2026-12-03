import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {measureBuild,assertBudget} from '../scripts/build-budget.mjs'
test('initial closure excludes dynamic chunks and deduplicates shared assets',async()=>{
 const root=await mkdtemp(join(tmpdir(),'bundle-budget-'))
 try{
  await mkdir(join(root,'.vite'));await mkdir(join(root,'assets'))
  const manifest={main:{file:'assets/main.js',isEntry:true,imports:['shared'],dynamicImports:['chart'],css:['assets/main.css']},shared:{file:'assets/shared.js',css:['assets/main.css']},chart:{file:'assets/chart.js',imports:['shared']}}
  await writeFile(join(root,'.vite/manifest.json'),JSON.stringify(manifest))
  for(const file of ['main.js','shared.js','chart.js','main.css'])await writeFile(join(root,'assets',file),file.repeat(100))
  const result=await measureBuild(root)
  assert.equal(result.initial.files,3);assert.equal(result.total.files,4)
  assert.ok(result.initial.gzip<result.total.gzip)
  assertBudget(result)
  assert.throws(()=>assertBudget({...result,initial:{gzip:240001}}))
 }finally{await rm(root,{recursive:true,force:true})}
})
