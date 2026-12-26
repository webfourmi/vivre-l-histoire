import test from 'node:test';
import assert from 'node:assert/strict';
import {events,news,interwarEvent} from '../docs/content.mjs';
test('56 consecutive authored years and 21 new interwar scenes',()=>{assert.equal(events.length,56);for(let y=1884;y<=1939;y++){const e=events[y-1884];assert.equal(e.year,y);assert.ok(e.paris&&e.village&&e.choices.length>=3)}});
test('new historical notices have sources and no blank content',()=>{for(const y of [1919,1924,1925,1928,1930,1931,1936,1938,1939]){assert.ok(news[y].text.length>40);assert.match(news[y].url,/^https:/);for(const r of news[y].extra||[])assert.match(r.url,/^https:/);}});
test('child and youth scenes differ from adult scenes, career and marriage gates',()=>{for(let y=1919;y<=1939;y++){const child=interwarEvent({year:y,age:10}),teen=interwarEvent({year:y,age:16}),adult=interwarEvent({year:y,age:30});assert.ok(child.choices.every(c=>!c.familyAction&&!c.estate&&!c.career));assert.ok(teen.choices.some(c=>c.career==='apprentissage'));assert.ok(teen.choices.every(c=>!c.familyAction&&!c.estate));assert.ok(adult.choices.length>=3);}});
