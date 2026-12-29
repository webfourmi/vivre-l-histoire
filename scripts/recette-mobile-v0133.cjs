const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
(async()=>{
 const E=await import('../docs/engine.mjs');
 let s=JSON.parse(await fs.readFile(path.resolve(__dirname,'../tests/fixtures/partie-v0123.json'),'utf8'));
 while(s.year<1931)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction)));
 assert.ok(E.validate(s));
 const server=http.createServer(async(req,res)=>{
  try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,u.pathname.slice(1)||'index.html');if(!f.startsWith(root+path.sep))throw Error('invalid path');res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.end(await fs.readFile(f));}
  catch{res.statusCode=404;res.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
  for(const width of [320,360,390,430]){
   const context=await browser.newContext({viewport:{width,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fr-FR'});
   try{
    await context.addInitScript(data=>{if(!localStorage.getItem('vivre-histoire-v01'))localStorage.setItem('vivre-histoire-v01',data)},JSON.stringify({runs:[s],active:s.id}));
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const b=name=>page.getByRole('button',{name,exact:true});
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0]);
    const overflow=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),width+' '+label+' dépassement horizontal');
    const url='http://127.0.0.1:'+server.address().port+'/';
    await page.goto(url);await page.getByText('France · V0.13.3 · Édition GitHub',{exact:true}).waitFor();
    await b('Études et métier').click();await page.getByRole('button',{name:/Gestion des stocks · 6 %/}).click();assert.equal((await saved()).specialties[0].type,'efficient');await overflow('spécialité');
    await b('Ma vie').click();await b('Mon foyer · enfants, temps et budget').click();await page.getByText('Mode historique : les charges essentielles ne peuvent pas être suspendues.',{exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:/Mode libre · aucune charge courante/}).count(),0);await overflow('foyer');
    await b('Ma vie').click();await page.locator('details.historical summary').click();await b('Reprendre les comptes du foyer sur papier').click();assert.equal((await saved()).actualite.plan.choiceId,'1');await overflow('actualité');
    await b('Voir la décision de 1931').click();await page.locator('button.choice:enabled').first().click();await page.locator('.year-confirm').waitFor();await overflow('confirmation');
    await b('Passer en 1932').click();const n=await saved();assert.ok(E.validate(n));assert.equal(n.year,1932);
    await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();await b('Reprendre ma vie').click();assert.equal((await saved()).year,1932);assert.deepEqual(errors,[]);
    console.log(width+' px : OK (ancienne sauvegarde, spécialisation, budget, actualité, année et hors ligne)');
   }finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
