import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { triageSnapshots } from '../src/persistence.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
// A save that the current check accepts, taken from a real serialized session is not needed: reuse the 14-resident fixture idea
// by building a minimal valid session the same way validateSession expects.
function validSave(day=3){
 return JSON.stringify({schemaVersion:1,savedAt:1,game:{day,tick:0,money:100,alert:0,residents:[{id:1,name:'a',fatigue:0,impulse:0}]},colony:{inventory:{food:1}},social:{history:[],neighbors:[],links:{}},world:{closed:[],paths:[],accents:[],buildings:[],zones:[]},resale:{inventory:[]},rented:[],owned:[]});
}
const bad=JSON.stringify({schemaVersion:1,game:{day:0}});
test('valid current save is used and nothing is set aside',()=>{
 const r=triageSnapshots(validSave(5),validSave(4));assert.equal(r.from,'current');assert.equal(r.data.game.day,5);assert.deepEqual(r.problems,[]);assert.deepEqual(r.keep,[]);
});
test('unreadable current save is kept aside and the previous one is used',()=>{
 const r=triageSnapshots(bad,validSave(4));assert.equal(r.from,'previous');assert.equal(r.problems.length,1);assert.deepEqual(r.keep,[bad]);
});
test('when nothing loads, every unreadable save is kept aside instead of being dropped',()=>{
 const other=JSON.stringify({schemaVersion:99});const r=triageSnapshots(bad,other);assert.equal(r.data,null);assert.deepEqual(r.keep,[bad,other]);assert.equal(r.problems.length,2);
});
test('a save already kept aside is not stored twice',()=>{
 const r=triageSnapshots(bad,null,[bad]);assert.equal(r.data,null);assert.deepEqual(r.keep,[]);assert.equal(r.problems.length,1);
});
test('no stored save is a plain new game',()=>{const r=triageSnapshots(undefined,undefined);assert.equal(r.data,null);assert.deepEqual(r.problems,[]);});
test('main.js waits for the load before saving and saves when the app is hidden',()=>{
 const m=read('src/main.js');assert.match(m,/if\(savePending\|\|resetting\|\|!saveReady\)return;/);assert.match(m,/visibilitychange/);assert.match(m,/pagehide/);assert.match(m,/saveReady=true/);
 assert.match(read('index.html'),/id="exportRejectedButton"/);
});
test('最初から clears only the playable slots',()=>{const p=read('src/persistence.js');assert.match(p,/store\.delete\('current'\);store\.delete\('previous'\)/);assert.doesNotMatch(p,/store\.clear\(\)/);});
