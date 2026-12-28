/* Recette visuelle de développement, avec un navigateur Playwright installé.
   N'utilise que des fixtures locales dans des contextes isolés. */
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../docs');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
(async()=>{
 const E=await import('../docs/engine.mjs'),{setLifeGoal}=await import('../docs/bilan.mjs');
 let s=E.create('Louise','f','paris','aise');
 while(s.year<1890)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 s=setLifeGoal(s,s.year,s.actorId,'personal','saisons');
 const server=http.createServer(async(req,res)=>{
  try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,u.pathname.slice(1)||'index.html');
   if(!f.startsWith(root+path.sep))throw Error('invalid path');
   const b=await fs.readFile(f);
   res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.end(b);
  }catch{res.statusCode=404;res.end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  for(const width of [320,360,390,430]){
   const context=await browser.newContext({viewport:{width,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fr-FR'});
   try{
    await context.addInitScript(data=>{if(!localStorage.getItem('vivre-histoire-v01'))localStorage.setItem('vivre-histoire-v01',data)},JSON.stringify({runs:[s],active:s.id}));
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const button=name=>page.getByRole('button',{name,exact:true});
    const overflow=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),width+' '+label+' dépassement horizontal');
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vivre-histoire-v01')).runs[0]);
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await button('Reprendre ma vie').click();await page.locator('.calendar-progress').waitFor();
    assert.equal(await page.locator('.notebook-nav>button').count(),5);
    assert.ok(await page.locator('.notebook-nav').evaluate(n=>getComputedStyle(n).position==='fixed'&&Math.abs(n.getBoundingClientRect().bottom-innerHeight)<2));
    assert.ok(await page.locator('.notebook-nav>button').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().height>=44)));
    await overflow('Ma vie');
    await button('Plus').click();assert.ok(await page.locator('.nav-more').isVisible());await overflow('Plus');await button('Plus').click();
    await button('Voir la décision de 1890').click();
    await page.locator('button.choice:enabled').first().click();await page.locator('.year-confirm').waitFor();
    assert.ok(await page.locator('.projected-effects').isVisible());await overflow('confirmation');
    assert.equal((await saved()).year,1890);
    await page.locator('.season-strip button').nth(2).click();
    assert.equal(await button('Été').getAttribute('aria-pressed'),'true');await overflow('Été');
    await page.getByRole('button',{name:/ · Prendre un moment à l’ombre$/}).click();
    await button('Retour à ma vie').click();
    assert.ok(await page.locator('.season-strip button').nth(2).evaluate(b=>b.classList.contains('planned')));
    await button('Revoir mon choix de 1890').click();await page.locator('.year-confirm').waitFor();
    await button('Passer en 1891').click();await page.locator('.year-recap').waitFor();
    assert.equal((await saved()).year,1891);assert.equal((await saved()).leisure.history.length,1);await overflow('bilan');
    await button('Vie sociale').click();await overflow('Vie sociale');
    await page.goBack();await page.locator('.calendar-progress').waitFor();
    assert.equal((await saved()).year,1891);assert.deepEqual(errors,[]);
    console.log(width+' px : OK (navigation, saisons, décision, bilan, retour)');
   }finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
