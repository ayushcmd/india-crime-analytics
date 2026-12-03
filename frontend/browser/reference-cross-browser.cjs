// Cross-engine smoke: no live API, no service-worker dependency.
const {firefox,webkit}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {test}=require('node:test');
const path=require('node:path');
const origin='http://127.0.0.1:4173';
async function start(){
 const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{cwd:path.resolve(__dirname,'..'),stdio:'inherit'});
 try{
  for(let i=0;i<60;i++){
   if(server.exitCode!==null)throw Error('Preview server exited');
   try{if((await fetch(origin)).ok)return server}catch{}
   await new Promise(r=>setTimeout(r,500));
  }
  throw Error('Preview server unavailable');
 }catch(e){server.kill();throw e;}
}

test('published reference, localization and mobile navigation on '+process.env.BROWSER_ENGINE,{timeout:120000},async()=>{
 const engine={firefox,webkit}[process.env.BROWSER_ENGINE];
 assert.ok(engine,'Expected firefox or webkit');
 const server=await start();let browser;
 try{
  browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,serviceWorkers:'block'});
  const apiRequests=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.pathname.startsWith('/api/'))apiRequests.push(url.pathname);
   return url.origin===origin?route.continue():route.abort();
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Official overview',exact:true}).waitFor();
  await page.locator('main article').getByText('35,44,608',{exact:true}).waitFor();
  await page.getByLabel('Jurisdiction',{exact:true}).selectOption('Bihar');
  await page.locator('main article').getByText('2,38,753',{exact:true}).waitFor();
  await page.getByLabel('Navigation language',{exact:true}).selectOption('hi');
  await page.waitForFunction(()=>document.documentElement.lang==='hi');
  assert.equal(await page.getByLabel('क्षेत्र',{exact:true}).inputValue(),'Bihar');
  assert.equal(await page.locator('.ov-kpi-primary .ov-scope-name').textContent(),'बिहार');
  assert.equal(await page.locator('.ov-kpi-primary .ov-scope-year').textContent(),'2024');
  assert.equal(await page.locator('.ov-kpi-primary .ov-number').textContent(),'2,38,753');
  await page.getByLabel('नेविगेशन की भाषा',{exact:true}).selectOption('en');
  await page.waitForFunction(()=>document.documentElement.lang==='en');
  await page.getByLabel('Measure',{exact:true}).selectOption('combined');
  await page.locator('main article').getByText('3,53,502',{exact:true}).waitFor();
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.locator('#intel-navigation').getByRole('button',{name:'Cybercrime',exact:true}).click();
  await page.getByText('Official cybercrime reference · 2020–2024',{exact:true}).waitFor();
  await page.getByLabel('Jurisdiction',{exact:true}).selectOption('Bihar');
  await page.getByText(/Bihar · selected year: 2024 · 6,380 registered cases/).waitFor();
  const downloadEvent=page.waitForEvent('download');
  await page.getByRole('button',{name:'Reproducible report (JSON)',exact:true}).click();
  const download=await downloadEvent;
  const report=JSON.parse(await fs.readFile(await download.path(),'utf8'));
  assert.equal(report.geography,'Bihar');assert.equal(report.selectedCount,6380);
  await page.goBack({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Official overview',exact:true}).waitFor();
  await page.locator('.ov-kpi-primary').getByText('3,53,502',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Measure',{exact:true}).inputValue(),'combined');
  assert.equal(await page.getByLabel('Jurisdiction',{exact:true}).inputValue(),'Bihar');
  assert.equal(new URL(page.url()).searchParams.get('overview-year'),'2023');
  await page.setViewportSize({width:1280,height:900});
  await page.locator('#intel-navigation').getByRole('button',{name:'Published geography',exact:true}).click();
  await page.getByRole('heading',{name:'Published crime geographic explorer',exact:true}).waitFor();
  await page.getByLabel('Map measure',{exact:true}).selectOption('combined');
  assert.equal(await page.getByLabel('Map reporting year',{exact:true}).inputValue(),'2023');
  const fixture={type:'FeatureCollection',metadata:{year:2023,level:'state',source:'https://example.invalid/test-only',license:'test fixture',version:'fixture'},features:[{type:'Feature',properties:{id:'fixture',name:'Bihar',stateCode:'10'},geometry:{type:'Polygon',coordinates:[[[85,25],[86,25],[86,26],[85,25]]]}}]};
  await page.getByLabel('Load boundary GeoJSON').setInputFiles({name:'fixture.geojson',mimeType:'application/geo+json',buffer:Buffer.from(JSON.stringify(fixture))});
  const feature=page.getByRole('button',{name:/^Bihar: 3,53,502/});
  await feature.waitFor();
  await feature.focus();await page.keyboard.press('Enter');
  assert.equal(await feature.getAttribute('aria-pressed'),'true');
  await page.getByLabel('Map reporting year',{exact:true}).selectOption('2022');
  await page.getByText('Boundary year differs from the reporting year. All geographic counts are withheld.',{exact:true}).waitFor();
  await page.getByRole('button',{name:/^Bihar: Unavailable/}).waitFor();
  assert.deepEqual(apiRequests,[]);assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser?.close();server.kill();}
});
