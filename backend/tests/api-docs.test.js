const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const spec=JSON.parse(fs.readFileSync(path.join(__dirname,'../../docs/openapi.json'),'utf8'));
test('public API docs describe bounded pagination and read-only crime routes',()=>{
 assert.equal(spec.openapi,'3.1.0');
 const p=spec.paths['/api/crimes'];
 assert.ok(p.get);assert.equal(p.post,undefined);
 assert.equal(p.get.parameters.find(x=>x.name==='limit').schema.maximum,500);
 assert.ok(p.get.responses['409']);
 assert.ok(spec.paths['/ready'].get.responses['503']);
});

test('release metadata agrees across app manifests, lockfiles and API docs',()=>{
 const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'../../',name),'utf8'));
 const version=read('backend/package.json').version;
 assert.equal(read('frontend/package.json').version,version);
 for(const dir of ['backend','frontend']){
  const lock=read(dir+'/package-lock.json');assert.equal(lock.version,version);assert.equal(lock.packages[''].version,version);
 }
 assert.equal(spec.info.version,version);
 assert.ok(spec.paths['/'].get);
});
