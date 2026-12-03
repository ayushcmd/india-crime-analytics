// Run against the local production build; no production services or API keys.
const { chromium }=require('playwright');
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
test('desktop/mobile official overview, research export and offline shell',{timeout:120000},async()=>{
 const server=await start();let browser;
 try{
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,serviceWorkers:'allow'});
  // Block all external requests, including production API calls and fonts.
  const legacyRequests=[];
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin&&u.pathname.startsWith('/api/'))legacyRequests.push(u.pathname);return u.origin===origin?route.continue():route.abort()});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Official overview',exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.intel-brand img')?.naturalWidth>0);
  const assets=await page.evaluate(async()=>{
    return Promise.all(['/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png','/social-preview.png'].map(async path=>{const img=new Image();img.src=path;await img.decode();return [img.naturalWidth,img.naturalHeight]}))
  });
  assert.deepEqual(assets,[[192,192],[512,512],[180,180],[1200,630]]);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');
  await page.getByRole('button',{name:'Helplines / सहायता',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'public-helplines');
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button',{name:'Helplines / सहायता',exact:true}).getAttribute('aria-expanded'),'false');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Helplines / सहायता');
  await page.getByText('35,44,608',{exact:true}).first().waitFor();
  await page.getByRole('button',{name:/^Select reporting year 2023/}).click();
  assert.equal(await page.getByLabel('Reporting year',{exact:true}).inputValue(),'2023');
  await page.locator('.ov-kpi-primary').getByText('37,63,102',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Reset filters',exact:true}).click();
  await page.getByLabel('Search jurisdictions',{exact:true}).fill('Bihar');
  assert.equal(await page.locator('.ov-table tbody tr').count(),1);
  await page.locator('.ov-table tbody').getByRole('button',{name:'Bihar',exact:true}).click();
  assert.equal(await page.getByLabel('Jurisdiction',{exact:true}).inputValue(),'Bihar');
  await page.locator('.ov-kpi-primary').getByText('2,38,753',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Reset filters',exact:true}).click();
  await page.getByLabel('Search jurisdictions',{exact:true}).fill('not-a-jurisdiction');
  await page.getByText('No matching jurisdiction. Try a different name.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Reset filters',exact:true}).click();
  await fs.mkdir('browser-artifacts',{recursive:true});
  await page.screenshot({path:'browser-artifacts/overview-desktop.png',fullPage:true,animations:'disabled'});
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Overview overflows at '+width);
   if(width===390)await page.screenshot({path:'browser-artifacts/overview-mobile.png',fullPage:true,animations:'disabled'});
  }
  await page.setViewportSize({width:1280,height:900});
  await page.getByLabel('Jurisdiction',{exact:true}).selectOption('Bihar');
  await page.getByText('2,38,753',{exact:true}).first().waitFor();
  await page.getByLabel('Navigation language',{exact:true}).selectOption('hi');
  await page.waitForFunction(()=>document.documentElement.lang==='hi');
  assert.equal(await page.getByLabel('क्षेत्र',{exact:true}).inputValue(),'Bihar');
  assert.equal(await page.locator('.ov-kpi-primary .ov-scope-name').textContent(),'बिहार');
  assert.equal(await page.locator('.ov-kpi-primary .ov-scope-year').textContent(),'2024');
  assert.equal(await page.locator('.ov-kpi-primary .ov-number').textContent(),'2,38,753');
  await page.getByText('2,38,753',{exact:true}).first().waitFor();
  await page.getByLabel('नेविगेशन की भाषा',{exact:true}).selectOption('en');
  await page.waitForFunction(()=>document.documentElement.lang==='en');
  assert.equal(await page.getByLabel('Jurisdiction',{exact:true}).inputValue(),'Bihar');
  await page.getByLabel('Reporting year',{exact:true}).selectOption('2023');
  await page.getByText('2,31,627',{exact:true}).first().waitFor();
  await page.getByLabel('Measure',{exact:true}).selectOption('combined');
  await page.getByText('3,53,502',{exact:true}).first().waitFor();
  await page.getByLabel('Measure',{exact:true}).selectOption('sll');
  await page.getByText('1,21,875',{exact:true}).first().waitFor();
  assert.equal(await page.getByLabel('Reporting year',{exact:true}).locator('option').filter({hasText:/^2024$/}).count(),0);
  await page.locator('#intel-navigation').getByRole('button',{name:'Cybercrime',exact:true}).click();
  await page.getByText('Official cybercrime reference · 2020–2024',{exact:true}).waitFor();
  await page.getByLabel('Reporting year',{exact:true}).selectOption('2024');
  await page.getByLabel('Jurisdiction',{exact:true}).selectOption('Bihar');
  await page.getByText(/Bihar · selected year: 2024 · 6,380 registered cases/).waitFor();
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Reproducible report (JSON)',exact:true}).click();
  const download=await downloadPromise;
  const report=JSON.parse(await fs.readFile(await download.path(),'utf8'));
  assert.equal(report.datasetVersion,'mha-pib-2287039-2026-07-21');
  assert.equal(report.rows.length,5);
  assert.equal(report.geography,'Bihar');assert.equal(report.selectedCount,6380);
  await page.getByRole('button',{name:'Official overview',exact:false}).click();
  await page.locator('.ov-kpi-primary').getByText('1,21,875',{exact:true}).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('overview-state'),'Bihar');
  assert.equal(new URL(page.url()).searchParams.get('overview-measure'),'sll');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.ov-kpi-primary').getByText('1,21,875',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Reset filters',exact:true}).click();
  await page.getByText('35,44,608',{exact:true}).first().waitFor();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
  const cached=await page.evaluate(async()=>{
   const names=(await caches.keys()).filter(n=>n.startsWith('india-crime-public-v1-'));
   const keys=(await Promise.all(names.map(async n=>(await (await caches.open(n)).keys()).map(r=>r.url)))).flat();
   return keys;
  });
  assert.ok(cached.some(u=>u.endsWith('/index.html')));
  assert.ok(cached.some(u=>u.endsWith('/brand-logo.svg')));
  assert.ok(cached.some(u=>u.endsWith('/app-icon-512.png')));
  assert.ok(cached.every(u=>new URL(u).origin===origin&&!new URL(u).pathname.startsWith('/api/')));
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('35,44,608',{exact:true}).first().waitFor();
  await page.getByText('Offline: showing bundled references or saved responses. Live API and AI are unavailable.',{exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.intel-brand img')?.naturalWidth>0);
  await context.setOffline(false);
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button',{name:'Menu',exact:true}).getAttribute('aria-expanded'),'false');
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await page.getByRole('button',{name:'Research lab',exact:false}).click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');
  await page.getByText('Annual trend research',{exact:true}).waitFor();
  await page.getByText(/Forecast withheld/).waitFor();
  assert.deepEqual(legacyRequests,[]);
  // The experimental charts use saved fixtures while external APIs are blocked.
  await page.setViewportSize({width:1280,height:900});
  await page.getByRole('button',{name:'Trends',exact:false}).click();
  await page.locator('.recharts-line-curve').first().waitFor({state:'visible'});
  await page.getByRole('button',{name:'Categories',exact:false}).click();
  await page.locator('.recharts-pie-sector').first().waitFor({state:'visible'});
  await page.getByRole('button',{name:'Compare',exact:false}).click();
  await page.getByLabel('State A',{exact:true}).selectOption('Bihar');
  await page.getByLabel('State B',{exact:true}).selectOption('Delhi');
  await page.locator('.recharts-bar-rectangle').first().waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser?.close();server.kill();}
});
