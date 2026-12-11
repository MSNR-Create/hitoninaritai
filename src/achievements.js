// v4.0 Achievements: a long-tail collection that rewards every play style
// (earner, builder, researcher, trader) and gives a reason to keep going after the guide ends.
// Each check reads a plain stats object built in main.js, so this file stays pure and testable.
export const ACHIEVEMENTS = Object.freeze([
  { id:'first_wage',  icon:'💴', name:'はじめてのお給料', desc:'地上のバイトで初めてお金をもらう', reward:50,  check:s=>s.wagesTotal>0 },
  { id:'clean',       icon:'🧽', name:'ピカピカ生活',     desc:'洗浄台を建てる',                   reward:100, check:s=>s.kinds.includes('wash') },
  { id:'ten',         icon:'👥', name:'にぎやかな地下',   desc:'住民が10人になる',                 reward:200, check:s=>s.residents>=10 },
  { id:'twenty',      icon:'🏘️', name:'ゾンビの町内会',   desc:'住民が20人になる',                 reward:600, check:s=>s.residents>=20 },
  { id:'rich1',       icon:'💰', name:'へそくり',         desc:'所持金が3,000Gになる',             reward:150, check:s=>s.money>=3000 },
  { id:'rich2',       icon:'🏦', name:'地下銀行',         desc:'所持金が20,000Gになる',            reward:800, check:s=>s.money>=20000 },
  { id:'maker',       icon:'⚙️', name:'ものづくり',       desc:'製品を合計50個作る',               reward:200, check:s=>s.crafted>=50 },
  { id:'factory',     icon:'🏭', name:'地下工場',         desc:'製品を合計500個作る',              reward:1000,check:s=>s.crafted>=500 },
  { id:'toolkit',     icon:'🧰', name:'職人の誇り',       desc:'工具セットを作る',                 reward:300, check:s=>s.madeToolkit },
  { id:'order5',      icon:'📦', name:'お得意さま',       desc:'注文を5件納品する',                reward:250, check:s=>s.ordersDone>=5 },
  { id:'order30',     icon:'🚚', name:'地下の大問屋',     desc:'注文を30件納品する',               reward:1200,check:s=>s.ordersDone>=30 },
  { id:'research10',  icon:'🧪', name:'研究熱心',         desc:'研究を10件完了する',               reward:300, check:s=>s.research>=10 },
  { id:'research30',  icon:'🔬', name:'ゾンビ博士',       desc:'研究を30件完了する',               reward:1000,check:s=>s.research>=30 },
  { id:'district1',   icon:'🗺️', name:'縄張り拡大',       desc:'区画を1つ開発する',                reward:150, check:s=>s.districts>=1 },
  { id:'districtAll', icon:'🌆', name:'大都市の地下',     desc:'すべての区画を開発する',           reward:1500,check:s=>s.districts>=s.districtMax },
  { id:'landlord',    icon:'🏢', name:'地上の大家さん',   desc:'地上の物件を3つ持つ（賃貸含む）',  reward:300, check:s=>s.properties>=3 },
  { id:'teacher',     icon:'📚', name:'学びの地下室',     desc:'研修を10回行う',                   reward:300, check:s=>(s.trained??0)>=10 },
  { id:'adman',       icon:'📣', name:'宣伝上手',         desc:'宣伝キャンペーンを5回行う',        reward:400, check:s=>(s.campaigns??0)>=5 },
  { id:'combo3',      icon:'✨', name:'コンボ職人',       desc:'お店のコンボを3つ発見する',        reward:500, check:s=>(s.combos??0)>=3 },
  { id:'town5',       icon:'🌃', name:'ゾンビ大都会',     desc:'街ランク★5になる',                 reward:2000,check:s=>(s.townStars??1)>=5 },
  { id:'defend',      icon:'🛡️', name:'返り討ち',         desc:'ゾンビバスターを撃退する',         reward:300, check:s=>s.raidsWon>=1 },
  { id:'project1',    icon:'🌟', name:'夢の第一歩',       desc:'大型プロジェクトを1段階進める',    reward:300, check:s=>s.projectStages>=1 },
  { id:'projectDone', icon:'🏗️', name:'街の名所',         desc:'大型プロジェクトを1つ完成させる',  reward:800, check:s=>s.projectsDone>=1 },
  { id:'rankA',       icon:'🏆', name:'評判のコロニー',   desc:'季節の評価でAランク以上を取る',    reward:500, check:s=>['S','A'].includes(s.bestRank) },
  { id:'rankS',       icon:'👑', name:'伝説のゾンビ街',   desc:'季節の評価でSランクを取る',        reward:2000,check:s=>s.bestRank==='S' },
  { id:'year',        icon:'🎂', name:'一周年',           desc:'1年（120日）暮らし抜く',           reward:500, check:s=>s.day>120 },
  { id:'happy',       icon:'😊', name:'みんな笑顔',       desc:'住民10人以上で満足度85以上（31日目以降）',   reward:400, check:s=>s.happiness>=85 && s.residents>=10 && s.day>30 },
  { id:'human',       icon:'🌅', name:'ヒトニナリタイ',   desc:'人間化計画を完成させる',           reward:0,   check:s=>s.humanity },
  { id:'ending1',     icon:'🎬', name:'ひとつの未来',     desc:'エンディングを見る',               reward:0,   check:s=>(s.endings??0)>=1 },
  { id:'ending3',     icon:'🌈', name:'三つの未来',       desc:'3つのエンディングをすべて見る',     reward:0,   check:s=>(s.endings??0)>=3 },
]);

/** Returns the achievements newly satisfied by `stats` that are not yet in `unlocked`. */
export function newlyUnlocked(unlocked, stats){
  const have=new Set(unlocked);const out=[];
  for(const a of ACHIEVEMENTS){ if(have.has(a.id))continue; try{ if(a.check(stats))out.push(a); }catch{} }
  return out;
}
