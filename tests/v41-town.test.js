import test from 'node:test';import assert from 'node:assert/strict';
import * as CITY from '../src/city.js';import * as TOWN from '../src/town.js';
import {train,trainCost} from '../src/colonists.js';import {startCampaign,applyCampaignMods,campaignCost,CAMPAIGNS} from '../src/campaigns.js';
const all={districts:CITY.DISTRICTS.map(d=>d.id),lots:{},prosperity:60};
test('new lots do not overlap anything else',()=>{const seen=new Set();for(const l of CITY.LOTS)for(let x=l.x;x<l.x+l.w;x++)for(let y=l.y;y<l.y+l.h;y++){const k=x+','+y;assert.ok(!seen.has(k),'overlap '+l.id);seen.add(k);assert.ok(x<36&&y<36);}});
test('shops earn, level up and combo',()=>{let city={...all};let money=99999;
 for(const [lot,kind] of [['lot-a','cafe'],['lot-b','books']]){let r=CITY.leaseLot(city,money,lot);city=r.city;money=r.money;r=CITY.buildOnLot(city,money,lot,kind);assert.ok(r.ok,r.reason);city=r.city;money=r.money;}
 assert.deepEqual(TOWN.activeCombos(city).map(c=>c.id),['bookcafe']);
 const i1=TOWN.shopIncome(city,'cafe',1,{humans:60,trust:60,alert:0});const r=CITY.levelUpLot(city,money,'lot-a');assert.ok(r.ok);assert.equal(r.city.lots['lot-a'].level,2);
 assert.ok(TOWN.shopIncome(r.city,'cafe',2,{humans:60,trust:60,alert:0})>i1*1.4);
 const day=CITY.advanceCity({humans:60,trust:60,city:r.city},10,5);assert.ok(day.lotIncome['lot-a']>0&&day.lotIncome['lot-b']>0);
});
test('town rank rises with development',()=>{assert.equal(TOWN.townRank({districts:['old_town'],lots:{},prosperity:48}).stars,1);
 const lots=Object.fromEntries(Object.keys(TOWN.SHOPS).map((k,i)=>[`x${i}`,{leased:true,facility:k,level:5}]));assert.equal(TOWN.townRank({...all,lots,prosperity:90}).stars,5);});
test('training adds a skill point at rising cost',()=>{const r={stats:{str:2,dex:2,int:2,soc:2,res:2},sp:0};const a=train(r,1000);assert.ok(a.ok);assert.equal(a.resident.sp,1);assert.ok(trainCost(a.resident)>trainCost(r));assert.equal(train(r,10).ok,false);});
test('campaigns run one at a time and boost pay',()=>{const r=startCampaign({},5000,'cm',10,10,1);assert.ok(r.ok);assert.equal(startCampaign(r.colony,5000,'flyer',11,10,1).ok,false);
 assert.ok(applyCampaignMods({payMul:1},r.colony,12).payMul>1.19);assert.equal(applyCampaignMods({payMul:1},r.colony,20).payMul,1);assert.ok(campaignCost(CAMPAIGNS[3],20,2)>campaignCost(CAMPAIGNS[3],20,1));});
