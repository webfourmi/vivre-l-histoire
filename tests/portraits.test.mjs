import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {portraitFor,portraitTimeline,seriesFor,portraitPaths,collectPortraitData,portraitNotice} from '../docs/portraits.mjs';
import {familyTreeSVG} from '../docs/family-svg.mjs';
import * as E from '../docs/engine.mjs';
const girl={name:'Louise Martin',id:'p0',sex:'f',birthYear:1884,deathYear:null};
test('age transitions select the same face series with six valid stages',()=>{
 const expected=[[0,'bebe'],[3,'bebe'],[4,'enfant'],[11,'enfant'],[12,'ado'],[19,'ado'],[20,'adulte'],[39,'adulte'],[40,'mature'],[59,'mature'],[60,'aine'],[85,'aine']];
 for(const [age,stage]of expected){const p=portraitFor(girl,1884+age);assert.equal(p.stage,stage);assert.equal(p.series,seriesFor(girl));assert.equal(p.age,age);assert.ok(portraitPaths.includes(p.src))}
 assert.equal(portraitFor(girl,1883),null);assert.equal(portraitFor(girl,'1900'),null);
 assert.notEqual(seriesFor({...girl,sex:'m'}).charAt(0),seriesFor(girl).charAt(0));
});
test('timeline shows only stages reached, freezes death status, and does not invent an age',()=>{
 assert.deepEqual(portraitTimeline(girl,1900).map(x=>[x.year,x.stage]),[[1884,'bebe'],[1888,'enfant'],[1896,'ado']]);
 const dead={...girl,deathYear:1923};assert.equal(portraitFor(dead,1940).age,39);assert.equal(portraitFor(dead,1940).stage,'adulte');assert.equal(portraitTimeline(dead,1940).length,4);
 const unknown={...girl,birthYear:null};assert.equal(portraitFor(unknown,1940).age,null);assert.equal(portraitFor(unknown,1940).label,'Âge non renseigné');assert.equal(portraitTimeline(unknown,1940).length,1);assert.equal(portraitFor(unknown,1940).src,portraitFor(unknown,1884).src);
});
test('portrait identity unchanged after backup export/import and no mutation',()=>{
 let s=E.create('Louise','f','paris','aise');const snapshot=JSON.stringify(s);
 const out=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];assert.notEqual(s.id,out.id);
 for(const p of s.family){const q=out.family.find(f=>f.id===p.id);assert.equal(portraitFor(p,s.year,s.family).src,portraitFor(q,out.year,out.family).src)}
 assert.equal(JSON.stringify(s),snapshot);assert.ok(E.validate(out));
});
test('four series used, all 24 files are valid and precached',async()=>{
 const root=new URL('../docs/',import.meta.url),sw=await fs.readFile(new URL('sw.js',root),'utf8');let bytes=0;
 const set=new Set();for(const sex of ['f','m'])for(let i=0;i<30;i++)set.add(seriesFor({...girl,sex,name:'Nom '+i}));assert.equal(set.size,4);
 assert.equal(portraitPaths.length,24);assert.equal(new Set(portraitPaths).size,24);assert.match(portraitNotice,/fictif/);
 for(const src of portraitPaths){const b=await fs.readFile(new URL(src,root));assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(b.length<70000,src);bytes+=b.length;assert.ok(sw.includes("'./"+src+"'"))}
 assert.ok(bytes<1500000);
});
test('SVG embeds local portraits, falls back on missing assets, escapes data',async()=>{
 const s=E.create('Louise','f','paris','aise'),loaded=[];
 const map=await collectPortraitData(s.family,s.year,async src=>{loaded.push(src);return 'data:image/png;base64,'+(await fs.readFile(new URL('../docs/icon-192.png',import.meta.url))).toString('base64')});
 assert.equal(map.size,3);assert.equal(loaded.length,new Set(loaded).size);
 const svg=familyTreeSVG(s,map);assert.equal((svg.match(/<image /g)||[]).length,3);assert.match(svg,/Portraits illustratifs/);assert.match(svg,/data:image\/png;base64,/);assert.match(svg,/<path d=/);
 assert.ok(!svg.includes('href="portraits/'));
 const fallback=await collectPortraitData(s.family,s.year,async()=>{throw Error('offline missing')});assert.equal(fallback.size,0);assert.ok(!familyTreeSVG(s,fallback).includes('<image '));
 const malicious=familyTreeSVG(s,new Map([['p0','javascript:alert(1)']]));assert.ok(!malicious.includes('javascript:'));
});

test('family alternation distinguishes initial same-sex relatives without reassigning existing portraits',()=>{
 let s=E.create('Louise','f','paris','aise');const mother=s.family.find(p=>p.id==='p1'),founder=E.activePerson(s);
 assert.notEqual(seriesFor(mother,s.family),seriesFor(founder,s.family));
 const prior=Object.fromEntries(s.family.map(p=>[p.id,seriesFor(p,s.family)]));
 while(s.year<1915){const i=({1907:0,1908:0,1911:0})[s.year]??E.currentEvent(s).choices.findIndex(c=>E.available(s,c));s=E.choose(s,s.year,i)}
 for(const p of s.family.filter(p=>p.id in prior))assert.equal(seriesFor(p,s.family),prior[p.id]);
 assert.notEqual(seriesFor(s.family.find(p=>p.id==='p2'),s.family),seriesFor(E.partnerOf(s),s.family));
});
