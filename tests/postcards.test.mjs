import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {postcards,postcardFor,postcardAlbum,postcardNotice} from '../docs/postcards.mjs';
test('each of the 56 playable years has a period card for both settings',()=>{
 for(let year=1884;year<=1939;year++)for(const region of ['paris','village']){
  const card=postcardFor(year,region);assert.ok(card);assert.equal(card.region,region);
  assert.match(card.src,/^cartes\/[a-z0-9-]+\.webp$/);
 }
 assert.equal(postcardFor(1883,'paris'),null);assert.equal(postcardFor(1940,'paris'),null);assert.equal(postcardFor(1910,'unknown'),null);
 for(const [year,expected]of [[1884,1884],[1895,1884],[1896,1900],[1913,1900],[1914,1916],[1918,1916],[1919,1925],[1929,1925],[1930,1935],[1939,1935]])assert.equal(postcardFor(year,'paris').year,expected);
});
test('album only shows periods actually traversed, no duplicates or save mutation',()=>{
 const journal=Array.from({length:56},(_,i)=>({year:1884+i}));
 const before=JSON.stringify(journal);
 assert.deepEqual(postcardAlbum(journal.slice(0,5),'village').map(x=>x.id),['village-1884']);
 assert.equal(postcardAlbum(journal,'paris').length,5);
 assert.equal(postcardAlbum([],'paris').length,0);
 assert.equal(JSON.stringify(journal),before);
});
test('12 unique local WebP cards are labelled and kept within a small offline budget',async()=>{
 const root=new URL('../docs/',import.meta.url),sw=await fs.readFile(new URL('sw.js',root),'utf8');let bytes=0;
 assert.equal(postcards.length,12);assert.equal(new Set(postcards.map(x=>x.id)).size,12);
 assert.match(postcardNotice,/fiction/);
 for(const c of postcards){assert.ok(c.title&&c.alt);const file=await fs.readFile(new URL(c.src,root));assert.equal(file.subarray(0,4).toString(),'RIFF');assert.equal(file.subarray(8,12).toString(),'WEBP');assert.ok(file.length<150000,c.src);bytes+=file.length;assert.ok(sw.includes("'./"+c.src+"'"),c.src);}
 assert.ok(bytes<1500000);
});
