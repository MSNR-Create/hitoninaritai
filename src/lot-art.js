// v3.0 hand-placed pixel art for surface lot facilities (2×2 tiles, centered on the lot).
// Iso helpers: u runs down-right, v runs down-left; 32 units = one tile edge; z is height in px.
export const P=(cx,cy,u,v,z=0)=>[Math.round(cx+(u-v)),Math.round(cy+(u+v)/2-z)];
export function poly(ctx,pts,fill,stroke){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function pad(ctx,cx,cy,fill,edge,inset=4){poly(ctx,[P(cx,cy,-32+inset,-32+inset),P(cx,cy,32-inset,-32+inset),P(cx,cy,32-inset,32-inset),P(cx,cy,-32+inset,32-inset)],fill,edge);}
/** Box with visible top, +u (right) face and +v (left) face. Optional face painters receive (s,t)->point mappers. */
export function box(ctx,cx,cy,u0,u1,v0,v1,h,c,{right,left,top}={}){
 poly(ctx,[P(cx,cy,u1,v0),P(cx,cy,u1,v1),P(cx,cy,u1,v1,h),P(cx,cy,u1,v0,h)],c[2],c[3]);
 poly(ctx,[P(cx,cy,u0,v1),P(cx,cy,u1,v1),P(cx,cy,u1,v1,h),P(cx,cy,u0,v1,h)],c[1],c[3]);
 poly(ctx,[P(cx,cy,u0,v0,h),P(cx,cy,u1,v0,h),P(cx,cy,u1,v1,h),P(cx,cy,u0,v1,h)],c[0],c[3]);
 const R=(s,t)=>P(cx,cy,u1,v0+(v1-v0)*s,h*t),L=(s,t)=>P(cx,cy,u0+(u1-u0)*s,v1,h*t),T=(s,t)=>P(cx,cy,u0+(u1-u0)*s,v0+(v1-v0)*t,h);
 right?.(R);left?.(L);top?.(T);}
export const quad=(ctx,M,s0,s1,t0,t1,fill,stroke)=>poly(ctx,[M(s0,t0),M(s1,t0),M(s1,t1),M(s0,t1)],fill,stroke);
export function shadow(ctx,cx,cy,u0,u1,v0,v1){poly(ctx,[P(cx,cy,u0+3,v0+3),P(cx,cy,u1+6,v0+3),P(cx,cy,u1+6,v1+6),P(cx,cy,u0+3,v1+6)],'rgba(0,0,0,.22)');}
function pole(ctx,x,y,h,col='#6a6f78'){ctx.fillStyle='#2e3238';ctx.fillRect(x-1,y-h,3,h);ctx.fillStyle=col;ctx.fillRect(x,y-h,1,h);}
function waves(ctx,x,y,t){for(let i=0;i<2;i++){const p=(t*.8+i/2)%1;ctx.strokeStyle=`rgba(120,200,255,${1-p})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,4+p*13,-2.5,-.6);ctx.stroke();}}

export function drawLotFacility(ctx,kind,cx,cy,t=0){
 if(kind==='garden'){
  pad(ctx,cx,cy,'#6b4a2e','#4a3220',3);
  for(let r=0;r<3;r++){const v0=-24+r*17;box(ctx,cx,cy,-24,24,v0,v0+11,3,['#7a5434','#5a3c24','#4a301c','#3a2616'],{top:T=>{for(let k=0;k<6;k++){const [x,y]=T(.1+k*.16,.5);const ph=Math.sin(t*2+k+r)*0.6;
    ctx.fillStyle='#2f6b2a';ctx.fillRect(x-3,y-5+ph,6,4);ctx.fillStyle='#4fa040';ctx.fillRect(x-2,y-7+ph,4,3);ctx.fillStyle='#7ccf5a';ctx.fillRect(x-1,y-8+ph,2,2);
    if((k+r)%3===0){ctx.fillStyle='#d8402c';ctx.fillRect(x+1,y-4,2,2);}if((k+r)%4===1){ctx.fillStyle='#f0c040';ctx.fillRect(x-3,y-4,2,2);}}}});}
  for(const [u,v] of [[-30,-30],[30,-30],[30,30],[-30,30],[0,-30],[30,0],[0,30],[-30,0]]){const [x,y]=P(cx,cy,u,v);ctx.fillStyle='#8a6a40';ctx.fillRect(x-1,y-8,3,8);ctx.fillStyle='#c9a46a';ctx.fillRect(x-1,y-8,3,2);}
  ctx.strokeStyle='#c9a46a';ctx.lineWidth=1;ctx.beginPath();const fence=[[-30,-30],[30,-30],[30,30],[-30,30],[-30,-30]].map(([u,v])=>P(cx,cy,u,v,5));fence.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  {const [x,y]=P(cx,cy,24,26);ctx.fillStyle='#3a7ac0';ctx.fillRect(x-4,y-6,8,6);ctx.fillStyle='#6aaae8';ctx.fillRect(x-4,y-6,8,2);ctx.fillRect(x+4,y-8,4,2);}
  return;}
 if(kind==='vending'){
  pad(ctx,cx,cy,'#b8b4aa','#8a867c',6);
  for(const [u0,col,lit] of [[-20,['#e8484a','#b02a2c','#8a1e20','#4a1012'],'#ffe9a0'],[4,['#3a7ad0','#2456a0','#1a3e78','#0e2240'],'#c8f0ff']]){
   shadow(ctx,cx,cy,u0,u0+14,-10,4);
   box(ctx,cx,cy,u0,u0+14,-10,4,30,col,{left:L=>{quad(ctx,L,.1,.9,.45,.92,'#1c2430');for(let i=0;i<3;i++)for(let j=0;j<2;j++){const pal=['#f05a5a','#5ad06a','#f0c040','#5ab0f0','#e8e8e8','#f08ad0'];quad(ctx,L,.16+i*.25,.33+i*.25,.52+j*.2,.66+j*.2,pal[(i+j*3)%6]);}
     quad(ctx,L,.12,.88,.08,.2,'#11161c');const g=.5+Math.sin(t*3+u0)*.5;quad(ctx,L,.15,.85,.36,.42,lit);ctx.globalAlpha=.25*g;quad(ctx,L,.05,.95,.3,.98,'#ffffff');ctx.globalAlpha=1;},
    right:R=>{quad(ctx,R,.3,.7,.55,.75,'#d8d8d8');}});}
  {const [x,y]=P(cx,cy,24,18);ctx.fillStyle='#5a6a5a';ctx.fillRect(x-4,y-10,8,10);ctx.fillStyle='#7a8a7a';ctx.fillRect(x-4,y-10,8,2);ctx.fillStyle='#2a3a2a';ctx.fillRect(x-2,y-9,4,1);}
  return;}
 if(kind==='lockers'){
  pad(ctx,cx,cy,'#a8aeb6','#7a8088',5);shadow(ctx,cx,cy,-22,14,-6,8);
  box(ctx,cx,cy,-22,14,-6,8,26,['#c8ced8','#9aa4b2','#7a8494','#4a5260'],{left:L=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++){const s0=.04+i*.19,t0=.06+j*.31;if(i===2&&j===1){quad(ctx,L,s0,s0+.17,t0,t0+.28,'#1a2a3a');quad(ctx,L,s0+.03,s0+.14,t0+.12,t0+.24,(Math.floor(t*2)%2)?'#5ae0a0':'#3ab080');continue;}
     quad(ctx,L,s0,s0+.17,t0,t0+.28,j===2?'#b8c2d0':'#aab4c2','#6a7484');const [x,y]=L(s0+.13,t0+.14);ctx.fillStyle='#4a5260';ctx.fillRect(x,y,2,1);}},
   top:T=>{quad(ctx,T,0,1,0,1,'#d8dee8');}});
  {const [x,y]=P(cx,cy,-2,22);ctx.fillStyle='#c99a62';ctx.fillRect(x-6,y-7,12,7);ctx.fillStyle='#a87a48';ctx.fillRect(x-6,y-7,12,2);ctx.fillStyle='#e8d0a0';ctx.fillRect(x-1,y-7,2,7);}
  return;}
 if(kind==='leech'){
  pad(ctx,cx,cy,'#5a8a44','#3e6a30',8);
  {const [x,y]=P(cx,cy,-6,-4);pole(ctx,x,y,34);ctx.fillStyle='#d8dce0';ctx.beginPath();ctx.ellipse(x+4,y-32,6,8,-.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9aa0a8';ctx.fillRect(x+3,y-33,3,3);
   ctx.strokeStyle='#2a2a2a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-20);ctx.quadraticCurveTo(x+14,y-6,x+20,y+6);ctx.stroke();waves(ctx,x+6,y-36,t);}
  {const [x,y]=P(cx,cy,14,12);ctx.fillStyle='#2a5aa0';ctx.fillRect(x-8,y-6,16,6);ctx.fillStyle='#3a7ad0';ctx.fillRect(x-8,y-8,16,3);ctx.fillStyle='#e8e0c0';ctx.fillRect(x-3,y-5,6,3);}
  return;}
 if(kind==='router'){
  pad(ctx,cx,cy,'#9a9a94','#76766e',7);shadow(ctx,cx,cy,-10,8,-8,8);
  box(ctx,cx,cy,-10,8,-8,8,14,['#e8e4dc','#c4beb2','#a49e92','#5a5650'],{left:L=>{for(let i=0;i<4;i++){quad(ctx,L,.12+i*.2,.24+i*.2,.35,.5,(Math.floor(t*4+i)%3)?'#4ae070':'#1a5a2a');}}});
  {const [x,y]=P(cx,cy,-1,-1,14);pole(ctx,x-5,y,12);pole(ctx,x+5,y,12);waves(ctx,x,y-14,t);}
  return;}
 if(kind==='fiber'){
  pad(ctx,cx,cy,'#8a8a84','#666660',3);shadow(ctx,cx,cy,-24,20,-22,18);
  box(ctx,cx,cy,-24,20,-22,18,26,['#d8c8a8','#b89a70','#94784e','#4a3a24'],{left:L=>{quad(ctx,L,.12,.34,0,.72,'#5a3a24');quad(ctx,L,.3,.32,.3,.4,'#e8c860');quad(ctx,L,.5,.86,.35,.75,'#2a4a6a','#e8e0d0');quad(ctx,L,.52,.84,.37,.55,'#7ac0f0');},
   right:R=>{quad(ctx,R,.3,.7,.4,.75,'#2a4a6a','#e8e0d0');quad(ctx,R,.32,.68,.42,.58,'#9ad8ff');}});
  // gable roof
  {const a=P(cx,cy,-27,-25,26),b=P(cx,cy,23,-25,26),c=P(cx,cy,23,21,26),d=P(cx,cy,-27,21,26),r1=P(cx,cy,-27,-2,40),r2=P(cx,cy,23,-2,40);
   poly(ctx,[d,c,r2,r1],'#b04a3a','#5a2018');poly(ctx,[a,b,r2,r1],'#d0604a','#5a2018');poly(ctx,[b,c,r2],'#8a3428','#5a2018');}
  {const [x,y]=P(cx,cy,10,-12,38);pole(ctx,x,y+4,10);ctx.fillStyle='#e8ecf0';ctx.beginPath();ctx.ellipse(x+3,y-8,6,7,-.6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9aa0a8';ctx.fillRect(x+2,y-9,2,2);waves(ctx,x+4,y-14,t);}
  {const [x,y]=P(cx,cy,28,10);ctx.strokeStyle='#f0a030';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-10,y-2);ctx.lineTo(x+4,y+6);ctx.stroke();}
  return;}
}
// v4.1 shops: one shared shopfront renderer, tinted per shop. Each level adds a floor.
const SHOP_LOOK={
 takoyaki:{wall:['#e8a050','#c87830','#a05e22','#4a2a10'],roof:'#7a2a1a',awn:['#e84a3a','#fff2e0'],prop:'steam'},
 laundry: {wall:['#d8e6f0','#a8c0d4','#86a0b8','#3a4a5a'],roof:'#4a6a8a',awn:['#4ab0e0','#ffffff'],prop:'bubbles'},
 cafe:    {wall:['#a07850','#7a5634','#5e4026','#2a1a0e'],roof:'#3a2a1a',awn:['#2f6b4a','#f0e8d0'],prop:'steam'},
 books:   {wall:['#8a6a4a','#6a4e34','#523c28','#2a1e12'],roof:'#4a2a20',awn:['#7a3040','#e8d8b0'],prop:null},
 boutique:{wall:['#f0d8e0','#d0a8b8','#b08898','#4a3040'],roof:'#6a3050',awn:['#d04a8a','#fff0f6'],prop:'sparkle'},
 bath:    {wall:['#e8e0d0','#c8bca8','#a89c88','#4a4030'],roof:'#3a4a6a',awn:['#2a4a8a','#e0e8ff'],prop:'chimney'},
 flower:  {wall:['#f0f0e0','#d0d4c0','#b0b4a0','#4a5040'],roof:'#4a7a3a',awn:['#f08aa8','#fff8e8'],prop:'flowers'},
 ramen:   {wall:['#d84a3a','#a8322a','#86261e','#3a100c'],roof:'#2a1a1a',awn:['#f0d040','#2a1a1a'],prop:'steam'},
 arcade:  {wall:['#4a3a8a','#342a6a','#261e50','#120c28'],roof:'#1a1030',awn:['#30e0f0','#f040c0'],prop:'neon'},
 karaoke: {wall:['#6a2a7a','#4e1e5a','#3a1644','#1a0a20'],roof:'#2a0a30',awn:['#f0d040','#d040a0'],prop:'neon'},
 hotel:   {wall:['#c8ccd8','#a0a6b6','#80869a','#30343e'],roof:'#3a3e4a',awn:['#3a5ac0','#e0e8ff'],prop:'neon'},
};
export function drawShop(ctx,kind,cx,cy,t=0,level=1,icon=''){
 const L0=SHOP_LOOK[kind];if(!L0)return false;const lv=Math.max(1,Math.min(5,level|0)),h=22+lv*7;
 pad(ctx,cx,cy,'#9a948a','#6e6a62',4);shadow(ctx,cx,cy,-24,22,-20,16);
 box(ctx,cx,cy,-24,22,-20,16,h,L0.wall,{
  left:L=>{const fh=22/h;
   quad(ctx,L,.08,.92,.04,fh*.86,'#1c2028');quad(ctx,L,.12,.5,.1,fh*.8,'#ffe9a8');quad(ctx,L,.56,.88,.06,fh*.84,'#3a2a1a');
   ctx.globalAlpha=.25+.15*Math.sin(t*2+cx);quad(ctx,L,.12,.5,.1,fh*.8,'#ffffff');ctx.globalAlpha=1;
   for(let i=0;i<6;i++)quad(ctx,L,.04+i*.155,.04+(i+1)*.155,fh*.9,fh*1.05,L0.awn[i%2]);
   for(let f=1;f<lv;f++){const b=(22+f*7-6)/h;for(let w=0;w<3;w++)quad(ctx,L,.12+w*.28,.3+w*.28,b,b+4/h,((w+f+Math.floor(t))%5)?'#ffe08a':'#6a6a7a');}},
  right:R=>{const fh=22/h;quad(ctx,R,.2,.8,.12,fh*.7,'#2a3040');for(let f=1;f<lv;f++){const b=(22+f*7-6)/h;quad(ctx,R,.25,.75,b,b+4/h,'#ffe08a');}},
  top:T=>{quad(ctx,T,.05,.95,.05,.95,L0.roof);}});
 // sign with icon
 {const [x,y]=P(cx,cy,-2,-2,h+4);ctx.fillStyle='#2a1e12';ctx.fillRect(x-11,y-10,22,13);ctx.fillStyle='#f6e8c8';ctx.fillRect(x-10,y-9,20,11);ctx.font='9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(icon,x,y-3);
  if(lv>1){ctx.fillStyle='#f0d040';ctx.font='bold 7px system-ui';ctx.fillText('Lv'+lv,x+15,y-8);}}
 const [px,py]=P(cx,cy,20,-16,h);
 if(L0.prop==='steam'||L0.prop==='chimney'){if(L0.prop==='chimney'){ctx.fillStyle='#6a5a4a';ctx.fillRect(px-3,py-14,6,14);}for(let i=0;i<3;i++){const p=(t*.6+i/3)%1;ctx.fillStyle=`rgba(255,255,255,${.5*(1-p)})`;ctx.beginPath();ctx.arc(px+Math.sin(t+i)*3,py-16-p*16,2+p*4,0,Math.PI*2);ctx.fill();}}
 if(L0.prop==='bubbles'){for(let i=0;i<4;i++){const p=(t*.5+i/4)%1;ctx.strokeStyle=`rgba(180,230,255,${1-p})`;ctx.beginPath();ctx.arc(px-10+i*5,py-4-p*18,1.5+p*2,0,Math.PI*2);ctx.stroke();}}
 if(L0.prop==='neon'){const on=Math.sin(t*5+cx)>-.6;ctx.fillStyle=on?L0.awn[0]:'#3a3a4a';const [nx,ny]=P(cx,cy,-24,-6,h-6);ctx.fillRect(nx-3,ny-12,4,14);if(on){ctx.globalAlpha=.35;ctx.fillRect(nx-6,ny-15,10,20);ctx.globalAlpha=1;}}
 if(L0.prop==='sparkle'){const p=(t%1.4)/1.4;ctx.fillStyle=`rgba(255,240,180,${1-p})`;ctx.fillRect(px-12,py-8-p*6,2,2);ctx.fillRect(px-6,py-14+p*4,2,2);}
 if(L0.prop==='flowers'){for(let i=0;i<5;i++){const [x,y]=P(cx,cy,-20+i*8,18);ctx.fillStyle='#3a7a2a';ctx.fillRect(x-1,y-5,2,5);ctx.fillStyle=['#f05a8a','#f0d040','#ffffff','#d05af0','#f08a40'][i];ctx.fillRect(x-2,y-8,4,3);}}
 return true;}
