// v4.1 宣伝キャンペーン: a repeatable money sink with a visible short-term payoff.
// One campaign runs at a time; price scales with colony size and year so it stays meaningful late.
export const CAMPAIGNS=Object.freeze([
  { id:'flyer', icon:'📄', name:'ビラ配り',     days:3, base:150,  perRes:15,  desc:'3日間、地上バイト代+10%',               mods:{payMul:1.10} },
  { id:'cm',    icon:'📺', name:'地域CM',       days:7, base:600,  perRes:40,  desc:'7日間、バイト代+20%・人間の信頼+6',     mods:{payMul:1.20,trust:6} },
  { id:'fair',  icon:'🎪', name:'地下物産展',   days:7, base:1200, perRes:60,  desc:'7日間、注文の報酬+35%・出荷価格+20%',   mods:{orderMul:1.35,shipMul:1.2} },
  { id:'gala',  icon:'🎆', name:'ゾンビ感謝祭', days:10,base:4000, perRes:150, desc:'10日間、全収入+25%・信頼+10・警戒度上昇−40%', mods:{payMul:1.25,orderMul:1.25,shipMul:1.25,trust:10,alertMul:.6} },
]);
export const campaignCost=(c,residents,year=1)=>Math.round((c.base+c.perRes*residents)*(1+.5*(year-1))/10)*10;
export const activeCampaign=(colony,day)=>{const a=colony.campaign;return a&&a.until>=day?{...CAMPAIGNS.find(c=>c.id===a.id),until:a.until}:null;};
export function startCampaign(colony,money,id,day,residents,year){const c=CAMPAIGNS.find(x=>x.id===id);if(!c)return {ok:false,reason:'不明な宣伝'};
  if(activeCampaign(colony,day))return {ok:false,reason:'ほかの宣伝が実施中です'};const cost=campaignCost(c,residents,year);if(money<cost)return {ok:false,reason:`${cost}G必要です`};
  return {ok:true,cost,money:money-cost,colony:{...colony,campaign:{id,until:day+c.days-1},campaignsRun:(colony.campaignsRun??0)+1}};}
export function applyCampaignMods(mods,colony,day){const c=activeCampaign(colony,day);if(!c)return mods;const m=c.mods;
  return {...mods,payMul:(mods.payMul??1)*(m.payMul??1),orderMul:(mods.orderMul??1)*(m.orderMul??1),shipMul:(mods.shipMul??1)*(m.shipMul??1),alertMul:(mods.alertMul??1)*(m.alertMul??1),seasonTrust:(mods.seasonTrust??0)+(m.trust??0)};}
