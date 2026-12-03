const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pagination,queryPage,sort,publicProjection}=require('../src/config/pagination');
test('bounded pagination rejects malformed and excessive values',()=>{
 assert.deepEqual(pagination({}),{page:1,limit:250,offset:0});
 assert.deepEqual(pagination({page:'2',limit:'100'}),{page:2,limit:100,offset:100});
 for(const q of [{page:'0'},{page:'1x'},{page:['1','2']},{limit:'501'},{page:'1000000'},{limit:'0'}])assert.throws(()=>pagination(q));
});
test('query pagination uses a stable sort and reports totals',async()=>{
 let applied={};
 const chain={sort(s){applied.sort=s;return this},skip(n){applied.skip=n;return this},limit(n){applied.limit=n;return this},lean(){return this},maxTimeMS(){return Promise.resolve([{_id:'a'}])}};
 const Model={countDocuments:()=>({maxTimeMS:()=>Promise.resolve(2)}),find:(filter,projection)=>{applied.projection=projection;return chain}};
 const p=await queryPage(Model,{}, {page:'1',limit:'1'});
 assert.deepEqual(applied,{projection:publicProjection,sort,skip:0,limit:1});
 assert.equal(p.hasMore,true);assert.equal(p.total,2);assert.equal(p.count,1);
});
