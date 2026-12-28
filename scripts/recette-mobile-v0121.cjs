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
 const E=await import('../docs/engine.mjs'),{setRiskMode,riskEvent}=await import('../docs/aleas.mjs'),{enroll}=await import('../docs/metiers.mjs');
 let s=E.create('Louise','f','village','aise');
 const play=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction)));
 while(s.year<1906)s=play(s);
 for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;
 s=enroll(s,s.year,s.actorId,'vente');
 while(s.year<1909)s=play(s);
 s=setRiskMode(s,'gentle');
 for(let i=0;i<20000;i++){s.risks.seed='mobile-recovery-'+i;const d=riskEvent(s);if(d?.personId===s.actorId&&d.severity==='grave')break;}
 s=play(s);assert.ok(E.validate(s));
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
    const panel=page.locator('.recovery-panel');await panel.waitFor();await overflow('convalescence');
    await panel.getByRole('button',{name:/Repos prolongé/}).click();
    assert.equal((await saved()).recovery.plans[0].mode,'rest');
    assert.equal(await panel.getByRole('button',{name:/Repos prolongé/}).getAttribute('aria-pressed'),'true');
    await page.locator('.season-strip button').nth(1).click();
    await overflow('printemps');
    const blocked=page.getByRole('button',{name:/À reporter · convalescence.*Semer avec les jardiniers/});
    assert.ok(await blocked.isDisabled());
    await page.getByRole('button',{name:/Prévoir cette activité.*Un printemps à son rythme/}).click();
    assert.equal((await saved()).leisure.plans[0].id,'recovery-spring');
    await button('Revoir la convalescence').click();await page.locator('.recovery-panel').waitFor();
    await overflow('soins');
    await page.goBack();await page.locator('.season-activities').waitFor();
    await button('Retour à ma vie').click();
    await button('Voir la décision de 1910').click();
    await page.locator('button.choice:enabled').first().click();await page.locator('.year-confirm').waitFor();
    await overflow('confirmation');assert.equal((await saved()).year,1910);
    await button('Passer en 1911').click();await page.locator('.year-recap').waitFor();await overflow('bilan');
    const next=await saved();assert.ok(E.validate(next));assert.equal(next.recovery.history.at(-1).mode,'rest');
    assert.equal(next.leisure.history.at(-1).id,'recovery-spring');assert.deepEqual(errors,[]);
    console.log(width+' px : OK (convalescence, choix, saisons, soins, retour, confirmation et bilan)');
   }finally{await context.close()}
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
