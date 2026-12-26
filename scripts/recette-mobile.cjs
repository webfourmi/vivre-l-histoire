const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{
 const server=http.createServer(async(req,res)=>{
  try{const u=new URL(req.url,'http://localhost');const name=u.pathname.replace(/^\/vivre-l-histoire\//,'')||'index.html';
   const f=path.resolve(root,name);if(!f.startsWith(root+path.sep))throw Error('invalid path');
   const b=await fs.readFile(f);res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.end(b);
  }catch{res.statusCode=404;res.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const context=await browser.newContext({...devices['Galaxy S9+']});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/vivre-l-histoire/';
  await page.goto(url);await page.getByLabel('Prénom',{exact:true}).waitFor();
  assert.ok(await page.getByLabel('Nom de famille').inputValue());
  await page.getByLabel('Personnage').selectOption('m');await page.getByLabel('Milieu familial').selectOption('aise');await page.getByRole('button',{name:'Générer une autre identité d’époque'}).click();
  await page.getByLabel('Prénom',{exact:true}).fill('Pierre');await page.getByLabel('Nom de famille').fill('Le Gall');await page.getByRole('button',{name:'Commencer',exact:true}).click();
  await page.getByRole('heading',{name:'Pierre Le Gall',exact:true}).waitFor();
  for(let y=1884;y<1908;y++){const c=page.locator('button.choice:enabled');await c.first().click();}
  await page.locator('button.choice:enabled').first().click();await page.getByRole('heading',{name:'Choisir le prénom de l’enfant'}).waitFor();
  const rawBefore=await page.evaluate(()=>localStorage.getItem('vivre-histoire-v01'));
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('vivre-histoire-v01')),rawBefore);
  await page.locator('button.choice:enabled').first().click();await page.getByLabel('Prénom',{exact:true}).fill('Anne-Marie');await page.getByRole('button',{name:'Confirmer la naissance'}).click();
  await page.getByRole('button',{name:'Famille',exact:true}).click();await page.getByText('Anne-Marie Le Gall',{exact:true}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile overflow');
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'Reprendre ma vie'}).click();
  await page.getByRole('button',{name:'Famille',exact:true}).click();await page.getByText('Anne-Marie Le Gall',{exact:true}).waitFor();
  assert.deepEqual(errors,[]);console.log('PASS mobile Chromium: création, choix/annulation naissance, patronyme, famille, persistance, hors ligne, aucune erreur JS.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
