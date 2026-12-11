import test from 'node:test';import assert from 'node:assert/strict';
import {canBuild,applyConstruction,connectedFacilities} from '../src/construction.js';
const k=(x,y)=>`${x},${y}`;
// tiny world: exit at (0,0), corridor runs east along y=1 from x=0..6, a store at (7,0) fed by the corridor end
function world(){const paths=new Set();for(let x=0;x<=6;x++)paths.add(k(x,1));
 const w={width:12,height:12,closed:new Set(),paths,accents:new Set(),zones:[],buildings:[{id:'exit',kind:'exit',x:0,y:0,w:1,h:1},{id:'store',name:'倉庫',kind:'storage',x:7,y:1,w:1,h:1}]};
 w.connectivity=connectedFacilities(w);return w;}
test('a facility may be built over a dead-end corridor and absorbs those tiles',()=>{
 const w=world();w.paths.add(k(3,2));w.paths.add(k(3,3));w.connectivity=connectedFacilities(w);
 const r=canBuild(w,'storage',3,3,9999);assert.ok(r.ok,r.reason);
 const a=applyConstruction(w,{type:'build',kind:'storage',x:3,y:3},9999);assert.ok(a.ok);assert.ok(!a.world.paths.has(k(3,3)));assert.ok(a.world.paths.has(k(3,2)));
 const nb=a.world.buildings.at(-1);assert.ok(a.world.connectivity[nb.id]);
});
test('covering a corridor that would cut another facility off is refused with its name',()=>{
 const r=canBuild(world(),'storage',4,1,9999);assert.equal(r.ok,false);assert.match(r.reason,/倉庫/);
});
test('still cannot build a corridor on a corridor',()=>{assert.equal(canBuild(world(),'path',2,1,9999).ok,false);});
