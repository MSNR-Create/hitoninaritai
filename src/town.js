// v4.1 Town builder layer (Kairosoft-style): disguised-zombie shops on surface lots,
// shop levels (money sink), discoverable combos, and a ★1–★5 town rank.
// Pure functions; city.js owns lot state ({leased, facility, level}).

export const SHOPS = Object.freeze({
  takoyaki: { name:'たこ焼き屋台',     icon:'🐙', cost:120,  upkeep:1, base:12,  district:'old_town',    tags:['food'],    desc:'安くて人気。夜の通行人がつまむ。' },
  laundry:  { name:'コインランドリー', icon:'🧺', cost:200,  upkeep:2, base:14, district:'old_town',    tags:['daily'],   desc:'洗濯物を待つ間にうわさ話が広まる。' },
  cafe:     { name:'純喫茶ぞんび',     icon:'☕', cost:300,  upkeep:2, base:20, district:'commerce',    tags:['food','relax'], desc:'薄暗い店内が落ち着くと評判。' },
  books:    { name:'古本屋',           icon:'📚', cost:260,  upkeep:1, base:14, district:'commerce',    tags:['culture'], desc:'ホコリっぽさも味のうち。' },
  boutique: { name:'古着ブティック',   icon:'👗', cost:700,  upkeep:3, base:36, district:'commerce',    tags:['shop'],    desc:'ボロボロ加工は最先端の流行。' },
  bath:     { name:'銭湯',             icon:'🛁', cost:500,  upkeep:3, base:25, district:'residential', tags:['relax'],   desc:'ゾンビ店主がいつも湯をぬるめに沸かす。' },
  flower:   { name:'花屋',             icon:'💐', cost:220,  upkeep:1, base:13, district:'residential', tags:['culture'], desc:'墓参り用の花がよく売れる。' },
  ramen:    { name:'深夜ラーメン',     icon:'🍜', cost:450,  upkeep:3, base:27, district:'logistics',   tags:['food'],    desc:'夜勤明けの人間が行列を作る。' },
  arcade:   { name:'ゲームセンター',   icon:'🕹️', cost:650,  upkeep:4, base:35, district:'station',     tags:['play'],    desc:'ゾンビゲームの筐体が一番人気。' },
  karaoke:  { name:'カラオケ',         icon:'🎤', cost:900,  upkeep:4, base:47, district:'station',     tags:['play'],    desc:'うめき声が「味がある」と好評。' },
  hotel:    { name:'カプセルホテル',   icon:'🏨', cost:1500, upkeep:6, base:72, district:'business',    tags:['stay'],    desc:'出張の人間が泊まる。眠りが深い。' },
});

export const COMBOS = Object.freeze([
  { id:'bookcafe',  icon:'📖', name:'ブックカフェ',     shops:['cafe','books'],      bonus:.25 },
  { id:'yuagari',   icon:'♨️', name:'湯上がり洗濯',     shops:['bath','laundry'],    bonus:.25 },
  { id:'nijikai',   icon:'🌙', name:'夜の二次会',       shops:['ramen','karaoke'],   bonus:.30 },
  { id:'dagashi',   icon:'🎮', name:'駄菓子とゲーム',   shops:['takoyaki','arcade'], bonus:.25 },
  { id:'terrace',   icon:'🌷', name:'花咲くテラス',     shops:['flower','cafe'],     bonus:.20 },
  { id:'tabibito',  icon:'🧳', name:'旅人の宿',         shops:['hotel','bath'],      bonus:.30 },
  { id:'oshare',    icon:'👒', name:'おしゃれ通り',     shops:['boutique','flower'], bonus:.20 },
  { id:'chisan',    icon:'🥬', name:'地産地消',         shops:['garden','ramen'],    bonus:.20 },
  { id:'kyukei',    icon:'🥤', name:'休憩コーナー',     shops:['vending','arcade'],  bonus:.15 },
]);

export const MAX_LEVEL = 5;
export const levelCost = (kind, level) => { const s=SHOPS[kind]; return s ? Math.round(s.cost*level*1.3/10)*10 : 0; };

/** Shops/facilities currently standing in the town (kinds). */
export const builtKinds = city => Object.values(city.lots??{}).map(l=>l.facility).filter(Boolean);
/** Combos whose members all stand in town. */
export const activeCombos = city => { const have=new Set(builtKinds(city)); return COMBOS.filter(c=>c.shops.every(s=>have.has(s))); };
export const comboBonusFor = (city, kind) => activeCombos(city).filter(c=>c.shops.includes(kind)).reduce((a,c)=>a+c.bonus,0);

export const RANKS = Object.freeze([
  { stars:1, name:'さびれた町',   need:0 },
  { stars:2, name:'下町',         need:60 },
  { stars:3, name:'にぎわい通り', need:130 },
  { stars:4, name:'人気の街',     need:230 },
  { stars:5, name:'ゾンビ大都会', need:360 },
]);
export function townScore(city){
  const lots=Object.values(city.lots??{});
  const shopLv=lots.reduce((a,l)=>a+(SHOPS[l.facility]?(l.level??1):0),0);
  return Math.round((city.districts?.length??1)*12 + shopLv*4 + activeCombos(city).length*8 + (city.prosperity??0)*.5);
}
export function townRank(city){ const sc=townScore(city); let r=RANKS[0]; for(const x of RANKS) if(sc>=x.need) r=x; const next=RANKS.find(x=>x.need>sc)??null; return { ...r, score:sc, next }; }
/** Shop income multiplier from the town's rank: +8% per star above 1. */
export const rankMul = city => 1 + .08*(townRank(city).stars-1);

/** One shop's daily sales. demand ≈ 0.8 for the starting town, ≈ 2 for a metropolis. */
export function shopIncome(city, kind, level, { humans=34, trust=55, alert=20, noise=0 }={}){
  const s=SHOPS[kind]; if(!s) return 0;
  // √population keeps a 300-person metropolis at ~2× a 34-person town instead of ~9×
  const demand=(.45+Math.sqrt(Math.max(0,humans))/12) * (.6+trust/150) * Math.max(.3,1-alert/200);
  return Math.round(s.base*(1+.5*((level??1)-1))*demand*(1+comboBonusFor(city,kind))*rankMul(city)+noise);
}
