// v4.0 Seasons & seasonal evaluation.
// A year is 4 seasons × 30 days. Each season tilts the economy so the same
// colony plays differently through the year (summer = rot, autumn = harvest…),
// and each season ends with a report card (rank S–E) like a Kairosoft yearly award.

export const SEASON_DAYS = 30;
export const SEASONS = Object.freeze([
  { id:'spring', icon:'🌸', name:'春', tip:'花見客で地上がにぎわう。バイト代+10%、人間の信頼が上がりやすい。',
    mods:{ payMul:1.1, trust:4 } },
  { id:'summer', icon:'🌻', name:'夏', tip:'暑さで腐敗が進みやすい（腐敗+0.6/日）。洗浄台と冷蔵が頼り。',
    mods:{ decayRelief:-0.6 } },
  { id:'autumn', icon:'🍁', name:'秋', tip:'実りの季節。畑・きのこの収穫+50%、注文の報酬+20%。',
    mods:{ farmMul:1.5, orderMul:1.2 } },
  { id:'winter', icon:'❄️', name:'冬', tip:'寒さで電気代・施設維持費+30%。ただし人間が外に出ないので警戒度の上昇が減る。',
    mods:{ upkeepMul:1.3, alertMul:0.7 } },
]);

/** day is 1-based. */
export function seasonOf(day){
  const d=Math.max(1,Math.floor(day))-1;
  const idx=Math.floor(d/SEASON_DAYS)%4;
  return { ...SEASONS[idx], index:idx, year:Math.floor(d/(SEASON_DAYS*4))+1, dayInSeason:d%SEASON_DAYS+1, daysLeft:SEASON_DAYS-d%SEASON_DAYS };
}
/** True when `completedDay` was the last day of a season. */
export const seasonEnded = completedDay => completedDay>0 && completedDay%SEASON_DAYS===0;

/** Merge a season's tilt into research mods (multiplicative where it is a multiplier). */
export function applySeasonMods(mods, day){
  const s=seasonOf(day).mods;
  return { ...mods,
    payMul:(mods.payMul??1)*(s.payMul??1),
    decayRelief:(mods.decayRelief??0)+(s.decayRelief??0),
    farmMul:(mods.farmMul??1)*(s.farmMul??1),
    orderMul:(mods.orderMul??1)*(s.orderMul??1),
    upkeepMul:(mods.upkeepMul??1)*(s.upkeepMul??1),
    alertMul:(mods.alertMul??1)*(s.alertMul??1),
    seasonTrust:(s.trust??0),
  };
}

// ---- Seasonal report card ----
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** Each category is scored 0–20; total 0–100. Targets grow with the year so the bar keeps rising. */
export function evaluateSeason(m, year=1){
  const g=1+.6*(year-1);
  const parts=[
    { id:'people', icon:'🧟', name:'住民', score:clamp(Math.round(m.residents/(8*g)*20),0,20), detail:`${m.residents}人` },
    { id:'mood',   icon:'😊', name:'満足度', score:clamp(Math.round((m.happiness-30)/60*20),0,20), detail:`平均${Math.round(m.happiness)}` },
    { id:'money',  icon:'💰', name:'稼ぎ', score:clamp(Math.round(m.profit/(2500*g)*20),0,20), detail:`季節の収支 ${m.profit>=0?'+':''}${Math.round(m.profit)}G` },
    { id:'tech',   icon:'🧪', name:'研究', score:clamp(Math.round(m.researchGained/(4*g)*12+m.researchTotal/47*8),0,20), detail:`この季節+${m.researchGained}件（計${m.researchTotal}）` },
    { id:'town',   icon:'🏙️', name:'街と事業', score:clamp(Math.round(m.districts*2+m.projectStages*2+m.ordersGained*1.5),0,20), detail:`区画${m.districts}・計画${m.projectStages}段・納品+${m.ordersGained}` },
  ];
  const total=parts.reduce((a,p)=>a+p.score,0);
  const rank= total>=90?'S':total>=75?'A':total>=60?'B':total>=45?'C':total>=30?'D':'E';
  const prize={S:2500,A:1500,B:900,C:500,D:250,E:100}[rank]*Math.min(3,g);
  const title={S:'伝説のゾンビ街',A:'評判のコロニー',B:'暮らしやすい地下街',C:'ふつうのアジト',D:'がんばり中の隠れ家',E:'ひっそり地下室'}[rank];
  return { parts,total,rank,prize:Math.round(prize/10)*10,title };
}
