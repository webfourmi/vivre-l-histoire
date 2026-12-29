const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
(async()=>{
 const E=await import('../docs/engine.mjs'),{planHousing}=await import('../docs/logement.mjs'),{activateTreasury,changeCash}=await import('../docs/ressources.mjs');
 const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction));
 let s=E.create('Louise','f','village','aise');
 s.sideStory.seed=s.relations.seed='maison-mobile';
 while(s.year<1905)s=step(s);
 s=activateTreasury(s);changeCash(s,2000);s=step(planHousing(s,s.year,'own'));
 assert.ok(E.validate(s));
 const server=http.createServer(async(req,res)=>{
  try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,u.pathname.slice(1)||'index.html');if(!f.startsWith(root+path.sep))throw Error('invalid path');res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.end(await fs.readFile(f));}
  catch{res.statusCode=404;res.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  for(const width of [320,360,390,430]){
   const context=await browser.newContext({viewport:{width,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'fr-FR'});
   try{
    await context.addInitScript(data=>{if(!localStorage.getItem('vivre-histoire-v01'))localStorage.setItem('vivre-histoire-v01',data)},JSON.stringify({runs:[s],active:s.id}));
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    const b=name=>page.getByRole('button',{name,exact:true});
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0]);
    const overflow=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),width+' '+label+' dépassement horizontal');
    const url='http://127.0.0.1:'+server.address().port+'/';
    await page.goto(url);await page.getByText('France · V0.15.5 · Édition GitHub',{exact:true}).waitFor();
    await b('Reprendre ma vie').click();await b('Mon logement').click();
    assert.equal(await page.locator('.home-room').count(),4);await overflow('logement');
    await page.locator('summary').filter({hasText:'Agrandir et devenir propriétaire'}).click();
    await b('Prévoir ce projet · Faire construire une pièce supplémentaire').click();
    assert.equal((await saved()).dwelling.plan.id,'extension');assert.equal(await page.locator('.home-room').count(),4);await overflow('projet');
    await b('Retour à ma vie').click();
    const choose=page.getByRole('button',{name:'Voir la décision de 1906',exact:true});if(await choose.count())await choose.click();
    await page.locator('button.choice:enabled').first().click();await page.locator('.year-confirm').waitFor();await overflow('confirmation');
    await b('Passer en 1907').click();const n=await saved();assert.ok(E.validate(n));assert.equal(n.year,1907);assert.equal(n.dwelling.history.at(-1).id,'extension');
    await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();
    await b('Reprendre ma vie').click();await b('Mon logement').click();assert.equal(await page.locator('.home-room').count(),5);await overflow('extension hors ligne');
    assert.deepEqual(errors,[]);
    if(width===390&&process.env.PREVIEW_PATH)await page.locator('.evolving-house').screenshot({path:process.env.PREVIEW_PATH});
    console.log(width+' px : OK (logement, agrandissement, confirmation, sauvegarde et hors ligne)');
   }finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
