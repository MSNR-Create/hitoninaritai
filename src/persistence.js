import { FACILITY_KINDS } from './catalog.js?v=4310';
import { MAP_SIZE } from './geometry.js?v=4310';
import { validateLedger } from './finance.js?v=4310';
// Versioned single-snapshot persistence with previous-good rollback.
// v4.3.3: sanity limits must sit above anything real play can reach. The old 10-resident cap rejected every
// save (and every import) once the colony grew past 10, so progress silently stopped being saved.
export const SAVE_VERSION=1;
// v4.3.8: build stamp, checked by main.js to catch a partial upload (old src/ files behind a new index.html)
export const BUILD='4310';
const MAX_BYTES=2_000_000;
export function serializeSession(session){
 const raw={schemaVersion:SAVE_VERSION,savedAt:Date.now(),...session,world:{...session.world,closed:[...session.world.closed],paths:[...session.world.paths],accents:[...session.world.accents],unpowered:[...(session.world.unpowered??[])],showRange:undefined,floats:undefined}};
 return JSON.stringify(raw);
}
function isRecord(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
export function validateSession(input){
 if(typeof input==='string'){if(new TextEncoder().encode(input).length>MAX_BYTES)throw Error('保存データが大きすぎます');input=JSON.parse(input)}
 if(!isRecord(input)||input.schemaVersion!==SAVE_VERSION)throw Error('対応していないセーブ形式です');
 const {game,colony,social,world,resale,rented,owned=[]}=input;
 // v4.3.7: repair small drifts (rounding, an out-of-range gauge) instead of refusing the whole save, and say which field is wrong
 if(!isRecord(game))throw Error('ゲーム状態が不正です（データがありません）');
 const num=v=>typeof v==='string'&&v.trim()!==''?Number(v):v;
 game.day=Math.round(num(game.day));game.tick=Math.round(num(game.tick));game.money=num(game.money);game.alert=num(game.alert);
 if(Number.isFinite(game.alert))game.alert=Math.max(0,Math.min(100,game.alert));
 if(Number.isFinite(game.tick)&&game.tick<0)game.tick=0;
 if(Array.isArray(game.residents))for(const r of game.residents)if(isRecord(r)){for(const k of ['fatigue','impulse']){const v=num(r[k]);r[k]=Number.isFinite(v)?Math.max(0,Math.min(100,v)):0;}}
 if(!Number.isInteger(game.day)||game.day<1||game.day>1e7)throw Error(`ゲーム状態が不正です（日数：${game.day}）`);
 if(!Number.isInteger(game.tick))throw Error(`ゲーム状態が不正です（時刻：${game.tick}）`);
 if(!Array.isArray(game.residents)||game.residents.length>999)throw Error(`ゲーム状態が不正です（住民：${Array.isArray(game.residents)?game.residents.length+'人':'なし'}）`);
 if(!Number.isFinite(game.money)||game.money<-1e9)throw Error(`ゲーム状態が不正です（所持金：${game.money}）`);
 if(!Number.isFinite(game.alert))throw Error(`ゲーム状態が不正です（警戒度：${game.alert}）`);
 if(!isRecord(colony)||!isRecord(colony.inventory)||!Object.values(colony.inventory).every(v=>Number.isSafeInteger(v)&&v>=0)||!isRecord(social)||!Array.isArray(social.history)||social.history.length>100||!Array.isArray(social.neighbors)||!isRecord(social.links))throw Error('住民・倉庫情報が不正です');
 if(!isRecord(world)||!Array.isArray(world.closed)||!Array.isArray(world.paths)||!Array.isArray(world.accents)||!Array.isArray(world.buildings)||world.buildings.length>MAP_SIZE*MAP_SIZE||!Array.isArray(world.zones))throw Error('マップ情報が不正です');
 const tileValid=a=>a.length<=MAP_SIZE*MAP_SIZE&&a.every(s=>typeof s==='string'&&/^\d{1,2},\d{1,2}$/.test(s)&&s.split(',').every(t=>+t<MAP_SIZE));
 if(!tileValid(world.closed)||!tileValid(world.paths)||!tileValid(world.accents))throw Error('マップ座標が不正です');
 if(!world.buildings.every(b=>isRecord(b)&&typeof b.id==='string'&&FACILITY_KINDS.includes(b.kind)&&[b.x,b.y,b.w,b.h].every(Number.isInteger)&&b.x>=0&&b.y>=0&&b.w>0&&b.h>0&&b.x+b.w<=MAP_SIZE&&b.y+b.h<=MAP_SIZE))throw Error('建物データが不正です');
 if(!game.residents.every(r=>isRecord(r)&&Number.isInteger(r.id)&&typeof r.name==='string'&&r.name.length<=60&&Number.isFinite(r.fatigue)&&r.fatigue>=0&&r.fatigue<=100&&Number.isFinite(r.impulse)&&r.impulse>=0&&r.impulse<=100))throw Error('住民データが不正です');
 if(!isRecord(resale)||!Array.isArray(resale.inventory)||resale.inventory.length>1000||!Array.isArray(rented)||rented.length>10||!rented.every(id=>typeof id==='string')||!Array.isArray(owned)||owned.length>6||!owned.every(id=>['apartment','market','warehouse','clinic','cafe','flats'].includes(id)) )throw Error('事業データが不正です');
 if(input.surfaceEconomy!==undefined){const e=input.surfaceEconomy;if(!isRecord(e)||!Number.isInteger(e.humans)||e.humans<0||e.humans>10000||!Number.isInteger(e.trust)||e.trust<0||e.trust>100||!Array.isArray(e.leasedOut)||e.leasedOut.length>6||!e.leasedOut.every(id=>typeof id==='string')||!Array.isArray(e.history)||e.history.length>30)throw Error('地上経営データが不正です');}
 if(input.marketDesk!==undefined){const m=input.marketDesk;if(m.refundDebt!==undefined&&(!Number.isSafeInteger(m.refundDebt)||m.refundDebt<0))throw Error('返品負債が不正です');if(m.returns!==undefined&&(!Array.isArray(m.returns)||m.returns.length>30))throw Error('返品履歴が不正です');if(!isRecord(m)||!Array.isArray(m.inventory)||m.inventory.length>120||!Array.isArray(m.listings)||m.listings.length>120||!Array.isArray(m.history)||m.history.length>35||!Number.isFinite(m.rating)||m.rating<0||m.rating>5||!Number.isInteger(m.nextId)||m.nextId<1||!Number.isInteger(m.reviews)||m.reviews<0)throw Error('フリマの保存データが不正です');}
 if(input.ledger!==undefined)validateLedger(input.ledger);
 return input;
}
// v4.1.2: every Set-valued world field must round-trip. Older saves stored unpowered/showRange as {} (JSON of a Set),
// which crashed the renderer on load until the next day recomputed them.
const toSet=v=>v instanceof Set?v:Array.isArray(v)?new Set(v):new Set();
export function hydrateWorld(data){return {...data,closed:new Set(data.closed),paths:new Set(data.paths),accents:new Set(data.accents),unpowered:toSet(data.unpowered),...(data.showRange!==undefined?{showRange:toSet(data.showRange)}:{})};}
function database(){return new Promise((resolve,reject)=>{if(!('indexedDB' in globalThis)){reject(Error('IndexedDB非対応'));return;}const req=indexedDB.open('zombie-colony-save',1);req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function transaction(mode,fn){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots');let result;try{result=fn(store)}catch(err){reject(err);return;}tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
// v4.3.10: the slot being replaced only becomes the backup if it can itself be read. Before, an unreadable 'current'
// (already kept aside at load) was rotated into 'previous' on the next save and overwrote the good backup.
export const readable=raw=>{if(!raw)return false;try{validateSession(typeof raw==='string'?raw:JSON.stringify(raw));return true;}catch{return false;}};
export async function saveSnapshot(json){validateSession(json);await transaction('readwrite',store=>{const get=store.get('current');get.onsuccess=()=>{if(get.result&&readable(get.result))store.put(get.result,'previous');store.put(json,'current');};});}
// v4.3.9: a stored save that fails the check is never dropped silently. Before, the game started fresh and the next two
// saves pushed the old progress out of both slots. Now the failing save is copied to a 'rejected:' slot that saving and
// 最初から never touch, the player is told why, and the raw file can be exported and read back by a later version.
export const QUARANTINE_PREFIX='rejected:';
const QUARANTINE_MAX=3;
/** Pure decision: which stored save to use, and which raw saves must be kept aside. */
export function triageSnapshots(current,previous,alreadyKept=[]){
 const out={data:null,from:null,problems:[],keep:[],keepSlots:[]};
 const tryOne=(raw,slot)=>{if(!raw)return false;try{out.data=validateSession(raw);out.from=slot;return true;}catch(e){out.problems.push({slot,reason:e.message});if(!alreadyKept.includes(raw)&&!out.keep.includes(raw)){out.keep.push(raw);out.keepSlots.push(slot);}return false;}};
 if(!tryOne(current,'current'))tryOne(previous,'previous');
 return out;
}
export async function loadSnapshotReport(){
 const db=await database();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots');
  const range=IDBKeyRange.bound(QUARANTINE_PREFIX,QUARANTINE_PREFIX+'\uffff');
  const current=store.get('current'),previous=store.get('previous'),keptKeys=store.getAllKeys(range),kept=store.getAll(range);
  let report;
  kept.onsuccess=()=>{
   report=triageSnapshots(current.result,previous.result,kept.result);
   const now=Date.now(),keys=[...keptKeys.result];
   // v4.3.10: key = time + slot rank, so within one load the newer slot ('current') sorts after 'previous' and is listed first
   report.keep.forEach((raw,i)=>{const slot=report.keepSlots[i]??'current';const key=`${QUARANTINE_PREFIX}${now}-${slot==='current'?'b':'a'}-${slot}`;store.put(raw,key);keys.push(key);});
   keys.sort();for(const k of keys.slice(0,Math.max(0,keys.length-QUARANTINE_MAX)))store.delete(k);
   report.quarantined=Math.min(keys.length,QUARANTINE_MAX);delete report.keep;delete report.keepSlots;
  };
  tx.oncomplete=()=>resolve(report);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });}finally{db.close();}
}
export async function loadSnapshot(){return (await loadSnapshotReport()).data;}
/** v4.3.10: what a kept-aside save is: when it was set aside, which slot it came from, and its day if still readable as JSON.
 *  Older keys (v4.3.9) were `${time}-${i}` with i=0 for 'current', 1 for 'previous'. */
export function describeKept(key,raw){const m=key.slice(QUARANTINE_PREFIX.length).match(/^(\d+)-(?:([ab])-(current|previous)|(\d+))$/);
 const time=m?+m[1]:0,slot=m?.[3]??(m?.[4]==='1'?'previous':'current');
 let day=null;try{const o=typeof raw==='string'?JSON.parse(raw):raw;if(Number.isFinite(+o?.game?.day))day=+o.game.day;}catch{}
 return {key,raw,slot,day,time,order:`${String(time).padStart(15,'0')}-${slot==='current'?'b':'a'}`};}
/** Saves set aside by loadSnapshotReport, newest first (latest slot before its backup): [{key, raw, slot, day, time}] */
export async function listQuarantined(){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readonly'),store=tx.objectStore('snapshots'),range=IDBKeyRange.bound(QUARANTINE_PREFIX,QUARANTINE_PREFIX+'\uffff');const k=store.getAllKeys(range),v=store.getAll(range);tx.oncomplete=()=>resolve(k.result.map((key,i)=>describeKept(key,v.result[i])).sort((a,b)=>b.order.localeCompare(a.order)));tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
// v4.3.9: 最初から removes only the playable slots; saves kept aside by loadSnapshotReport stay until a later version reads them.
export async function clearSnapshots(){await transaction('readwrite',store=>{store.delete('current');store.delete('previous');});}
