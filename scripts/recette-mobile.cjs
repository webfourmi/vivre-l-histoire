const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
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
  await page.waitForFunction(()=>document.querySelector('.hero-portrait')?.naturalWidth>0);const babySrc=await page.locator('.hero-portrait').getAttribute('src');assert.match(babySrc,/-bebe\.webp$/);
  assert.ok(await page.locator('.nav-more').isHidden());
  assert.equal(await page.locator('.daily-group').count(),4);
  assert.equal(await page.locator('.daily-group[open]').count(),0);
  assert.equal(await page.locator('.annual-metric:visible').count(),3);
  await page.getByRole('button',{name:'Déplier les infos',exact:true}).click();
  assert.equal(await page.locator('.daily-group[open]').count(),4);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'annual dashboard mobile overflow');
  await page.getByRole('button',{name:'Replier les infos',exact:true}).click();
  await page.locator('.life-profile summary').click();
  assert.ok(await page.locator('.life-profile .stats').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'profile mobile overflow');
  await page.locator('.life-profile summary').click();
  const explore=()=>page.getByRole('button',{name:'Explorer mon quartier'}).click();
  await explore();
  assert.equal(await page.locator('.visit-place').count(),10);
  await page.locator('.visit-place summary').first().click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'visite mobile');
  await page.locator('.visit-action').first().click();
  await explore();await page.getByRole('button',{name:'Annuler la visite'}).click();
  await explore();await page.locator('.visit-place summary').first().click();await page.locator('.visit-action').first().click();
  for(let y=1884;y<1908;y++){
   if(y===1900){
    await explore();
    assert.equal(await page.locator('.visit-place').count(),11);
    assert.ok(await page.locator('.visit-log').textContent().then(t=>t.includes('1884 · Boulangerie')));
    await page.getByRole('button',{name:'Retour à ma vie'}).click();
   }
   if(y===1905){
    await page.locator('.optional-list summary').click();
    await page.getByRole('button',{name:'Faire une rencontre',exact:true}).click();
    assert.equal(await page.locator('.love-card').count(),4);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'rencontres mobile overflow');
    await page.getByRole('button',{name:'Retour à ma vie',exact:true}).click();
   }
   const c=page.locator('button.choice:enabled');await c.first().click();await page.locator("button.advance-year").click();}
  assert.match(await page.locator('.hero-portrait').getAttribute('src'),/-adulte\.webp$/);
  await page.getByRole('button',{name:'Plus',exact:true}).click();
  await page.getByRole('button',{name:'Études et métier',exact:true}).click();
  await page.getByRole('button',{name:'Définir mon projet professionnel',exact:true}).click();
  await page.getByLabel('Secteur du projet professionnel').selectOption('Commerce');
  assert.equal(await page.locator('.job-card').count(),5);
  await page.getByLabel('Rechercher un métier').fill('vendeur');
  await page.locator('.job-card summary').click();
  await page.getByRole('button',{name:'Choisir cette formation'}).click();
  await page.getByRole('button',{name:'Confirmer mon choix'}).click();
  await page.getByRole('heading',{name:/En formation · Vendeur/}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'jobs mobile overflow');
  await page.getByRole('button',{name:'Ma vie',exact:true}).click();
  await page.locator('.memory-summary summary').click();
  await page.getByRole('button',{name:'Voir les échos du passé'}).click();
  await page.getByText(/^Mémoire et conséquences \(/).waitFor();
  assert.ok(await page.locator('.memory-entry').count()>0);
  assert.ok(await page.locator('.memory-entry').filter({hasText:'Réalisé'}).count()>0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'memory mobile overflow');
  await page.getByRole('button',{name:'Ma vie',exact:true}).click();

  await page.getByRole('button',{name:'Plus',exact:true}).click();
  await page.getByRole('button',{name:'Relations',exact:true}).click();
  assert.ok(await page.locator('.relation-card').count()>=5);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'relations mobile overflow');
  const beforeRelation=await page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0].year);
  const contact=page.locator('.relation-card').first();await contact.locator('summary').click();
  await contact.getByRole('button',{name:'Échanger des nouvelles',exact:true}).click();
  await page.getByText('Interaction enregistrée pour cette année',{exact:true}).waitFor();
  const afterRelation=await page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0]);assert.equal(afterRelation.year,beforeRelation);assert.equal(afterRelation.relations.entries.length,1);
  await page.getByRole('button',{name:'Journal',exact:true}).click();await page.getByText('Relations et rencontres (1)',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Ma vie',exact:true}).click();

  await page.locator('button.choice:enabled').first().click();await page.getByRole('heading',{name:'Choisir le prénom de l’enfant'}).waitFor();
  const rawBefore=await page.evaluate(()=>localStorage.getItem('vivre-histoire-v01'));
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('vivre-histoire-v01')),rawBefore);
  await page.locator('button.choice:enabled').first().click();await page.getByLabel('Prénom',{exact:true}).fill('Anne-Marie');await page.getByRole('button',{name:'Confirmer la naissance'}).click();
  await page.getByRole('button',{name:'Famille',exact:true}).click();await page.getByText('Anne-Marie Le Gall',{exact:true}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'mobile overflow');
  await page.waitForFunction(()=>document.querySelector('.family-portrait')?.naturalWidth>0);
  await page.getByRole('button',{name:'Plus',exact:true}).click();
  await page.getByRole('button',{name:'Cartes postales',exact:true}).click();assert.equal(await page.locator('.postcard').count(),42);
  await page.getByLabel('Collection').selectOption('famille');assert.equal(await page.locator('.postcard').count(),8);
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'Reprendre ma vie'}).click();
  await explore();await page.locator('.visit-log > summary').click();
  assert.ok(await page.getByText(/1884 · Boulangerie/).isVisible());
  await page.getByRole('button',{name:'Retour à ma vie'}).click();
  console.log('PASS visites, annulation, métro en 1900, carnet hors ligne.');
  await page.getByRole('button',{name:'Plus',exact:true}).click();
  await page.getByRole('button',{name:'Relations',exact:true}).click();assert.ok(await page.locator('.relation-card').count()>=5);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0].relations.entries.length),1);
  await page.getByRole('button',{name:'Famille',exact:true}).click();await page.getByText('Anne-Marie Le Gall',{exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.family-portrait')?.naturalWidth>0);
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Exporter l’arbre en SVG'}).click();const svg=await fs.readFile(await (await download).path(),'utf8');assert.match(svg,/data:image\/png;base64,/);
  assert.deepEqual(errors,[]);console.log('PASS mobile Chromium: création, naissance, portraits évolutifs, galerie, relations, mémoire, famille, SVG illustré, persistance, hors ligne, aucune erreur JS.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
