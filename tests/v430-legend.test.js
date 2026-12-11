import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSeason, legendTargets } from '../src/seasons.js';

const strong={residents:20,happiness:91,profit:16500,researchGained:7,researchTotal:42,districts:4,projectStages:3,ordersGained:6};

test('v4.3 S needs the legend conditions, not just 90 points', ()=>{
  assert.equal(evaluateSeason(strong,2).rank,'S');
  // 99 points but short on residents and mood: stays A and says what is missing
  const r=evaluateSeason({...strong,residents:19,happiness:88},2);
  assert.ok(r.total>=90);
  assert.equal(r.rank,'A');
  assert.deepEqual(r.sMissing,['住民20人以上','満足度が満点（平均90以上）']);
});

test('v4.3 no S in the first year', ()=>{
  const r=evaluateSeason({...strong,residents:30,profit:30000},1);
  assert.equal(r.rank,'A');
  assert.ok(r.sMissing.includes('2年目から'));
});

test('v4.3 legend targets rise with the year', ()=>{
  assert.deepEqual([2,3,4].map(y=>legendTargets(y).residents),[20,27,34]);
  assert.deepEqual([2,3,4].map(y=>legendTargets(y).profit),[16000,22000,28000]);
  assert.ok(evaluateSeason({...strong,residents:26},3).rank!=='S');
});

test('v4.3 ranks A to E keep their point bands', ()=>{
  const weak={residents:6,happiness:60,profit:5000,researchGained:2,researchTotal:10,districts:1,projectStages:0,ordersGained:2};
  const r=evaluateSeason(weak,1);
  const expected=r.total>=75?'A':r.total>=60?'B':r.total>=45?'C':r.total>=30?'D':'E';
  assert.equal(r.rank,expected);
  assert.deepEqual(r.sMissing,[]);
});
