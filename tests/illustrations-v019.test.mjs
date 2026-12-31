import test from 'node:test';
import assert from 'node:assert/strict';
import {news} from '../docs/content.mjs';
import {historicalIllustration,historicalAssets} from '../docs/illustrations-histoire.mjs';
test('les 62 actualités possèdent une illustration thématique explicitement fictive',()=>{
 for(let year=1884;year<=1945;year++){
  const image=historicalIllustration(year);assert.ok(image,year);assert.equal(image.title,news[year].title);assert.equal(image.year,year);assert.match(image.src,/^cartes\/.+\.webp$/);assert.match(image.caption,/fictive/);assert.ok(image.alt);
 }
 assert.equal(historicalIllustration(1883),null);assert.equal(historicalIllustration(1946),null);assert.equal(historicalIllustration('1936'),null);
 assert.ok(historicalAssets.length>=30);assert.equal(new Set(historicalAssets).size,historicalAssets.length);
});
import {streetPhoto,streetPhotoAssets} from '../docs/illustrations-rue.mjs';
test('la rue présente deux chronologies continues, sans révéler un visuel ultérieur',()=>{
 for(const region of ['paris','village']){
  const seen=new Set();for(let y=1884;y<=1945;y++){const p=streetPhoto(y,region);assert.ok(p,y);assert.equal(p.region,region);assert.ok(p.since<=y);assert.ok(p.alt&&p.period);seen.add(p.src);}
  assert.ok(seen.size>=9);
 }
 assert.equal(streetPhotoAssets.length,19);assert.equal(new Set(streetPhotoAssets).size,19);
 assert.equal(streetPhoto(1946,'paris'),null);assert.equal(streetPhoto(1920,'ailleurs'),null);
 for(let y=1884;y<=1945;y++)assert.notEqual(streetPhoto(y,'paris').src,streetPhoto(y,'village').src);
});
import fs from 'node:fs/promises';
test('tous les fichiers d’illustration sont des WebP valides',async()=>{
 for(const path of new Set([...historicalAssets,...streetPhotoAssets])){
  const b=await fs.readFile(new URL('../docs/'+path,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF',path);assert.equal(b.toString('ascii',8,12),'WEBP',path);
 }
});
