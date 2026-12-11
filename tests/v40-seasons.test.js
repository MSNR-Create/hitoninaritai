import test from 'node:test';import assert from 'node:assert/strict';
import {seasonOf,seasonEnded,applySeasonMods,evaluateSeason} from '../src/seasons.js';
import {ACHIEVEMENTS,newlyUnlocked} from '../src/achievements.js';
test('seasons cycle every 30 days and years every 120',()=>{
 assert.equal(seasonOf(1).id,'spring');assert.equal(seasonOf(30).id,'spring');assert.equal(seasonOf(31).id,'summer');
 assert.equal(seasonOf(91).id,'winter');assert.equal(seasonOf(121).id,'spring');assert.equal(seasonOf(121).year,2);
 assert.equal(seasonOf(45).dayInSeason,15);assert.ok(seasonEnded(30)&&!seasonEnded(31)&&!seasonEnded(0));
});
test('season mods stack on research mods',()=>{
 assert.equal(applySeasonMods({payMul:1.2},5).payMul,1.2*1.1);
 assert.ok(applySeasonMods({decayRelief:.6},40).decayRelief<.01);
 assert.equal(applySeasonMods({},70).farmMul,1.5);assert.equal(applySeasonMods({},100).upkeepMul,1.3);
});
test('season evaluation ranks and rewards (S needs the legend conditions)',()=>{
 const poor=evaluateSeason({residents:5,happiness:40,profit:100,researchGained:0,researchTotal:1,districts:0,projectStages:0,ordersGained:0});
 const strong={residents:20,happiness:95,profit:20000,researchGained:8,researchTotal:40,districts:6,projectStages:3,ordersGained:6};
 const y1=evaluateSeason(strong,1),y2=evaluateSeason(strong,2);
 assert.ok('DE'.includes(poor.rank));assert.equal(y1.rank,'A');assert.ok(y1.sMissing.includes('2年目から'));
 assert.equal(y2.rank,'S');assert.ok(y2.prize>poor.prize);
 assert.ok(evaluateSeason(strong,3).total<y2.total,'bar rises in later years');
});
test('achievements unlock once with unique ids',()=>{
 assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,ACHIEVEMENTS.length);
 const s={wagesTotal:10,kinds:[],residents:5,money:100,crafted:0,ordersDone:0,research:0,districts:0,districtMax:9,properties:0,raidsWon:0,projectStages:0,projectsDone:0,bestRank:null,day:2,happiness:50,humanity:false};
 assert.deepEqual(newlyUnlocked([],s).map(a=>a.id),['first_wage']);assert.equal(newlyUnlocked(['first_wage'],s).length,0);
});
