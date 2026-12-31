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
