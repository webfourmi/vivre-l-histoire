const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
(async()=>{
 const E=await import('../docs/engine.mjs'),{leisure}=await import('../docs/loisirs.mjs'),{enableLivingRhythm}=await import('../docs/equilibre.mjs');
 let s=E.create('Louise','f','paris','aise');s.sideStory.seed='mobile-v0162';
 while(s.year<1903)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,u.pathname.slice(1)||'index.html');if(!f.startsWith(root+path.sep))throw Error();res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.end(await fs.readFile(f));}catch{res.statusCode=404;res.end()}});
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
    await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.getByText('France · V0.16.2 · Édition GitHub',{exact:true}).waitFor();
    await b('Reprendre ma vie').click();await b('Mes loisirs et mes vacances').click();await overflow('loisirs');
    const item=leisure(enableLivingRhythm(s)).offers.find(o=>o.id==='growth-cycle');assert.ok(item);
    await page.getByRole('button',{name:'Prévoir cette activité · '+item.title,exact:true}).click();assert.equal((await saved()).leisure.plans[0].id,item.id);await overflow('plan');
    await b('Retour à ma vie').click();const choice=b('Voir la décision de 1903');if(await choice.count())await choice.click();
    await page.locator('button.choice:enabled').first().click();await page.locator('.year-confirm').waitFor();await overflow('confirmation');
    await b('Passer en 1904').click();const n=await saved();assert.ok(E.validate(n));assert.equal(n.year,1904);assert.equal(n.leisure.history.at(-1).id,item.id);assert.equal(n.lifeFrom,1903);
    await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();await b('Reprendre ma vie').click();await b('Mes loisirs et mes vacances').click();await overflow('offline');
    assert.ok(await page.getByText('1903 · Louise · '+item.title,{exact:true}).count());assert.deepEqual(errors,[]);
    console.log(width+' px : OK (ancienne sauvegarde, loisir historique, confirmation annuelle, reprise hors ligne)');
   }finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
