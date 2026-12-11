// v4.2 Endings: a short illustrated sequence (shared prologue + 3 ending-specific scenes),
// a play record with an epithet, and a credit roll. Pure data + canvas drawing; main.js owns the DOM.

export const ENDINGS = Object.freeze({
  human:   { name:'人間復帰エンド', subtitle:'おかえり、朝日',           icon:'🌅', pick:'人間に戻り、地上で朝日を浴びて暮らす。', color:'#ffcf7a' },
  colony:  { name:'地下楽園エンド', subtitle:'ぼくらの灯り',             icon:'🏮', pick:'ゾンビのまま、地下の街を楽園として守り続ける。', color:'#8fe0b0' },
  coexist: { name:'共存エンド',     subtitle:'ふたつの街、ひとつの空',   icon:'🤝', pick:'人間になりたい者は人間に。ゾンビのままの者も、隠れずに。', color:'#b0c8ff' },
});

/** Build the scene list. d = {days, residents, names[], shops, year, colonyName}. */
export function buildScenes(kind, d){
  const n = d.names?.length ? d.names : ['ゾン太'];
  const a = n[0], b = n[1] ?? n[0], c = n[2] ?? n[0];
  const prologue = [
    { bg:'grave',  figs:[['z',0]], text:'あの日、ぼくらは目を覚ました。\n冷たい土の下で。' },
    { bg:'cave',   figs:[['z',-1],['z',1]], text:'腐りかけの体で、地下に小さな部屋を掘った。\n最初は、たった5人だった。' },
    { bg:'town',   figs:[['z',-2],['z',-1],['z',0],['z',1],['z',2]], text:`それから${d.days}日。\n人間に隠れて働き、笑って、${d.residents}人の街になった。${d.shops?`\n地上には、ぼくらのお店が${d.shops}軒。`:''}` },
    { bg:'lab',    figs:[['z',0]], text:`そして——\n${a}たちの研究が、ついに実を結んだ。\n「人間化計画」完成。` },
  ];
  const endings = {
    human: [
      { bg:'mirror', figs:[['h',0]], text:`${a}は、鏡の前でそっと頬に触れた。\n……温かい。` },
      { bg:'dawn',   figs:[['h',-2],['h',-1],['h',0],['h',1],['h',2]], text:'朝日の下へ、みんなで階段を上った。\nもう、帽子で顔を隠さなくていい。' },
      { bg:'dawnTown', figs:[['h',-1],['h',1]], text:`${b}はパン屋で働き始めた。${c}は学校に通うらしい。\n地下の街は、ときどき帰る「ふるさと」になった。` },
    ],
    colony: [
      { bg:'lab',    figs:[['z',-1],['z',1]], text:`完成した薬を前に、${a}は首を横に振った。\n「ぼくらは、このままで幸せだよ」` },
      { bg:'lanterns', figs:[['z',-2],['z',-1],['z',0],['z',1],['z',2]], text:'地下の灯りは、\nどんな星空よりもきれいだった。' },
      { bg:'paradise', figs:[['z',-1],['z',0],['z',1]], text:`${b}は今日も畑の世話をして、${c}は新しい部屋を掘っている。\nゾンビの楽園は、今日もにぎやかだ。` },
    ],
    coexist: [
      { bg:'stairs', figs:[['h',-1],['z',1]], text:'人間になりたい者は人間に。\nゾンビでいたい者は、ゾンビのまま。\nもう、どちらも隠れない。' },
      { bg:'festival', figs:[['h',-2],['z',-1],['h',0],['z',1],['h',2]], text:`祭りの夜、人間とゾンビが同じ屋台に並んだ。\n${b}のたこ焼きは、どちらにも大人気。` },
      { bg:'bothSky', figs:[['z',-1],['h',1]], text:'地上と地下をつなぐ階段は、\nもう秘密の通路じゃない。' },
    ],
  };
  return [...prologue, ...endings[kind]];
}

/** Epithet for the record screen, from how the colony was played. */
export function epithet(s){
  const pts={ trader:(s.ordersDone??0)*3+(s.shops??0)*4, builder:(s.townStars??1)*8+(s.combos??0)*4, scholar:(s.research??0)*1.5, host:(s.residents??0)*2, rich:Math.min(60,(s.earned??0)/2000) };
  const top=Object.entries(pts).sort((a,b)=>b[1]-a[1])[0][0];
  const fast=(s.days??999)<=200?'駆け抜けた':(s.days??0)>=400?'じっくり育てた':'';
  const name={trader:'地下の大商人',builder:'街づくりの名人',scholar:'ゾンビ大博士',host:'みんなの町内会長',rich:'地下の大富豪'}[top];
  return (fast?fast+' ':'')+name;
}

// ---------------- canvas scenes ----------------
const SKIN={z:['#8fbf86','#6a9a62'],h:['#f2c9a0','#d8a880']};
const SHIRT=['#c84a4a','#3a6ab0','#d8a030','#7a4aa0','#3a9a6a'];
function fig(ctx,x,y,kind,i,t,scale){const s=scale,bob=Math.round(Math.sin(t*3+i)*1.5);const [sk,sk2]=SKIN[kind];
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-5*s,y,10*s,2*s);
  ctx.fillStyle='#2a2a34';ctx.fillRect(x-3*s,y-6*s+bob,2*s,6*s);ctx.fillRect(x+1*s,y-6*s+bob,2*s,6*s);
  ctx.fillStyle=SHIRT[(i+5)%5];ctx.fillRect(x-4*s,y-13*s+bob,8*s,8*s);
  ctx.fillStyle=sk;ctx.fillRect(x-6*s,y-12*s+bob,2*s,6*s);ctx.fillRect(x+4*s,y-12*s+bob,2*s,6*s);
  ctx.fillStyle=sk;ctx.fillRect(x-4*s,y-21*s+bob,8*s,8*s);ctx.fillStyle=sk2;ctx.fillRect(x-4*s,y-14*s+bob,8*s,1*s);
  ctx.fillStyle='#3a2a1a';ctx.fillRect(x-4*s,y-22*s+bob,8*s,2*s);
  ctx.fillStyle='#1a1a1a';ctx.fillRect(x-2*s,y-18*s+bob,1*s,1*s);ctx.fillRect(x+1*s,y-18*s+bob,1*s,1*s);
  if(kind==='z'){ctx.fillStyle='#5a8a52';ctx.fillRect(x+2*s,y-16*s+bob,1*s,1*s);ctx.fillStyle='#1a1a1a';ctx.fillRect(x-1*s,y-15*s+bob,2*s,1*s);}
  else{ctx.fillStyle='#e88a8a';ctx.fillRect(x-3*s,y-16*s+bob,1*s,1*s);ctx.fillRect(x+2*s,y-16*s+bob,1*s,1*s);ctx.fillStyle='#8a3a3a';ctx.fillRect(x-1*s,y-15*s+bob,2*s,1*s);}}
const grad=(ctx,w,h,stops)=>{const g=ctx.createLinearGradient(0,0,0,h);stops.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);};
function skyline(ctx,w,base,col,seed=1){ctx.fillStyle=col;let x=0,i=seed;while(x<w){const bw=24+((i*37)%30),bh=30+((i*53)%70);ctx.fillRect(x,base-bh,bw,bh);x+=bw+4;i++;}}
function windows(ctx,w,base,t,seed=1){let x=0,i=seed;while(x<w){const bw=24+((i*37)%30),bh=30+((i*53)%70);for(let yy=base-bh+6;yy<base-6;yy+=10)for(let xx=x+4;xx<x+bw-4;xx+=8)if(((xx*7+yy*3+i)%5)<2){ctx.fillStyle=`rgba(255,220,140,${.5+.4*Math.sin(t+xx)})`;ctx.fillRect(xx,yy,3,4);}x+=bw+4;i++;}}
function stars(ctx,w,h,t,n=40){for(let i=0;i<n;i++){const x=(i*97)%w,y=(i*61)%(h*.55);ctx.fillStyle=`rgba(255,255,255,${.4+.4*Math.sin(t*2+i)})`;ctx.fillRect(x,y,2,2);}}
function lantern(ctx,x,y,t,i,col='#ff9a5a'){const sw=Math.sin(t*1.5+i)*2;ctx.strokeStyle='#3a2a1a';ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x+sw,y);ctx.stroke();ctx.fillStyle=col;ctx.fillRect(x+sw-5,y,10,12);ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(x+sw,y+6,16,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}

const BACKGROUNDS={
  grave(ctx,w,h,t){grad(ctx,w,h,[[0,'#0c1022'],[1,'#22283a']]);stars(ctx,w,h,t);ctx.fillStyle='#e8e4c8';ctx.beginPath();ctx.arc(w*.8,h*.18,22,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#1a1e14';ctx.fillRect(0,h*.72,w,h);for(let i=0;i<6;i++){const x=w*(.08+i*.17);ctx.fillStyle='#5a5e66';ctx.fillRect(x,h*.6,18,h*.12);ctx.fillRect(x+6,h*.56,6,22);ctx.fillRect(x+1,h*.6,16,4);}
    for(let i=0;i<4;i++){ctx.fillStyle=`rgba(180,200,220,${.06+.04*Math.sin(t+i)})`;ctx.fillRect(0,h*(.66+i*.03)+Math.sin(t*.5+i)*4,w,8);}},
  cave(ctx,w,h,t){grad(ctx,w,h,[[0,'#2a1e14'],[1,'#4a3424']]);ctx.fillStyle='#6a4e34';ctx.fillRect(w*.2,h*.35,w*.6,h*.4);ctx.fillStyle='#8a6a48';ctx.fillRect(w*.2,h*.72,w*.6,6);
    ctx.fillStyle=`rgba(255,200,120,${.35+.1*Math.sin(t*4)})`;ctx.beginPath();ctx.arc(w*.5,h*.42,40,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd27a';ctx.fillRect(w*.5-3,h*.42-6,6,10);
    ctx.fillStyle='#5a4030';for(let i=0;i<8;i++)ctx.fillRect((i*71)%w,h*.15+((i*31)%40),10,4);},
  town(ctx,w,h,t){grad(ctx,w,h,[[0,'#1a2a3a'],[.6,'#2a4050'],[1,'#3a3024']]);skyline(ctx,w,h*.74,'#22343e',3);windows(ctx,w,h*.74,t,3);ctx.fillStyle='#4a3a2a';ctx.fillRect(0,h*.74,w,h);
    for(let i=0;i<5;i++)lantern(ctx,w*(.1+i*.2),h*.2,t,i,'#ffb060');},
  lab(ctx,w,h,t){grad(ctx,w,h,[[0,'#0e2228'],[1,'#163038']]);ctx.fillStyle='#2a4a50';ctx.fillRect(w*.3,h*.5,w*.4,h*.24);
    const p=.5+.5*Math.sin(t*3);ctx.fillStyle=`rgba(120,255,200,${.25+.25*p})`;ctx.beginPath();ctx.arc(w*.5,h*.42,50+p*10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#bfffe0';ctx.fillRect(w*.5-8,h*.36,16,26);ctx.fillStyle='#4adca0';ctx.fillRect(w*.5-6,h*.44,12,16);
    for(let i=0;i<10;i++){const k=(t*.4+i/10)%1;ctx.fillStyle=`rgba(160,255,220,${1-k})`;ctx.fillRect(w*.5+Math.sin(i*2)*40,h*.5-k*h*.4,3,3);}},
  mirror(ctx,w,h,t){grad(ctx,w,h,[[0,'#3a3040'],[1,'#2a2430']]);ctx.fillStyle='#8a6a40';ctx.fillRect(w*.5-50,h*.12,100,h*.6);ctx.fillStyle='#bcd8e8';ctx.fillRect(w*.5-42,h*.12+8,84,h*.6-16);
    ctx.globalAlpha=.35;ctx.fillStyle='#ffffff';ctx.fillRect(w*.5-30,h*.16,8,h*.5);ctx.globalAlpha=1;const s=Math.max(2,Math.round(w/180));fig(ctx,w*.5,h*.62,'h',1,t,s);ctx.fillStyle='#ffe9b0';ctx.globalAlpha=.15+.1*Math.sin(t*2);ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;},
  dawn(ctx,w,h,t){grad(ctx,w,h,[[0,'#ffb27a'],[.45,'#ffd8a0'],[1,'#f0e8c8']]);const r=60+Math.sin(t)*2;ctx.fillStyle='#fff2c0';ctx.beginPath();ctx.arc(w*.5,h*.62,r,Math.PI,0);ctx.fill();
    for(let i=0;i<12;i++){ctx.strokeStyle='rgba(255,240,180,.35)';ctx.beginPath();ctx.moveTo(w*.5,h*.62);ctx.lineTo(w*.5+Math.cos(Math.PI+i*Math.PI/11)*w,h*.62+Math.sin(Math.PI+i*Math.PI/11)*w);ctx.stroke();}
    skyline(ctx,w,h*.74,'rgba(90,70,80,.55)',5);ctx.fillStyle='#8a7a6a';ctx.fillRect(0,h*.74,w,h);},
  dawnTown(ctx,w,h,t){grad(ctx,w,h,[[0,'#9ad0f0'],[1,'#e8f4f8']]);ctx.fillStyle='#fff8d0';ctx.beginPath();ctx.arc(w*.85,h*.15,26,0,Math.PI*2);ctx.fill();skyline(ctx,w,h*.74,'#c8b8a8',8);
    for(let i=0;i<3;i++){const x=((t*20+i*120)%(w+60))-30;ctx.fillStyle='#ffffff';ctx.fillRect(x,h*.12+i*16,40,8);ctx.fillRect(x+8,h*.12+i*16-6,24,6);}ctx.fillStyle='#a8a090';ctx.fillRect(0,h*.74,w,h);},
  lanterns(ctx,w,h,t){grad(ctx,w,h,[[0,'#1a1020'],[1,'#2a1a20']]);for(let r=0;r<3;r++)for(let i=0;i<7;i++)lantern(ctx,w*(.07+i*.145)+(r%2)*20,h*(.12+r*.14),t,i+r*7,['#ff9a5a','#ffd060','#ff7a9a'][(i+r)%3]);ctx.fillStyle='#3a2a24';ctx.fillRect(0,h*.74,w,h);},
  paradise(ctx,w,h,t){grad(ctx,w,h,[[0,'#24382a'],[1,'#3a4a30']]);for(let i=0;i<14;i++){const x=(i*53)%w,y=h*.74;ctx.fillStyle='#4a8a3a';ctx.fillRect(x,y-10,6,10);ctx.fillStyle=['#e85a5a','#f0d040','#ffffff'][i%3];ctx.fillRect(x-1,y-14+Math.sin(t*2+i),8,5);}
    for(let i=0;i<20;i++){const k=(t*.3+i/20)%1;ctx.fillStyle=`rgba(200,255,140,${.8*(1-k)})`;ctx.fillRect((i*79)%w+Math.sin(t+i)*10,h*.7-k*h*.6,3,3);}ctx.fillStyle='#4a3a2a';ctx.fillRect(0,h*.74,w,h);},
  stairs(ctx,w,h,t){grad(ctx,w,h,[[0,'#8ac0e8'],[.5,'#c8e0f0'],[.5,'#3a2a20'],[1,'#2a1e18']]);for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#8a7a6a':'#a89888';ctx.fillRect(w*.35+i*6,h*.5+i*(h*.03),w*.3-i*12,h*.03);}
    ctx.fillStyle='#fff8d0';ctx.beginPath();ctx.arc(w*.2,h*.14,20,0,Math.PI*2);ctx.fill();ctx.fillStyle=`rgba(255,220,140,${.4+.2*Math.sin(t*3)})`;ctx.fillRect(w*.15,h*.6,20,16);ctx.fillRect(w*.75,h*.62,20,16);},
  festival(ctx,w,h,t){grad(ctx,w,h,[[0,'#141838'],[1,'#2a2040']]);stars(ctx,w,h,t,30);
    if(Math.sin(t*1.3)>.2){const fx=w*(.3+.4*((Math.floor(t*1.3/6.28))%2)),fy=h*.18,k=(t*1.3/6.28)%1;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;ctx.fillStyle=['#ff7a9a','#ffd060','#7ad0ff'][i%3];ctx.fillRect(fx+Math.cos(a)*k*60,fy+Math.sin(a)*k*60,3,3);}}
    for(let i=0;i<9;i++)lantern(ctx,w*(.05+i*.11),h*.36,t,i,['#ff5a5a','#ffd060'][i%2]);for(let i=0;i<3;i++){const x=w*(.08+i*.32);ctx.fillStyle='#8a3a2a';ctx.fillRect(x,h*.5,w*.22,h*.24);ctx.fillStyle=i%2?'#e8e0d0':'#d84a3a';for(let j=0;j<6;j++)ctx.fillRect(x+j*(w*.22/6),h*.47,w*.22/12,10);}
    ctx.fillStyle='#2a2030';ctx.fillRect(0,h*.74,w,h);},
  bothSky(ctx,w,h,t){const k=.5+.5*Math.sin(t*.3);grad(ctx,w,h,[[0,`rgb(${40+120*k},${60+120*k},${110+110*k})`],[1,'#f0d8b0']]);stars(ctx,w,h,t,Math.round(30*(1-k)));
    skyline(ctx,w,h*.6,'#5a4a5a',11);windows(ctx,w,h*.6,t,11);ctx.fillStyle='#4a3a30';ctx.fillRect(0,h*.6,w,h*.14);ctx.fillStyle='#3a2a20';ctx.fillRect(0,h*.74,w,h);
    for(let i=0;i<6;i++){ctx.fillStyle=`rgba(255,200,120,${.5+.3*Math.sin(t*2+i)})`;ctx.fillRect(w*(.1+i*.15),h*.84,8,6);}ctx.fillStyle='#8a7a6a';ctx.fillRect(w*.47,h*.6,w*.06,h*.14);},
};
/** Draw one scene frame. */
export function drawEndingScene(ctx,w,h,scene,t){ctx.save();ctx.clearRect(0,0,w,h);(BACKGROUNDS[scene.bg]??BACKGROUNDS.town)(ctx,w,h,t);
  if(scene.bg!=='mirror'){const s=Math.max(3,Math.round(w/150));(scene.figs??[]).forEach(([k,o],i)=>fig(ctx,w*.5+o*w*.15,h*.76+((i%2)*4),k,i,t,s));}
  ctx.restore();}
