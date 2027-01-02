"use strict";
// ---- Ruin Runner 3D characters ----
// Style 6 "Tall blocks", picked by the owner: long legs, smaller heads, blocks with cut corners.
// RULE: everything a character wears or holds must be visible. Worn things are drawn on the matching joint.
// Measured in the pixels of the original sprites. +z is the way they face, -x is their right hand.
var Chars3=(()=>{const V=Kit3.V,G_=Kit3.GLOW;
  const SK='#f0b98a',SKD='#c4895f',INK='#171a1f',W='#f4f1de',GOLD='#f6c945',BOOT='#5a3b28',BLUE='#2f6bb0';
  const O=[0,0];
  // a part is made of stacked rings; each ring is [height 0..1, size 0..1]; pts gives the outline of a ring
  const rings=(k,x,y,z,w,h,e,c,s,prof,pts,smooth)=>{const R=prof.map(([t,q])=>pts.map(([a,b])=>V(x+a*w/2*q,y+h*t,z+b*e/2*q))),n=pts.length,m=v=>V((v.x-x)/w/w,(v.y-y-h/2)/h/h,(v.z-z)/e/e).normalize(),q=v=>smooth?m(v):undefined;
    for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const A=R[j][i],B=R[j][(i+1)%n],C_=R[j+1][(i+1)%n],D=R[j+1][i];k.tri(A,B,C_,O,O,O,c,s,q(A),q(B),q(C_));k.tri(A,C_,D,O,O,O,c,s,q(A),q(C_),q(D))}
    const T=R[R.length-1],Bt=R[0];for(let i=1;i<n-1;i++){k.tri(T[0],T[i],T[i+1],O,O,O,c,s);k.tri(Bt[0],Bt[i+1],Bt[i],O,O,O,c,s)}return k};
  const gon=(n,p=1,o=0)=>Array.from({length:n},(_,i)=>{const t=(i+o)/n*6.2832,f=v=>Math.sign(v)*Math.abs(v)**p;return[f(Math.sin(t)),f(Math.cos(t))]});
  const SOFT=gon(12,.52),HEX=gon(8,.75,.5).map(([a,b])=>[a*1.06,b*1.06]),r5=Array.from({length:9},(_,j)=>{const f=(j/8-.5)*3.1416,p=v=>Math.sign(v)*Math.abs(v)**.52;return[.5+.5*p(Math.sin(f)),Math.max(.02,p(Math.cos(f)))]});
  function pen(k,style){
    const d=(x,y,z,w,h,e,c,s=0)=>k.box(x,y,z,w,h,e,c,s);
    const b={block:d,
      soft:(x,y,z,w,h,e,c,s=0)=>rings(k,x,y,z,w,h,e,c,s,r5,SOFT,true),
      bevel:(x,y,z,w,h,e,c,s=0)=>{const t=Math.min(w,h,e)*.24,u=1-2*t/w,v=1-2*t/e,P=[[u,1],[1,v],[1,-v],[u,-1],[-u,-1],[-1,-v],[-1,v],[-u,1]].reverse();return rings(k,x,y,z,w,h,e,c,s,[[0,1-1.6*t/Math.max(w,e)],[t/h,1],[1-t/h,1],[1,1-1.6*t/Math.max(w,e)]],P)},
      facet:(x,y,z,w,h,e,c,s=0)=>rings(k,x,y,z,w,h,e,c,s,[[0,.78],[.3,1],[.72,.97],[1,.66]],HEX.slice().reverse())}[style];
    return{b,d}}
  const eyes=(d,y,z,c=INK,s=0)=>{for(const x of[-1,1]){d(x*2,y,z,1.1,2,.5,c,s);d(x*2+x*.95,y,z,.9,1.6,.4,W)}};
  const pole=(k,a,b_,r,c,o)=>k.limb(V(...a),V(...b_),r,r,c,{sides:5,...o});
  const WPN={
    bow:k=>{const p=[];for(let i=-4;i<=4;i++)p.push([0,i*1.75,2.6-i*i*.16]);for(let i=0;i<8;i++)pole(k,p[i],p[i+1],.62,i===3||i===4?'#d9a45f':'#8b5a2b');pole(k,p[0],p[8],.16,W,{sides:3});for(const q of[p[0],p[8]])k.box(q[0],q[1]-.5,q[2],1.1,1.1,1.1,GOLD)},
    axe:k=>{pole(k,[0,-6,0],[0,15,0],.75,'#6b431f');k.box(0,-7,0,1.9,1.6,1.9,GOLD);for(const y of[0,2,4])k.box(0,y,0,1.8,.7,1.8,'#d23f2e');k.box(0,10.5,0,2.6,4,2.6,GOLD);for(const s of[-1,1])for(const[u,h,c]of[[2.4,4,'#6c747e'],[4.4,7,'#8a929c'],[6.2,9.6,'#a7afba'],[7.3,10.6,'#ffffff']])k.box(0,12.4-h/2,s*u,1.5-u*.1,h,2,c);k.tube(0,15,0,1,0,3,'#a7afba',{sides:4})},
    hammer:k=>{pole(k,[0,-3.5,0],[0,7,0],.7,'#8b5a2b');k.box(0,-4,0,1.7,1.2,1.7,GOLD);k.box(0,6.4,0,4,4.6,7.6,'#828a95');for(const s of[-1,1])k.box(0,6,s*4,4.6,5.4,1.3,'#aab2bd');k.box(0,6.2,0,4.3,5,1.4,GOLD)},
    staff:k=>{pole(k,[0,-7,0],[0,13,0],.75,'#8b5a2b');k.box(0,0,0,1.9,2.4,1.9,GOLD);for(const s of[-1,1]){pole(k,[0,12.5,0],[s*2.6,15,0],.6,'#8b5a2b');pole(k,[s*2.6,15,0],[s*2,18.5,0],.5,GOLD)}k.tube(0,14,0,.4,2,2.6,'#2aa9c4',{sides:5,skin:G_});k.tube(0,16.6,0,2,.1,3.6,'#8ff0ff',{sides:5,skin:G_})},
    sword:k=>{k.box(0,-2,0,1.2,3,1.2,'#8b5a2b');k.box(0,1,0,1.3,1.1,4.6,GOLD);k.box(0,2,0,.8,9,2.2,'#bcc5d0');k.pile(0,11,0,2,0,2,'#ffffff',0)},
    stick:k=>{pole(k,[0,-3,0],[0,5,0],.8,'#8b5a2b');pole(k,[0,4,0],[.4,12,0],1.5,'#a3713c');k.tube(.3,8,0,1.7,2.1,4.6,'#a3713c',{sides:6});k.box(1.9,8.6,.4,1.2,1.2,1.2,'#8b5a2b');k.box(-1.4,10.6,-.8,1,1.3,1,'#8b5a2b')},
    dagger:k=>{k.box(0,-1.4,0,1,2.2,1,'#6b431f');k.box(0,.8,0,1.1,.8,2.6,'#c99a5b');k.box(0,1.5,0,.7,4,1.5,'#bcc5d0')},
    shield:(k,r=4.6)=>{k.push(0,1,1.2,0,Math.PI/2);for(const[q,h,c]of[[r,1,'#a7afba'],[r*.8,1.35,'#8b5a2b'],[r*.3,2.2,GOLD]])k.tube(0,0,0,q,q*.96,h,c,{sides:10});k.pop();k.tube(0,1,.7,0,0,0,INK);k.push(0,1,1.1,0,-Math.PI/2);k.tube(0,0,0,r*.86,r*.86,.3,'#6b431f',{sides:10});k.pop();for(const a of[0,1])k.box(0,a?1-r*.72:.3,2.4,a?1.1:r*1.44,a?r*1.44:1.1,.4,'#d23f2e')}};
  // ===== bodies with equipment slots =====
  // Slots: head, chest, hands, boots, back, main (right hand), off (left hand). Each worn item is its own little
  // model drawn on the matching joint, so a new item means adding one entry here and nothing else changes.
  const ST='#828a95',S2='#59616c',S3='#aab2bd',LE='#7a4e2c',L2='#553419',RED='#b8352a',G2='#c9962f';
  Object.assign(WPN,{
    greatsword:k=>{k.box(0,-5,0,1.4,6,1.4,L2);k.box(0,-6,0,2,1.6,2,GOLD);k.box(0,1,0,1.8,1.5,8,GOLD);k.box(0,2.4,0,1.1,17,3.6,'#9aa4b0');k.box(0,2.4,0,1.5,15,1.1,'#d3dae2');k.pile(0,19.4,0,3,0,3,'#d3dae2',0)},
    maul:k=>{pole(k,[0,-7,0],[0,12,0],.85,L2);k.box(0,9.5,0,6,6.4,10.5,ST);for(const s of[-1,1]){k.box(0,9,s*5.4,6.8,7.4,1.6,S3);k.box(0,9.3,s*3,6.4,6.8,1,GOLD)}},
    spear:k=>{pole(k,[0,-9,0],[0,15,0],.65,'#8b5a2b');k.box(0,13.5,0,1.9,1.5,1.9,RED);k.pile(0,15,0,2.6,.2,5.4,'#bcc5d0',0)},
    runestaff:k=>{pole(k,[0,-8,0],[0,13,0],.9,'#4a3566');for(let i=0;i<4;i++)k.box(0,-3+i*4,0,2.1,.8,2.1,'#c9a6ff',G_);for(let i=0;i<6;i++){const a=i/6*6.283,c=a+1.047;pole(k,[0,16.5+Math.cos(a)*3.4,Math.sin(a)*3.4],[0,16.5+Math.cos(c)*3.4,Math.sin(c)*3.4],.6,GOLD)}k.box(0,15,0,2.6,3,2.6,'#b98cff',G_)},
    tower:k=>{k.box(0,-5,1.2,8,13,1.1,S2);k.box(0,-4.4,1.9,7,11.8,.6,RED);k.box(0,-4.4,2.3,1.2,11.8,.5,GOLD);k.box(0,1,2.3,7,1.2,.5,GOLD);k.box(0,.3,2.5,2.4,2.4,.8,S3)}});
  const P={leg:7.6,lw:.84,tor:7.4,tw:.92,head:.78,arm:1.32,aw:.88};   // the tall build
  const RACE={elf:{skin:SK,top:'#4f9a55',low:BLUE,hair:'#f0cf6a',tw:7.6,sh:4.9,aw:2.5,al:5.6,S:2},human:{skin:SK,top:'#4f9a55',low:BLUE,hair:'#5a3b28',tw:7.8,sh:5,aw:2.6,al:5.6,S:2},
    barbarian:{skin:SK,top:SK,low:SK,hair:'#24262d',tw:9.6,sh:6.3,aw:3.7,al:7,S:2.3,torH:1.22},dwarf:{skin:SK,top:ST,low:S2,hair:'#d23f2e',tw:9.2,sh:5.7,aw:3,al:5.2,S:2,legH:.72,torH:.94},
    fox:{skin:'#e8862f',top:'#7b52b8',low:BLUE,hair:'#e8862f',tw:7.8,sh:4.8,aw:2.7,al:5.4,S:2,legH:.9},goblin:{skin:'#8dbb3a',top:LE,low:'#5f8a2c',hair:'#8dbb3a',tw:6.6,sh:4.1,aw:1.9,al:4.4,S:2,legH:.62,torH:.78},
    ghoul:{skin:'#8a8f86',top:'#8a8f86',low:'#8a8f86',hair:'#8a8f86',tw:6.4,sh:4.2,aw:2,al:6.6,S:2,legH:.55,torH:.8},zombie:{skin:'#a9b593',top:'#4f9a55',low:BLUE,hair:'#5a3b28',tw:7.8,sh:5,aw:2.5,al:5.8,S:2.25}};
  const face={
    base(k,r){const{b}=k.ink;b(0,0,0,7.6,7,6.8,r.skin)},
    eyes(k){eyes(k.ink.d,1.6,3.5)},
    elf(k,r,h,f){const{b,d}=k.ink,H=r.hair;if(h<2){b(0,4.2,-.3,9,3.9,8.4,H);d(0,4.8,4,6.4,1.1,.6,'#c9a344')}if(h<3){b(0,-1.2,-2.9,8.8,8.4,3,H);for(const s of[-1,1])f?b(s*4,-2,-.2,1.5,8.4,5,H):b(s*4,2.2,-.6,1.4,4,5,H);if(f)b(0,-4,-3.1,7.6,4,2.4,H)}for(const s of[-1,1]){k.push(s*4.4,2.8,.3,0,0,s*-1.25);k.pile(0,0,0,2,.3,4.6,SK,0);k.pop()}d(0,.6,3.5,1.6,.5,.4,SKD)},
    human(k,r,h,f){const{b,d}=k.ink,H=r.hair;if(f){b(0,-3.4,-3.1,8,6,2.4,H);for(const s of[-1,1]){b(s*4.2,-4.2,.8,1.7,8,2,H);d(s*4.2,-4.6,.8,1.9,.9,2.2,RED)}}if(h<2){b(0,4.6,-.3,8.8,3.4,8.2,H);d(-1.6,4.2,3.6,4,1.4,.8,H)}if(h<3){b(0,1,-3,8.4,6.2,2.6,H);for(const s of[-1,1]){b(s*3.9,2.6,-.8,1.3,3.6,4.6,H);d(s*4,1.9,.6,1,1.6,1.4,SKD)}}for(const s of[-1,1])d(s*2.2,3.7,3.6,1.8,.6,.3,H);d(0,.6,3.5,2,.5,.4,SKD)},
    barbarian(k,r,h){const{b,d}=k.ink,H=r.hair;if(h<2){b(0,4.4,-.2,9.4,3.6,8.8,H);d(0,3.5,0,8.5,1.5,7.8,RED)}if(h<3){b(0,-3.4,-3.2,9.2,10.6,3.2,H);for(const s of[-1,1])b(s*4.3,-2,-.4,1.5,8.6,5,H)}for(const s of[-1,1])d(s*2.2,3.2,3.7,2,.6,.4,H);d(0,.5,3.6,2.2,.5,.3,SKD)},
    dwarf(k,r,h,f){const{b,d}=k.ink,R=r.hair;if(f){for(const s of[-1,1])b(s*4,-4.8,.6,1.9,8.4,3,R);b(0,-4,-2.9,8,8,2.6,R)}else b(0,-4.6,3,7,6.4,2.6,R);if(!f)b(0,-6,3.2,4,3,2,'#b3301f');for(const s of[-1,1]){b(s*3.7,-1.2,.8,1.5,4.8,4.6,R);d(s*2.1,3.5,3.7,2,.7,.4,R)}d(0,f?.3:-.3,f?3.5:4.3,2,.6,.3,f?SKD:'#8f2a20');d(0,1,3.8,1.7,1.5,1.2,'#e3a070');
      if(h<1){b(0,3.6,0,9.4,4.6,8.6,ST);d(0,3.6,0,9.8,1.1,9,S2);d(0,4,0,1.3,4.4,8.9,S3);for(const s of[-1,1]){k.limb(V(s*4.4,5.8,0),V(s*7,6.4,0),1.15,.95,W,{sides:6});k.limb(V(s*7,6.4,0),V(s*7.9,9.4,0),.95,.1,W,{sides:6})}}else if(h<3)b(0,0,-2.8,8,6,2.6,R)},
    fox(k,r,h,f){const{b,d}=k.ink,O_=r.skin,o2=r.dark;if(f)for(const s of[-1,1]){b(s*4.4,-5,.4,1.7,7,2,o2);d(s*4.4,-5.3,.4,1.9,.9,2.2,GOLD)}b(0,-.2,0,8.8,6.6,7,O_);b(0,-.6,2.6,5.6,3.2,3.6,W);b(0,.2,4.8,2.8,1.9,2.4,W);d(0,1.6,6,1.3,1,.8,INK);for(const s of[-1,1]){b(s*3.6,-.4,1.6,2.2,2.8,3.6,W);d(s*2.1,2.7,3.5,1.5,1.7,.5,INK);d(s*1.9,3.1,3.7,.8,1.1,.4,'#55e0ff',G_*.6);k.push(s*(h?3.5:3),h?5:5.8,-.4,0,0,-s*(h?.5:.12));k.pile(0,0,0,3.2,.3,4.6,O_,0);k.pile(0,.1,.75,1.8,.2,3.2,o2,0);k.pop()}},
    goblin(k,r){const{b,d}=k.ink,g2='#5f8a2c';b(0,-.4,.3,8.4,6,6.6,r.skin);b(0,1.6,3.2,2,1.7,2.2,g2);for(const s of[-1,1]){d(s*2.1,2.6,3.5,1.7,1.4,.5,'#ff4a3a',G_*.6);d(s*2.1,4.1,3.6,2.2,.6,.5,g2);d(s*1.5,.3,3.7,.8,1.3,.4,W);k.push(s*3.8,2.6,0,0,0,-s*1.32);k.pile(0,0,0,2.8,.3,6,r.skin,0);k.pop()}d(0,.7,3.6,4,.6,.3,'#2a3a14')}};
  Object.assign(face,{
    ghoul(k){const{b,d}=k.ink;b(0,0,.3,8,6.4,7,'#8a8f86');b(0,-.6,1.6,5.4,2.4,5.4,'#767b73');for(const s of[-1,1]){d(s*2,2.4,3.6,1.8,1.6,.6,INK);d(s*2,2.7,3.9,1.1,1.1,.4,'#ff4636',G_);d(s*1.4,-.9,4.3,.9,1.5,.5,W)}d(0,1,4,1.2,1,.5,INK)},
    zombie(k,r){const{b,d}=k.ink,x='#ddd8bd';b(2.2,1.4,.1,3.6,5.8,6.9,x);b(-1.2,5.6,-.5,6,2,7,r.hair);b(-3.4,3.6,-1.4,1.4,3.6,4.6,r.hair);for(const s of[-1,1]){d(s*1.9,1.7,3.5,1.9,1.8,.5,INK);d(s*1.9,2,3.8,1,1,.4,'#ff4636',G_)}d(.6,-.2,3.6,4.4,1,.4,INK);for(let i=0;i<3;i++)d(-.9+i*1.4,0,3.8,.7,.9,.3,W)}});
  // head items. cover: 1 sits on top, 2 hides the top hair, 3 hides all hair
  const HEAD={
    hood:{cover:2,draw(k){const{b,d}=k.ink,c='#3f5a34',e='#2b4024';b(0,4,-.6,9.4,4.2,8.8,c);b(0,-1,-3.3,9.4,8,3,c);for(const s of[-1,1])b(s*4.3,-.6,-.4,1.5,7,6.4,c);d(0,4.4,3.9,8,1,.7,e);b(0,-1.8,0,8.8,1.8,7.4,e)}},
    iron:{cover:3,draw(k){const{b,d}=k.ink;b(0,3.2,-.1,9.2,5,8.8,ST);b(0,-.6,-2.6,9.2,5.4,4,ST);for(const s of[-1,1])b(s*4,-.8,1,1.5,5,5,ST);d(0,3.2,0,9.6,1.1,9.2,S2);d(0,0,4.3,1.3,4,.7,S2);d(0,4,0,1.3,4.6,9.1,S3)}},
    gold:{cover:3,draw(k){const{b,d}=k.ink;b(0,3.2,-.1,9.2,5.2,8.8,S3);b(0,-.6,-2.6,9.2,5.4,4,S3);for(const s of[-1,1]){b(s*4,-.8,1,1.5,5,5,S3);for(let i=0;i<3;i++){k.push(s*4.9,4.4+i*.7,-1-i,0,-.5-i*.25,-s*(.45+i*.1));k.pile(0,0,0,1.9-i*.3,.3,5.6-i*1.1,i?'#e9e3cf':GOLD,0);k.pop()}}d(0,3.1,0,9.7,1.3,9.3,GOLD);d(0,3.3,4.6,2,2.4,.8,GOLD);d(0,3.8,5,1,1.2,.5,'#55e0ff',G_);for(let i=0;i<5;i++)b(0,7.4-i*i*.35,3-i*2.4,1.8,3.4,2.8,i%2?'#d8432f':RED)}},
    hat:{cover:2,draw(k){const{b,d}=k.ink,c='#4a3a8c',e='#332865';b(0,3.9,0,13.4,1.2,13,c);k.pile(0,5,0,8.6,5.6,3.6,c,0);k.push(0,8.6,0,0,-.25);k.pile(0,0,0,5.6,2.6,4,c,0);k.push(0,4,0,0,-.5);k.pile(0,0,0,2.6,.3,4,e,0);k.pop().pop();d(0,5,0,8.9,1.3,8.9,GOLD);d(0,4.8,4.5,1.8,1.8,.6,'#b98cff',G_)}}};
  // what the castle bosses wear
  HEAD.crown={cover:3,draw(k){const{b,d}=k.ink;b(0,4.6,-.2,8.8,1.8,8.4,GOLD);for(const [x,z] of[[-3.8,3.6],[0,3.9],[3.8,3.6],[-3.9,-.2],[3.9,-.2],[-3.8,-4],[0,-4.2],[3.8,-4]]){k.push(x,6,z);k.pile(0,0,0,1.9,.3,3.6,GOLD,0);k.pop()}for(const x of[-2.2,0,2.2])d(x,4.9,4.1,1.1,1.2,.5,x?'#55e0ff':'#ff4a3a',G_);for(const s of[-1,1])d(s*1.7,2.5,3.5,1.5,1.3,.5,'#ff5a30',G_)}};
  HEAD.halo={cover:0,draw(k){for(let i=0;i<14;i++){const a=i*.4488,c=a+.4488;pole(k,[Math.cos(a)*4.6,10.6,Math.sin(a)*4.6-.4],[Math.cos(c)*4.6,10.6,Math.sin(c)*4.6-.4],.5,'#ffe14d',{sides:4,skin:G_})}}};
  HEAD.post={cover:2,draw(k){const{b,d}=k.ink;b(0,4.4,0,9.4,3.4,9,'#2f4f9c');d(0,4.3,0,9.7,1.1,9.3,GOLD);b(0,4,5.2,7,.9,3.4,INK);d(0,5.6,4.7,2.2,2,.5,GOLD)}};
  HEAD.cook={cover:2,draw(k){const{b,d}=k.ink;b(0,4.2,0,9,2.6,8.8,'#ffffff');k.clump(0,9,0,5.2,['#d8d2c4','#f4f0e6','#ffffff'],0,.8)}};
  HEAD.tiara={cover:1,draw(k){const{b,d}=k.ink;d(0,5.6,3.4,7,1,1.2,'#dfe9f2');for(const x of[-2.2,0,2.2]){k.push(x,6.3,3.5);k.pile(0,0,0,1.3,.2,x?2:3.4,'#dfe9f2',0);k.pop()}d(0,6.2,4.2,1,1,.4,'#8fe6ff',G_);for(const s of[-1,1])d(s*1.6,2.4,3.5,1.3,1.2,.5,'#9fe8ff',G_)}};
  // chest items: torso(w,h) plus what sits on the shoulders, forearms and feet
  const CHEST={
    leather:{arm:'#4f6a3c',glove:L2,boot:L2,low:'#4b4036',draw(k,w,h){const{b,d}=k.ink;b(0,0,0,w+.3,h,5.1,LE);b(0,-1.6,0,w+.9,2.6,5.6,L2);d(0,1.1,0,w+.7,1.3,5.5,'#2e1c0e');d(0,1,2.8,1.6,1.6,.5,S3);k.push(0,h*.5+.6,2.6,0,0,.72);d(0,-h*.55,0,1.3,h*1.15,.7,L2);k.pop();for(const s of[-1,1])d(s*w*.3,h*.62,2.6,1,1,.4,GOLD)},sh(k,s){const{b}=k.ink;b(s*.3,-1.6,0,3.6,2.6,4.2,LE)}},
    iron:{arm:S2,glove:ST,boot:S2,low:S2,draw(k,w,h){const{b,d}=k.ink;b(0,0,0,w+.2,h,5,S2);b(0,h*.38,.2,w+1,h*.62,5.8,ST);d(0,h*.42,3,.9,h*.5,.6,S3);d(0,.8,0,w+.7,1.3,5.5,L2);for(const s of[-1,1])b(s*w*.3,-2.2,.3,w*.42,3.2,5.6,ST)},sh(k,s){const{b,d}=k.ink;b(s*.7,-1.9,0,4.8,3.6,5.4,ST);d(s*.7,-1.9,0,5,.8,5.6,S3)}},
    gold:{arm:'#3b4f86',glove:GOLD,boot:S3,low:'#3b4f86',draw(k,w,h){const{b,d}=k.ink;b(0,0,0,w+.2,h,5,'#3b4f86');b(0,h*.36,.2,w+1.1,h*.64,5.9,S3);d(0,h*.36,.2,w+1.4,.9,6.2,GOLD);d(0,h*.5,3.2,2.6,2.6,.6,GOLD);d(0,h*.5+.6,3.5,1.3,1.4,.5,'#55e0ff',G_);d(0,.6,0,w+.8,1.3,5.6,G2);d(0,-3.6,2.9,3.4,4.4,.6,'#3b4f86');d(0,-3.8,3,3.6,.8,.7,GOLD);for(const s of[-1,1])b(s*w*.36,-2,.2,w*.34,3,5.6,S3)},
      sh(k,s){const{b,d}=k.ink;b(s*.9,-2,0,5.4,4,6,S3);d(s*.9,-2.1,0,5.7,.9,6.3,GOLD);k.push(s*2.2,1.4,0,0,0,-s*.5);k.pile(0,0,0,2,.2,3,GOLD,0);k.pop()},
      back(k,w,h,leg){const{b}=k.ink;for(let i=0;i<4;i++)b(0,h-1.6-(i+1)*(h+leg-2.6)/4,-3.3-i*.55,w+1+i*.9,(h+leg-2.6)/4+1,1.1,i%2?'#a32e24':RED)}},
    scout:{arm:'#3f6a34',glove:'#5f8a2c',boot:INK,low:'#5f8a2c',draw(k,w,h){const{b,d}=k.ink;b(0,-.4,0,w+.2,h+.4,4.8,'#3f6a34');b(0,-1.2,0,w+.8,2,5.4,'#2b4a24');d(0,1,0,w+.6,1,5.2,L2)},sh(){}},
    royal:{arm:'#3a1512',glove:S2,boot:S2,low:'#3a1512',draw(k,w,h,leg){const{b,d}=k.ink;b(0,0,0,w+.3,h,5.2,'#571f1c');b(0,h*.4,.2,w+1.1,h*.6,6,S2);d(0,h*.4,.2,w+1.4,.9,6.3,GOLD);d(0,h*.5,3.3,2.4,2.6,.6,GOLD);d(0,h*.55,3.6,1.1,1.3,.5,'#ff5a30',G_);d(0,.6,0,w+.8,1.3,5.8,G2);d(0,-4.4,3,3.6,5.2,.6,'#743737');d(0,-4.6,3.1,3.8,.9,.7,GOLD);
        for(let i=0;i<5;i++)b(0,h-1.2-(i+1)*(h+leg-1.6)/5,-3.5-i*.5,w+2+i*1.1,(h+leg-1.6)/5+1,1.2,i%2?'#4a1a17':'#743737');b(0,h-1.4,-.6,w+3.4,2.2,7.4,'#e8e0cc')},sh(k,s){const{b,d}=k.ink;b(s*.9,-2,0,5.2,3.8,6,S2);d(s*.9,-2.1,0,5.5,.9,6.3,GOLD)}},
    vestment:{arm:'#f3ecd8',glove:GOLD,boot:'#b07d10',low:'#f3ecd8',wide:1,draw(k,w,h,leg){const{b,d}=k.ink,c='#f3ecd8';b(0,-leg+.5,0,w+2.4,leg*.6+1,7.2,'#e0d6ba');b(0,-leg*.55,0,w+1.1,leg*.55+1.2,6.2,c);b(0,0,0,w+.2,h,5.1,c);d(0,-leg+.6,0,w+2.7,.9,7.5,GOLD);d(0,1,0,w+.8,1.3,5.7,GOLD);for(const s of[-1,1])d(s*w*.2,-leg+1.6,3.5,1.5,leg+h-2.4,.6,GOLD);d(0,h*.55,2.9,1.6,2.8,.5,'#ffec7a',G_)},sh(k,s){const{b,d}=k.ink;b(s*.3,-1.4,0,4.2,2.4,5,'#f3ecd8');d(s*.3,-1.5,0,4.4,.7,5.2,GOLD)}},
    gown:{arm:'#dfe9f2',glove:'#dfe9f2',boot:'#4b6a9a',low:'#4b6a9a',draw(k,w,h,leg){const{b,d}=k.ink,c='#5f86bd';for(let i=0;i<4;i++)b(0,-leg+.4+i*leg*.25,0,w+5.4-i*1.3,leg*.27+.6,9.6-i*1.1,i%2?c:'#4b6a9a');b(0,0,0,w+.1,h,5,c);d(0,.6,0,w+.6,1.1,5.5,'#dfe9f2');d(0,-leg+.4,0,w+5.7,.9,9.9,'#dfe9f2');d(0,h*.45,2.5,w*.5,h*.45,.6,'#dfe9f2');d(0,h*.62,2.9,1.2,1.3,.4,'#8fe6ff',G_)},sh(k,s){const{b}=k.ink;b(s*.3,-1.6,0,4,2.8,4.6,'#5f86bd')}},
    robe:{arm:'#4a3a8c',glove:'#332865',boot:'#332865',low:'#332865',wide:1,draw(k,w,h,leg){const{b,d}=k.ink,c='#4a3a8c';b(0,-leg+.5,0,w+2.4,leg*.6+1,7.2,'#332865');b(0,-leg*.55,0,w+1.1,leg*.55+1.2,6.2,c);b(0,0,0,w+.2,h,5.1,c);d(0,-leg+.6,0,w+2.7,.9,7.5,GOLD);d(0,1,0,w+.8,1.3,5.7,GOLD);d(0,-leg+1.4,3.5,1.7,leg+h-2.6,.5,'#6a56b8');for(let i=0;i<3;i++)d(0,-leg+2.4+i*3,3.85,1,1,.3,'#c9a6ff',G_)},sh(k,s){const{b,d}=k.ink;b(s*.3,-1.4,0,4.2,2.4,5,'#332865');d(s*.3,-1.5,0,4.4,.7,5.2,GOLD)}}};
  CHEST.post={arm:'#2f4f9c',glove:SK,boot:INK,low:'#33405a',draw(k,w,h){const{b,d}=k.ink;b(0,0,0,w+.2,h,5,'#2f4f9c');for(let i=0;i<3;i++)d(0,h*.25+i*h*.24,2.7,1,1,.5,GOLD);d(0,.6,0,w+.6,1.2,5.4,INK);k.push(0,h*.5,2.8,0,0,-.75);d(0,-h*.65,0,1.3,h*1.3,.6,'#8a5a34');k.pop();b(w*.5+1.6,-3.6,.6,3,6,6,'#8a5a34');d(w*.5+1.8,-.4,.6,3.3,2.6,6.3,'#6b431f');d(w*.5+2,1.6,1.4,1.6,3,3.4,'#f4ead0')},sh(k,s){const{b}=k.ink;b(s*.3,-1.4,0,4,2.6,4.8,'#2f4f9c')}};
  CHEST.apron={arm:'#e8dcc0',glove:SK,boot:BOOT,low:'#5a4a3a',draw(k,w,h,leg){const{b,d}=k.ink;b(0,0,0,w,h,4.8,'#8a4a3a');b(0,-leg*.55,0,w+1,leg*.55+1,5.6,'#7a3f32');d(0,-leg*.5,2.9,w*.8,leg*.5+h*.8,.7,'#f4ead0');d(0,.8,0,w+.5,1.1,5.3,'#f4ead0');d(w*.18,-2.6,3.3,2.4,2,.4,'#d9ccb0');for(const s of[-1,1])d(s*w*.3,h*.7,2.3,.9,h*.35,.5,'#f4ead0')},sh(k,s){const{b}=k.ink;b(s*.2,-1.3,0,3.6,2.4,4.4,'#e8dcc0')}};
  // ---- seven armour sets: a hat and a chest of the same name. Worn by the adventurers round the portal; ready to become loot ----
  const cape=(b,w,h,leg,c1,c2,x=0)=>{for(let i=0;i<5;i++)b(0,h-1.4-(i+1)*(h+leg-2.2)/5,-3.3-i*.5,w+1.2+i*.9+x,(h+leg-2.2)/5+1,1.1,i%2?c1:c2)};
  // knight: blue steel, visor and a tall plume
  HEAD.knight={cover:3,draw(k){const{b,d}=k.ink,S='#9fb0c4',D='#6c7c92';b(0,3,-.1,9.2,5.4,8.8,S);b(0,-1.2,-.4,9.2,5,8,S);d(0,1.6,4.2,7.6,1.5,.7,INK);for(const s of[-1,1])d(s*1.9,2,4.5,1.5,.7,.4,'#8fe6ff',G_*.5);d(0,-1,4.3,1.2,7,.8,GOLD);d(0,3.6,0,9.6,1,9.2,GOLD);for(let i=0;i<4;i++)d(-2.6+i*1.7,-.4,4.1,.7,1.4,.4,D);for(let i=0;i<6;i++)b(0,8-i*i*.28,2.6-i*1.9,1.9,4.6-i*.25,2.2,i%2?'#2f5fc4':'#4f86ee')}};
  CHEST.knight={arm:'#54657c',glove:'#9fb0c4',boot:'#9fb0c4',low:'#54657c',draw(k,w,h,leg){const{b,d}=k.ink,S='#9fb0c4';b(0,0,0,w+.3,h,5.2,'#54657c');b(0,h*.36,.3,w+1.2,h*.64,6,S);d(0,h*.36,.3,w+1.5,.8,6.3,GOLD);d(0,h*.44,3.5,.8,h*.5,.5,'#d4e0ee');d(0,h*.56,3.7,2.4,2.4,.5,'#2f5fc4');d(0,h*.6,3.9,1,1.3,.4,GOLD);d(0,.5,0,w+.9,1.3,5.8,L2);b(0,-3.4,2.9,3.6,4.2,.7,'#2f5fc4');for(const s of[-1,1])b(s*w*.36,-2.4,.2,w*.36,3.4,5.8,S);cape(b,w,h,leg,'#2450a8','#2f5fc4')},sh(k,s){const{b,d}=k.ink;b(s*.9,-1.9,0,5.4,3.9,6.2,'#9fb0c4');d(s*.9,-2,0,5.7,.8,6.5,GOLD);d(s*1.1,1.9,0,3.6,.9,4.6,'#d4e0ee')}};
  // dragon: red scales, swept horns, embers in the seams
  HEAD.dragon={cover:3,draw(k){const{b,d}=k.ink,R='#a8281e',D='#6a1510';b(0,2.8,-.2,9.2,5.4,8.8,R);b(0,-1,-2.4,9.2,5,4.4,R);b(0,2,4,6.4,2.4,3,D);d(0,1.7,5.4,4.6,1,1,'#f0e0c0');for(const s of[-1,1]){b(s*4,-1,1,1.5,5,5,D);d(s*2.2,3.9,4.7,1.7,1.1,.5,'#ffb03a',G_);k.limb(V(s*3.6,6.6,-.6),V(s*6.2,9.2,-3),1.5,1.1,'#e8d6a8',{sides:6});k.limb(V(s*6.2,9.2,-3),V(s*5.4,13,-6),1.1,.2,'#e8d6a8',{sides:6});}for(let i=0;i<5;i++){k.push(0,8-i*.5,2.6-i*2,0,-.5);k.pile(0,0,0,2.2,.3,3.4-i*.3,i%2?D:'#d8502c',0);k.pop()}}};
  CHEST.dragon={arm:'#6a1510',glove:'#a8281e',boot:'#6a1510',low:'#3a1210',draw(k,w,h,leg){const{b,d}=k.ink,R='#a8281e',D='#6a1510';b(0,0,0,w+.4,h,5.3,D);for(let j=0;j<4;j++)for(let i=0;i<4;i++)d((i-1.5)*w*.25+(j%2)*.8-.4,h*.2+j*h*.2,2.9-j*.02,w*.24,h*.22,.7,(i+j)%2?R:'#c23a28');d(0,h*.5,3.5,1.6,2.6,.5,'#ffb03a',G_);d(0,.6,0,w+.9,1.4,5.9,L2);d(0,.5,3.2,2.4,2,.6,'#e8d6a8');for(const s of[-1,1])b(s*w*.34,-2.8,.2,w*.38,3.8,5.9,R);for(const s of[-1,1])for(let i=0;i<4;i++){const y=h-1-(i+1)*(h+leg-2)/4;b(s*(2.6+i*.7),y,-3.4-i*.5,3.6+i*.9,(h+leg-2)/4+.8,.9,i%2?D:'#8a1f18')}},sh(k,s){const{b}=k.ink;b(s*.8,-1.8,0,5,3.6,6,'#a8281e');for(const z of[-1.8,0,1.8]){k.push(s*2.2,1.4,z,0,0,-s*.6);k.pile(0,0,0,1.6,.2,3.2,'#e8d6a8',0);k.pop()}}};
  // shadow: black cowl, half mask, violet light
  HEAD.shadow={cover:3,draw(k){const{b,d}=k.ink,c='#26222f',e='#3c3550';b(0,3.8,-.6,9.6,4.8,9,c);b(0,-1.6,-3.2,9.6,8,3.2,c);for(const s of[-1,1])b(s*4.4,-1.4,-.2,1.6,8,7,c);k.push(0,7.6,-3.4,0,-.7);k.pile(0,0,0,6,1,4.6,c,0);k.pop();d(0,-.6,3.7,6.6,2.6,.8,e);d(0,4.3,4.2,8,.9,.6,e);for(const s of[-1,1])d(s*2,2.3,3.9,1.5,.9,.4,'#c070ff',G_);b(0,-2.4,0,9.4,2,8,e)}};
  CHEST.shadow={arm:'#26222f',glove:'#3c3550',boot:'#1b1822',low:'#1f1c28',draw(k,w,h,leg){const{b,d}=k.ink,c='#26222f',e='#3c3550';b(0,-.2,0,w+.2,h+.2,5,c);k.push(0,h*.5+.5,2.6,0,0,.7);d(0,-h*.55,0,1.3,h*1.15,.7,'#6a4a2c');for(let i=0;i<3;i++)d(0,-h*.35+i*2,.6,.9,1.6,.6,'#d7dde2');k.pop();d(0,.6,0,w+.7,1.3,5.5,'#6a4a2c');d(0,.5,2.9,1.5,1.5,.5,'#c070ff',G_);for(const s of[-1,1])b(s*w*.34,-4,.4,w*.34,4.6,5.4,e);cape(b,w,h,leg,'#1b1822',c,-.6)},sh(k,s){const{b,d}=k.ink;b(s*.3,-1.4,0,3.8,2.6,4.8,'#3c3550');d(s*1.9,-.4,0,.6,1.4,2,'#c070ff',G_*.7)}};
  // arcane: midnight robe, high collar, a floating crown of crystals
  HEAD.arcane={cover:1,draw(k){const{b,d}=k.ink;d(0,5,0,9.2,1.1,8.9,GOLD);d(0,5.1,4.5,1.6,1.9,.6,'#6fe6ff',G_);for(let i=0;i<7;i++){const a=i/7*6.283;k.push(Math.sin(a)*5.4,9.2,Math.cos(a)*5.4-.2);k.pile(0,0,0,.2,1.5,1.5,'#6fe6ff',G_);k.pile(0,1.5,0,1.5,.2,i?2.4:4,'#c8f6ff',G_);k.pop()}for(const s of[-1,1])b(s*4.6,-3.6,-2.2,1.2,7.4,4,'#1e2a5a');b(0,-3.6,-4.4,9.6,8.6,1.2,'#1e2a5a');d(0,4.6,-4.4,9.8,.8,1.4,GOLD)}};
  CHEST.arcane={arm:'#2a3a7c',glove:GOLD,boot:'#1e2a5a',low:'#1e2a5a',wide:1,draw(k,w,h,leg){const{b,d}=k.ink,c='#2a3a7c',e='#1e2a5a';b(0,-leg+.5,0,w+3,leg*.6+1,7.6,e);b(0,-leg*.55,0,w+1.3,leg*.55+1.2,6.4,c);b(0,0,0,w+.3,h,5.2,c);d(0,-leg+.6,0,w+3.3,1,7.9,GOLD);d(0,1,0,w+.9,1.4,5.8,GOLD);d(0,-leg+1.6,3.9,3,leg+h-3,.5,'#3f58b8');for(let i=0;i<5;i++)d((i%2?.7:-.7),-leg+2.6+i*2.2,4.3,1,1,.3,i%2?'#c9a6ff':'#6fe6ff',G_);d(0,h*.62,3.1,2,2.2,.5,'#6fe6ff',G_);for(const s of[-1,1])d(s*w*.36,-leg+1.6,3.7,.8,leg+h-4,.5,GOLD)},sh(k,s){const{b,d}=k.ink;b(s*.5,-1.5,0,4.8,2.8,5.6,'#1e2a5a');d(s*.5,-1.6,0,5,.7,5.9,GOLD);k.push(s*3,3.4,0);k.pile(0,0,0,.2,1.7,1.7,'#6fe6ff',G_);k.pile(0,1.7,0,1.7,.2,2.6,'#c8f6ff',G_);k.pop()}};
  // wolf: a wolf's head for a hood and its pelt down the back
  HEAD.wolf={cover:2,draw(k){const{b,d}=k.ink,F='#6f6a66',D='#4a4643',L='#a8a19a';b(0,4,-.6,9.8,4.8,9.4,F);b(0,4.2,4.6,5.2,2.8,4.4,F);b(0,4,7.2,2.2,1.4,1.2,INK);d(0,3.6,6,4.2,.8,3,W);for(const s of[-1,1]){d(s*2.9,6.6,3.9,1.5,1,.6,'#ffd24a',G_*.8);b(s*4.5,-1.6,-.6,1.5,7,6,F);k.push(s*3.4,8.2,-.8,0,-.1,-s*.2);k.pile(0,0,0,2.8,.3,4.2,D,0);k.pile(0,.2,.8,1.5,.2,2.8,'#c98a7a',0);k.pop();d(s*1.4,3,6.8,.6,1.4,.5,W)}b(0,-1.6,-3.4,9.6,8,2.8,D);for(let i=0;i<4;i++)d(-3+i*2,8.4,-2,1.2,1.4,4.4,i%2?L:D)}};
  CHEST.wolf={arm:SK,glove:'#6a4a2c',boot:'#5a4630',low:'#5a4630',draw(k,w,h,leg){const{b,d}=k.ink,F='#6f6a66',D='#4a4643',L='#a8a19a';b(0,0,0,w*.9,h,5,'#7a5636');k.push(0,h*.5,2.7,0,0,.7);d(0,-h*.6,0,1.5,h*1.2,.7,'#4a2f1c');k.pop();d(0,.4,0,w+.5,1.8,5.6,'#4a2f1c');d(0,.3,3,2.6,2.2,.6,'#e8d6a8');for(let i=0;i<7;i++)d(-w*.42+i*w*.14,-3.2-(i%2),2.4,w*.14,4,1.2,i%2?F:D);b(0,h-2.6,-.2,w+3.2,3.8,7.4,F);for(let i=0;i<8;i++)d(-w*.55+i*w*.16,h-3.4-(i%3)*.5,3.4,1.3,2.2,.8,i%2?L:D);cape(b,w,h,leg,D,F,1)},sh(k,s){const{b,d}=k.ink;b(s*.7,-1.6,0,5,3.8,6.4,'#6f6a66');for(const z of[-2,0,2])d(s*1.6,-2.6,z,2.6,1.8,1.3,z?'#4a4643':'#a8a19a')}};
  // sun: white and gold, a winged helm and a sun on the breast
  HEAD.sun={cover:3,draw(k){const{b,d}=k.ink,S='#f0ead8';b(0,3,-.1,9.2,5.2,8.8,S);b(0,-1,-2.5,9.2,5.2,4.2,S);for(const s of[-1,1]){b(s*4,-1.2,1,1.5,5.4,5,S);for(let i=0;i<4;i++){k.push(s*5,3.4+i*.9,.6-i*1.1,0,-.35-i*.12,-s*(.3+i*.13));k.pile(0,0,0,2.1-i*.25,.3,7.4-i*1.1,i%2?'#ffe9a8':'#ffffff',0);k.pop()}}d(0,3,0,9.7,1.2,9.3,GOLD);d(0,0,4.3,1.3,4.4,.7,GOLD);d(0,3.2,4.7,2.6,2.6,.6,GOLD);d(0,3.9,5,1.3,1.3,.5,'#fff2a0',G_);k.pile(0,8,0,3,.6,3,GOLD,0)}};
  CHEST.sun={arm:'#e0d6ba',glove:GOLD,boot:GOLD,low:'#e0d6ba',draw(k,w,h,leg){const{b,d}=k.ink,S='#f0ead8';b(0,0,0,w+.3,h,5.2,S);b(0,h*.38,.3,w+1.2,h*.62,6,S);d(0,h*.38,.3,w+1.5,.9,6.3,GOLD);k.push(0,h*.66,3.6);for(let i=0;i<8;i++){k.push(0,0,0,0,0,i*.785);d(0,1,0,.8,1.9,.4,GOLD);k.pop()}d(0,-1,.2,2,2,.5,'#fff2a0',G_);k.pop();d(0,.5,0,w+.9,1.4,5.8,GOLD);b(0,-leg+2,3,4.2,leg-1.6,.8,S);d(0,-leg+2,3.2,4.4,.9,.8,GOLD);d(0,-leg+4,3.5,1,leg-5,.4,GOLD);cape(b,w,h,leg,'#d9a82c','#f2c84a')},sh(k,s){const{b,d}=k.ink;b(s*.9,-1.9,0,5.4,3.9,6.2,'#f0ead8');d(s*.9,-2,0,5.7,.9,6.5,GOLD);d(s*3.4,-.6,0,.6,1.8,2.2,'#fff2a0',G_)}};
  // wild: a leaf cloak and antlers
  HEAD.wild={cover:2,draw(k){const{b,d}=k.ink,c='#3c6a3a',e='#284a2a',A='#c9b48a';b(0,4,-.6,9.6,4.6,9,c);b(0,-1.4,-3.3,9.6,8.2,3,c);for(const s of[-1,1]){b(s*4.4,-.8,-.3,1.5,7.2,6.6,c);k.limb(V(s*2.8,8,-.6),V(s*4.8,12.4,-1.6),.85,.65,A,{sides:5});k.limb(V(s*4.8,12.4,-1.6),V(s*4,16.4,-.6),.65,.2,A,{sides:5});k.limb(V(s*4,10.6,-1.2),V(s*7,12.6,.6),.55,.15,A,{sides:5});k.limb(V(s*4.8,12.4,-1.6),V(s*7.4,15,-2.6),.5,.15,A,{sides:5})}for(let i=0;i<6;i++)d(-3.6+i*1.45,4.2+(i%2)*.5,4,1.5,1.5,.7,i%2?'#6fa84a':'#8fc25a');b(0,-2.2,0,9,2,7.6,e)}};
  CHEST.wild={arm:'#4f7a3e',glove:'#6a4a2c',boot:'#4a3322',low:'#4a4a2e',draw(k,w,h,leg){const{b,d}=k.ink;b(0,0,0,w+.2,h,5,'#6a4a2c');for(let j=0;j<3;j++)for(let i=0;i<4;i++)d((i-1.5)*w*.26+(j%2)*.7-.3,h*.28+j*h*.22,2.7,w*.25,h*.24,.6,(i+j)%3?'#4f7a3e':'#6fa84a');d(0,.6,0,w+.6,1.3,5.4,'#4a3322');d(0,.5,2.8,1.6,1.6,.5,'#8fff9a',G_*.7);for(let i=0;i<5;i++)d(-w*.4+i*w*.2,-3.4,2.3,w*.19,4.4,1,i%2?'#4f7a3e':'#3c6a3a');cape(b,w,h,leg,'#284a2a','#3c6a3a',.4)},sh(k,s){const{b,d}=k.ink;b(s*.4,-1.5,0,4.4,2.8,5.4,'#3c6a3a');for(const z of[-1.6,.2,2])d(s*1.5,-2.2,z,2,1.6,1.4,z>1?'#8fc25a':'#6fa84a')}};
  const OUT={ // what each race starts in
    elf(k,w,h){const{b,d}=k.ink;b(0,0,0,w,h,4.6,'#4f9a55');b(0,-.6,0,w+.4,1.8,5,'#2f6b3a');d(0,1.2,0,w+.3,1.3,4.9,BOOT);d(0,1.1,2.5,1.5,1.5,.5,GOLD);d(0,h-1.4,2.2,3,1.4,.6,GOLD);},
    human(k,w,h){const{b,d}=k.ink;b(0,0,0,w,h,4.8,'#4f9a55');d(0,1.2,0,w+.3,1.3,5.1,BOOT);d(0,1.1,2.6,1.5,1.5,.5,GOLD);d(0,h-1.2,2.3,3,1.2,.6,GOLD)},
    barbarian(k,w,h,leg,r,f){const{b,d}=k.ink,SK=r.skin;b(0,-.2,0,w*.77,3.4,5,BOOT);d(0,2,0,w*.81,1.4,5.4,'#7a5236');d(0,1.8,2.8,1.9,1.9,.6,GOLD);d(0,-1.8,2.3,3,2.6,.6,BOOT);b(0,2.6,0,w*.84,h*.5,4.8,SK);b(0,h-3.4,0,w+.4,3.6,5.6,SK);for(const s of[-1,1])d(s*2,h-3,2.8,3,1.6,.4,'#e3a070');if(f)b(0,h-3.3,.2,w*.9,2.6,6,RED)},
    dwarf(k,w,h){const{b,d}=k.ink;b(0,0,0,w,h,6,'#737b85');d(0,.8,0,w+.3,1.4,6.3,BOOT);d(0,.7,3.2,1.8,1.6,.5,GOLD)},
    fox(k,w,h){const{b,d}=k.ink;b(0,-.4,0,w+.4,3.4,5.6,'#4d3080');b(0,1.4,0,w-.4,h-1.2,4.8,'#7b52b8');d(0,2,0,w,1.1,5.2,GOLD);d(0,h-1.3,2.4,2,1.5,.5,GOLD)},
    ghoul(k,w,h){const{b,d}=k.ink,g='#8a8f86';b(0,0,0,w*.8,h*.6,3.6,g);b(0,h*.45,.3,w,h*.55,5,g);for(let i=0;i<3;i++)d(0,h*.5+i*1.1,2.9,w*.66,.5,.3,'#5f645c');b(0,-1.8,0,w*.86,3,4.2,BOOT)},
    zombie(k,w,h){const{b,d}=k.ink,x='#ddd8bd';b(0,0,0,w*.9,h,4.2,'#3b3026');b(-w*.33,0,.1,w*.42,h,4.9,'#4f9a55');b(w*.36,h*.3,-.4,w*.3,h*.7,4.4,'#2f6b3a');for(let i=0;i<4;i++)d(w*.08,1.6+i*1.4,2.2,w*.5,.7,.7,x);d(w*.05,1.4,2.3,.9,h-1.6,.6,x);d(0,0,0,w,1.3,5,BOOT);d(0,0,2.5,1.5,1.5,.5,GOLD)},
    goblin(k,w,h){const{b,d}=k.ink;b(0,-.2,0,w,h+.4,4.6,LE);d(0,0,0,w+.3,1.2,5,L2);d(0,.1,2.4,1.8,1.5,.4,GOLD)}};
  // smaller and bigger versions of what goblins and heroes carry
  Object.assign(WPN,{
    longbow:k=>{k.push(0,0,0,0,0,0,1.42);WPN.bow(k);k.pop()},
    crossbow:k=>{k.box(0,-.6,1.5,1.5,1.6,10,L2);k.box(0,1,1.5,.9,.5,9,'#a8743f');for(const s of[-1,1]){pole(k,[0,.4,6],[s*3.6,.4,5],.6,ST);pole(k,[s*3.6,.4,5],[s*5.4,.4,3],.5,S3);pole(k,[s*5.4,.4,3],[0,.9,0],.16,W,{sides:3})}pole(k,[0,1.5,0],[0,1.5,8],.3,'#dfe6ee',{sides:4})},
    handaxe:k=>{pole(k,[0,-3,0],[0,8.5,0],.65,L2);k.box(0,5,2.1,1.1,4.2,2.6,ST);k.box(0,4.3,3.7,.8,5.6,1.1,S3)},
    club:k=>{pole(k,[0,-2.4,0],[0,4,0],.8,'#8b5a2b');pole(k,[0,3,0],[0,10,0],1.1,'#a3713c');k.tube(0,6,0,1.5,2,4,'#a3713c',{sides:6});for(let i=0;i<4;i++)k.box(Math.cos(i*1.57)*1.9,7.4,Math.sin(i*1.57)*1.9,.9,.9,.9,S3)},
    holy:k=>{pole(k,[0,-7,0],[0,13,0],.75,'#efe6cc');for(const y of[-3,4,10])k.box(0,y,0,1.9,1.1,1.9,GOLD);for(let i=0;i<10;i++){const a=i*.6283,c=a+.6283;pole(k,[Math.cos(a)*3.2,17+Math.sin(a)*3.2,0],[Math.cos(c)*3.2,17+Math.sin(c)*3.2,0],.55,GOLD)}for(let i=0;i<8;i++){const a=i*.785;pole(k,[Math.cos(a)*3.6,17+Math.sin(a)*3.6,0],[Math.cos(a)*5.2,17+Math.sin(a)*5.2,0],.4,'#ffec7a')}k.box(0,15.6,0,2.6,2.6,1.6,'#fff3a8',G_)},
    hexstaff:k=>{pole(k,[0,-6,0],[0,10,0],.7,'#6b431f');k.box(0,10,0,2.4,3.4,2.4,'#7fe0ff',G_);for(const s of[-1,1])pole(k,[0,9,0],[s*2,12,0],.45,'#6b431f')},
    arrow:k=>{pole(k,[0,0,-3],[0,0,8],.28,'#c99a5b',{sides:4});k.push(0,0,8,0,Math.PI/2);k.pile(0,0,0,1.5,0,2.4,'#dfe6ee',0);k.pop();for(const s of[-1,1])k.box(s*.4,-.3,-2.4,.5,.9,2,'#8fe07a')},
    pick:k=>{pole(k,[0,-3,0],[0,5,0],.55,'#8b5a2b');k.box(0,4.4,1,1,1.3,6,ST);k.box(0,4,4,.7,1.2,1.4,S3)}});
  // things people hold indoors
  Object.assign(WPN,{
    mug(k){const{b,d}=k.ink;k.tube(0,-1.6,1.4,1.9,2.1,4.2,'#a8743f',{sides:8});k.tube(0,-.8,1.4,2.15,2.15,.7,'#6b7278',{sides:8});k.tube(0,2.5,1.4,2.2,1.8,1.3,'#fff6dc',{sides:8});b(2.6,-.6,1.4,.8,2.6,.9,'#6b431f')},
    tray(k){const{b,d}=k.ink;k.tube(0,1.2,3,5.2,5.6,.7,'#8f969e',{sides:10});for(const [x,z,c] of[[-2.2,1.6,'#a8743f'],[2,2,'#a8743f'],[.2,5,'#a8743f']]){k.tube(x,1.9,z,1.3,1.4,2.8,c,{sides:7});k.tube(x,4.6,z,1.5,1.2,.9,'#fff6dc',{sides:7})}k.tube(-3,1.9,4.6,1.6,1.9,.7,'#f4ead0',{sides:8});b(-3,2.5,4.6,2,1.2,2,'#c98a3a')},
    lute(k){const{b,d}=k.ink;k.push(2.4,-1.6,2.4,0,0,1.15);k.clump(0,0,0,3.9,['#8a4f24','#b06a30','#d08a44'],0,1.1);k.tube(0,0,2.4,1.1,1.1,.3,INK,{sides:8});b(0,2.6,1.2,1.3,9,1,'#5c3c22');b(0,11,.8,1.9,2.4,1,'#3d2716');d(0,-2.4,3.4,.7,12,.2,'#f4ead0');k.pop()},
    flute(k){const{b,d}=k.ink;k.push(0,1.2,2,0,0,Math.PI/2);k.tube(0,-7,0,.6,.6,13,'#c9963a',{sides:6});for(let i=0;i<4;i++)d(.5,-4+i*2,0,.4,.6,.6,INK);k.pop()},
    fiddle(k){const{b,d}=k.ink;k.push(1.6,2.6,2.2,0,.4,.9);b(0,-2.6,0,3.8,3,1.2,'#a8502c');b(0,.6,0,3.2,2.6,1.2,'#a8502c');b(0,3,.2,1,6.6,.9,'#3d2716');d(0,-1.6,.9,.5,9,.2,'#f4ead0');k.pop()},
    bowstick(k){const{b}=k.ink;k.push(0,0,1.6,0,1.35);b(0,-1,0,.5,12,.5,'#6b431f');b(.6,0,0,.2,10,.3,'#f4ead0');k.pop()},
    drumstick(k){const{b}=k.ink;k.push(0,0,.6,0,.9);b(0,-1,0,.7,8,.7,'#c99a5b');k.clump(0,7.4,0,1.1,['#f4ead0','#f4ead0','#fff'],0,1);k.pop()},
    book(k){const{b,d}=k.ink;k.push(1.6,.4,3,0,-.9);for(const s of[-1,1]){k.push(s*1.9,0,0,0,0,s*.18);b(0,0,0,3.8,5,.6,'#7a2d3a');d(0,.3,.5,3.3,4.4,.5,'#f4ead0');for(let i=0;i<4;i++)d(0,1+i*.9,.8,2.3,.3,.1,'#6b5a44');k.pop()}k.pop()},
    quill(k){const{b}=k.ink;k.push(0,0,1,0,.5,.3);b(0,-1,0,.4,3,.4,'#3d2716');k.pile(0,2,0,1,.3,6,'#fff6e6',0);k.pop()},
    letter(k){const{b,d}=k.ink;k.push(0,0,2.6,0,-.5);b(0,0,0,5,3.6,.5,'#f4ead0');d(0,1.4,.4,1.3,1.3,.4,RED);k.pop()},
    flowerbasket(k){const{b,d}=k.ink;k.tube(0,-5.4,1.6,3,4.6,4,'#a8743f',{sides:9});k.tube(0,-2,1.6,4.9,4.9,.9,'#8a5a34',{sides:9});for(let i=0;i<13;i++){const a=i*2.4,r=1+(i%4)*1.1;k.clump(Math.cos(a)*r,-.4+(i%3)*.9,1.6+Math.sin(a)*r,1.35,[['#e85a6a','#ff8a98','#ffb0b8'],['#f2c21a','#ffd84a','#fff0a0'],['#8f7ae0','#b09cf4','#d2c4ff'],['#4f8a3c','#6fa84a','#8fc25a']][i%4],0,1)}b(0,-1,1.6,.7,6.5,.7,'#8a5a34')},
    breadbasket(k){const{b,d}=k.ink;k.tube(0,-5.4,1.8,3.6,5.2,3.6,'#a8743f',{sides:9});k.tube(0,-2.2,1.8,5.5,5.5,.9,'#8a5a34',{sides:9});for(const [x,z,r] of[[-2,.4,.3],[1.6,1.6,-.4],[-.4,3.8,.1]]){k.push(x,-1.4,z,r,0,0);k.clump(0,1.2,0,2.3,['#a8682c','#d0963c','#f0c478'],0,.8);k.pop()}k.push(2.8,-1,3.4,0,.2,-.4);b(0,0,0,1.4,7,1.4,'#d0963c');k.pop()},
    bell(k){k.tube(0,-1,1,.7,.7,3,'#6b431f',{sides:6});k.tube(0,2,1,2.9,1,3.6,GOLD,{sides:9})},
    ladle(k){const{b}=k.ink;k.push(0,0,1,0,2.3);b(0,-2,0,.7,10,.7,'#8a8f98');k.tube(0,8,0,1.2,1.7,1.6,'#8a8f98',{sides:7});k.pop()}});
  const shieldArt=(k,size,iron)=>{if(size>2){k.push(0,0,0,0,0,0,.95);WPN.tower(k);k.pop();if(iron)for(const s of[-1,1])k.box(s*3.8,-4.6,2,1,12.4,1,GOLD);return}const q=[3.4,4.4,5.5][size];WPN.shield(k,q);if(iron){k.push(0,1,1.9,0,Math.PI/2);k.tube(0,0,0,q*.82,q*.8,.5,ST,{sides:10});k.tube(0,0,0,q*.34,q*.2,1.6,GOLD,{sides:8});k.pop();for(let i=0;i<8;i++)k.box(Math.cos(i*.785)*q*.9,1+Math.sin(i*.785)*q*.9-.4,2.3,.8,.8,.6,GOLD)}};
  const OUTC={elf:'#4f9a55',fox:'#7b52b8',dwarf:ST,barbarian:null},LOWC={elf:BLUE,fox:BLUE,dwarf:S2,barbarian:null};
  // everything about a body that its shape depends on
  const look=new Map();
  function body(race,cls=race,sex='m',tint=0){const id=[race,cls,sex,tint].join('.');let B=look.get(id);if(B)return B;const r={...RACE[race]},f=sex==='f';
    if(race==='human'||race==='zombie')r.hair=(COLOURS.human[tint]||COLOURS.human[0])[0];if(race==='fox'){[r.skin,r.dark]=COLOURS.fox[tint]||COLOURS.fox[0]}
    if(race==='barbarian')cls='barbarian';if(OUTC[cls]!==undefined&&race!=='zombie'){r.top=OUTC[cls]||r.skin;r.low=LOWC[cls]||(race==='fox'?r.skin:SK)}
    const leg=P.leg*(r.legH||1),h=P.tor*(r.torH||1),w=r.tw*P.tw,lw=(race==='barbarian'||race==='dwarf'?3.4:race==='goblin'||race==='ghoul'?2.3:3)*P.lw,aw=r.aw*P.aw;
    B={id,race,cls,r,f,leg,h,w,lw,lx:Math.max(lw*.62,w*.27),al:r.al*P.arm,aw,sx:w/2+aw*.42,S:r.S};look.set(id,B);return B}
  const made=new Set(),part=(key,draw)=>{if(!made.has(key)){made.add(key);Kit3.add(key,k=>{k.ink=pen(k,'bevel');draw(k);for(let i=0;i<k.c.length;i++)k.c[i]=Math.min(1,k.c[i]*1.02)})}return key};
  // gear: {mail, veil, hook, tat, quiver, hat, chest}
  const PART={
    leg:(B,g)=>part(['c~leg',B.id,g.chest,g.boots].join('~'),k=>{const{b,d}=k.ink,A=CHEST[g.chest],low=A?A.low:B.r.low,bare=B.race==='goblin'||B.race==='ghoul',boot=A?A.boot:B.race==='goblin'?INK:B.race==='ghoul'?W:BOOT,y=-B.leg,lw=B.lw;
      b(0,y+B.leg*.34,0,lw-.3,B.leg*.72,lw,low);b(0,y,.5,lw+.2,bare?1.5:1.9,lw+1.3,boot);if(!bare)b(0,y+1.2,0,lw,B.leg*.34,lw+.3,boot);if(B.race==='barbarian'&&!A)d(0,y+B.leg*.42,0,lw+.3,1.1,lw+.5,'#d9c9a0');if(g.boots){b(0,y+.2,.5,lw+.5,2.1,lw+1.6,'#7a4a26');b(0,y+B.leg*.36,0,lw+.5,1,lw+.7,'#e0ab3e');for(const q of[-.9,.9])d(q,y+.2,lw*.5+1.5,.6,.9,1,'#dfe6ee')}}),
    torso:(B,g)=>part(['c~torso',B.id,g.chest,g.veil,g.hook,g.picks,g.tat,g.quiver,g.note].join('~'),k=>{const{b,d}=k.ink,A=CHEST[g.chest],{w,h}=B;
      (A||{draw:OUT[OUT[B.race]&&['goblin','ghoul','zombie'].includes(B.race)?B.race:B.cls]}).draw(k,w,h,B.leg,B.r,B.f);
      if(g.veil){d(0,h-1.6,3,2.2,2.2,.6,GOLD);d(0,h-1.2,3.3,1.1,1.1,.5,'#9ff4ff',G_)}
      if(g.note){k.push(-w*.3,1.2,3.3,0,.06,.16);d(0,-.6,0,2.8,3.6,.4,'#f4ead0');for(let i=0;i<3;i++)d(0,.3+i*.9,.2,1.9,.35,.3,'#8a6a42');k.pop()}
      if(g.hook){k.push(w*.52,.4,-.6,0,0,Math.PI/2);for(const q of[0,.8])k.tube(0,q,0,2.2-q*.5,2.2-q*.5,.7,'#d9b57a',{sides:8});k.pop();for(const s of[-1,0,1])pole(k,[w*.56,-.8,-.6],[w*.62+Math.abs(s)*.2,-3,-.6+s*1.6],.35,S3,{sides:4})}
      if(g.picks)for(const s of[-1,1]){k.push(s*w*.2,2.6,-3.3,0,0,s*.7);b(0,-3,0,.9,8,.9,BOOT);b(0,4.6,0,5,1,1,'#c9d2da');k.pop()}
      if(g.tat)for(const s of[-1,1]){const c=g.tat&1?'#ff6a4a':g.tat&2?'#8fd0ff':'#9dff9a';for(let i=0;i<3;i++)d(s*(1.2+i*1.1),h-2.6-i*.9,2.95,1.1,.7,.3,c,G_*.7)}
      if(g.quiver){k.push(1.6,1.4,-3.3,0,0,-.35);b(0,0,0,2.6,7,2.2,BOOT);d(0,5.6,0,2.9,1,2.5,GOLD);for(const x of[-.7,0,.7]){d(x,6.8,0,.4,2.2,.4,'#c99a5b');d(x,8.2,0,.9,1.4,.3,'#8fe07a')}k.pop()}}),
    head:(B,g)=>part(['c~head',B.id,g.hat].join('~'),k=>{const H=HEAD[g.hat];k.push(0,0,0,0,0,0,P.head*(B.race==='goblin'||B.race==='ghoul'?1.12:1));if(!['fox','goblin','ghoul'].includes(B.race))face.base(k,B.r);if(!['fox','goblin','ghoul','zombie'].includes(B.race))face.eyes(k);face[B.race](k,B.r,H?H.cover:0,B.f);if(H)H.draw(k);k.pop()}),
    tail:B=>part('c~tail~'+B.id,k=>{const c=B.r.skin;k.limb(V(0,0,0),V(.8,-.8,-3.6),1.1,2,c,{sides:7});k.limb(V(.8,-.8,-3.6),V(1.2,2.4,-6.2),2,2.3,c,{sides:7});k.limb(V(1.2,2.4,-6.2),V(.8,6.8,-6.2),2.3,.2,W,{sides:7})}),
    arm:(B,g,s)=>part(['c~arm',B.id,g.chest,g.tat?1:0,s].join('~'),k=>{const{b,d}=k.ink,A=CHEST[g.chest],{al,aw}=B,gh=B.race==='ghoul';
      b(0,-al*.62,0,aw,al*.68,aw+.3,A?A.arm:B.race==='zombie'&&s>0?'#ddd8bd':B.r.top);b(0,-al,0,aw*.92,al*.45,aw+.1,B.race==='zombie'&&s>0?'#ddd8bd':B.r.skin);if(gh)for(const q of[-1,0,1])k.pile(q*.7,-al-1.8,.4,.1,.8,2.2,W,0);
      if(A){b(0,-al*.92,0,aw+.7,al*.4,aw+1,A.glove);A.sh(k,s)}else if(B.cls==='dwarf')b(s*.2,-al*.3,0,aw+1.1,2.4,aw+1.7,S2);else if(B.race==='barbarian'){b(s*.2,-al*.25,0,aw+.5,2.8,aw+1,SK);d(0,-al*.72,0,aw+.3,1.2,aw+.5,BOOT)}
      if(g.tat&&!A)for(let i=0;i<2;i++)d(s*(aw/2+.1),-al*.35-i*1.5,0,.4,.7,aw*.8,'#ff8a5a',G_*.7)}),
    item:(name,a,b_)=>part(['c~it',name,a,b_].join('~'),k=>name==='shield'?shieldArt(k,a,b_):WPN[name](k))};
  // wolves and bats
  const WC=bl=>({D:bl?'#070f11':'#0b0a11',E:bl?'#17383b':'#2a3350',L:bl?'#54ffd8':'#a0f4ff'});
  const WOLF_={
    body:bl=>part('c~wbody~'+bl,k=>{const{b,d}=k.ink,{D,E,L}=WC(bl);b(0,-2,5,7,7.4,9,D);b(0,-1.4,-3,5.8,6,10,D);b(0,-1.8,-8.4,6.2,6.6,6,D);d(0,4.3,-1.6,2.4,1.1,15,E);for(const s of[-1,1])d(s*3.3,2.8,4,.8,1.4,7,E);for(let i=0;i<5;i++){k.push(0,4.3,7-i*3.6,0,-.5);k.pile(0,0,0,1.8,.2,bl?3.6:2.2,bl?L:E,bl?G_:0);k.pop()}
      if(bl)for(const s of[-1,1])for(const[z,y,w]of[[5,1.1,4],[0,1.6,3.4],[-5,.6,3.8],[2.6,-.2,1]])d(s*3.55,y,z,.4,w>2?.8:2.6,w,L,G_)}),
    head:bl=>part('c~whead~'+bl,k=>{const{b,d}=k.ink,{D,E,L}=WC(bl);k.limb(V(0,-1,-1),V(0,4.6,4),3.3,2.7,D,{sides:7});b(0,3,5.4,5.6,5.2,5.6,D);b(0,3.6,9.4,3,2.1,5,D);b(0,2.5,8.8,2.4,1,4,'#2a1a20');d(0,5.5,9.2,2,.6,4.6,E);d(0,4.8,11.9,1.5,1.1,.7,INK);for(const s of[-1,1]){d(s*1.9,6,7.9,1.3,1,1,L,G_);d(s*1,2.8,11,.5,1,.5,W);k.push(s*1.8,7.6,4.4,0,-.15,-s*.14);k.pile(0,0,0,2.2,.3,4.4,D,0);k.pile(0,.2,.5,1.2,.2,3,E,0);k.pop()}}),
    tail:bl=>part('c~wtail~'+bl,k=>{const{D,E}=WC(bl);k.limb(V(0,0,0),V(0,-.6,-5),1.5,2.3,D,{sides:7});k.limb(V(0,-.6,-5),V(0,-2.4,-11),2.3,.2,E,{sides:7})}),
    leg:(bl,hind)=>part('c~wleg~'+bl+hind,k=>{const{b,d}=k.ink,{D,E}=WC(bl),q=hind?1.8:0;k.limb(V(0,1,0),V(0,-5,q),hind?2.3:1.8,1.2,D,{sides:6});k.limb(V(0,-5,q),V(0,-9.4,q*.2),1.2,.95,D,{sides:6});b(0,-10.6,.8,2.5,1.6,3.6,D);d(0,-10.4,2.6,2.2,.7,.6,E)}),
    bat:()=>part('c~bat',k=>{const{b,d}=k.ink;b(0,-2.4,0,4.4,5,4,'#3a2b55');b(0,.8,1.4,4.6,3.8,3.8,'#4b3970');for(const s of[-1,1]){k.pile(s*1.5,4.2,1.2,1.6,.2,2.6,'#3a2b55',0);d(s*1.1,2.4,3.3,1,1,.4,'#ff5c4d',G_);d(s*.7,1,3.3,.5,1,.4,W)}}),
    wing:s=>part('c~wing'+s,k=>{const c='#7a5ca8',e='#52407a',q=(a,b,c_,col)=>{k.tri(a,b,c_,O,O,O,col,0);k.tri(a,c_,b,O,O,O,col,0)};q(V(0,1,1.4),V(s*6,2.6,1),V(0,-1,-2.6),c);q(V(s*6,2.6,1),V(s*5,-.4,-3.6),V(0,-1,-2.6),c);q(V(s*6,2.6,1),V(s*11,.6,-.6),V(s*5,-.4,-3.6),e);q(V(s*11,.6,-.6),V(s*9,-.8,-3.4),V(s*5,-.4,-3.6),e)})};
  return{body,PART,WOLF_,P,HEAD,CHEST}})();

// ---- moving the joints ----
// put(key, matrix, fade) hands one piece to the renderer. fade: below 1 see-through, 2 white flash, 3 frozen blue.
var Act3=(()=>{const M4=THREE.Matrix4,E=new THREE.Euler(),Q=new THREE.Quaternion(),Vc=new THREE.Vector3(),Sc=new THREE.Vector3(),{PART,WOLF_}=Chars3,mem=new WeakMap();
  const mx=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s)=>new M4().compose(Vc.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),Sc.set(s,sy,s)),lerp=(a,b,k)=>a+(b-a)*k,cl=v=>Math.max(0,Math.min(1,v)),ease=k=>1-(1-cl(k))**3;
  // how far something has walked and which way it is turned, remembered between frames
  function gait(e,x,y,ry,dt){let m=mem.get(e);if(!m)mem.set(e,m={x,y,ry,ph:Math.random()*6,mv:0});const d=Math.hypot(x-m.x,y-m.y),v=dt>0?d/dt:0;m.x=x;m.y=y;if(d<60)m.ph+=d*.13;m.mv+=((v>12?Math.min(1,v/95):0)-m.mv)*Math.min(1,dt*12);
    let a=ry-m.ry;a=Math.atan2(Math.sin(a),Math.cos(a));m.ry+=a*Math.min(1,dt*16);return m}
  const RAISE=1.14;   // a little extra height makes up for looking down on them
  // o: {x,y,z,ry,dt,t,main,off,offArg,atk:{kind,t,rel,dur},cr,gd,dead,climb,sit,fade,gear,idle}
  function person(put,e,B,o){const g=o.gear||{},m=gait(e,o.x,o.y,o.ry,o.dt),t=o.t,fade=o.fade??1,sn=Math.sin(m.ph),mv=o.sit||o.climb?0:m.mv,cr=o.cr||0,sit=o.sit?1:0,two=['greatsword','maul','axe'].includes(o.main),bow=o.main==='bow'||o.main==='longbow';
    let root=mx(o.x,o.z||0,o.y,0,m.ry,0,B.S,B.S*RAISE);if(o.dead)root.multiply(mx(0,2.6,-6,-1.5,0,.12));
    const breathe=Math.sin(t*2.2+B.leg+o.x*.1)*.02,hipY=B.leg*(1-cr*.36-sit*.72)+Math.abs(Math.cos(m.ph))*.55*mv;
    let tw=sn*.12*mv,lean=.06*mv+cr*.34+(B.race==='ghoul'?.42:B.race==='goblin'?.12:B.race==='zombie'?.1:0),nod=-lean*.75+breathe,
      R_={x:.08-sn*.5*mv,y:0,z:-.12},L_={x:.08+sn*.5*mv,y:0,z:.12},fr=.04,fl=0,iy=null,show=false,rollR=0;
    if(o.main&&!bow){R_.x=.5-sn*.16*mv+breathe;fr=two?-.12:.06}if(two){L_.x=.45+breathe;L_.z=-.12}
    if(bow){L_.x=.42+sn*.1*mv;fl=.15}if(o.main==='crossbow'){R_.x=1.05;fr=0}
    if(o.off){L_.x=.72+sn*.1*mv}
    if(B.race==='ghoul'&&!o.atk){R_.x=.75+sn*.35;L_.x=.75-sn*.35}if(B.race==='zombie'&&!o.atk){R_.x=1.25+Math.sin(t*2)*.1;L_.x=1.05+Math.cos(t*1.7)*.12;R_.z=.05;L_.z=-.05;tw+=sn*.1*mv}
    const A=o.atk;if(A){const w=ease(A.t/A.rel),after=A.t-A.rel,hit=after>=0,back=cl((after-.14)/Math.max(.05,A.dur-A.rel-.14)),q=ease(after/.1),K=A.kind,blend=(a,b)=>lerp(a,b,back);
      if(K==='cleave'||K==='slash'||K==='hammer'||K==='dual'||K==='claw'){const big=K==='cleave'?1:.8;
        if(!hit){R_.x=lerp(R_.x,2.5*big,w);fr=lerp(fr,-.95,w);tw=lerp(tw,-.75*big,w);lean-=.14*w}else{R_.x=blend(lerp(2.5*big,.95,q),.5);fr=blend(lerp(-.95,1.75,q),.05);tw=blend(lerp(-.75*big,.7*big,q),0);lean+=.26*(1-back)*q}
        if(two){L_.x=R_.x*.92;L_.z=-.34}
        if(K==='dual'){L_.x=hit?blend(lerp(2.3,.8,ease((after-.03)/.1)),.5):lerp(.5,2.3,w);fl=hit?blend(lerp(-.9,1.7,ease((after-.03)/.1)),.05):lerp(.05,-.9,w)}
        if(K==='claw'){L_.x=R_.x*.85}}
      else if(K==='thrust'){if(!hit){R_.x=lerp(R_.x,.35,w);R_.y=0;fr=lerp(fr,1.5,w);tw=lerp(tw,-.6,w)}else{const z=after<.09?ease(after/.08):1-back;R_.x=lerp(.5,1.52,z);fr=lerp(.1,1.56,Math.max(z,1-back));tw=.5*z;lean+=.22*z}}
      else if(K==='arrow'&&bow){const z=hit?1-back:w;tw=-.85*z;L_={x:lerp(.42,1.52,z),y:.85*z,z:.04};fl=lerp(.15,0,z);R_={x:lerp(.1,1.45,z),y:hit?.5:.95*z,z:hit?-.5*z:0};show=!hit&&w>.25;iy=0;nod+=0}
      else if(K==='arrow'){const kick=hit?(1-cl(after/.16))*.3:0;R_.x=1.5+kick;fr=-kick}
      else if(K==='orb'){if(!hit){R_.x=lerp(.5,2.1,w);fr=lerp(.06,-.35,w);L_.x=lerp(L_.x,1.1,w);lean-=.08*w}else{R_.x=blend(1.5,.5);fr=blend(.75,.06);L_.x=blend(1.3,.1);lean+=.2*(1-back)}}}
    if(o.gd){L_.x=lerp(L_.x,1.5,o.gd);L_.y=lerp(L_.y,-.5,o.gd);R_.x=lerp(R_.x,-.2,o.gd)}
    if(o.climb){const c=Math.sin(t*9);R_={x:2.5+c*.5,y:0,z:-.1};L_={x:2.5-c*.5,y:0,z:.1};lean=.05;nod=-.35;fr=.6;fl=.6}
    if(sit&&!A){R_.x=.9;L_.x=.9}if(o.dead){R_={x:-.2,y:0,z:-.9};L_={x:.1,y:0,z:.8};lean=0;nod=0;tw=0}
    if(o.pose){const p=o.pose;if(p.R){R_={x:p.R[0],y:p.R[1],z:p.R[2]};if(p.R[3]!==undefined)fr=p.R[3]}if(p.L){L_={x:p.L[0],y:p.L[1],z:p.L[2]};if(p.L[3]!==undefined)fl=p.L[3]}lean+=p.lean||0;nod+=p.nod||0;tw+=p.tw||0}
    for(const s of[-1,1]){const k=s<0?sn:-sn,c=o.climb?Math.sin(t*9)*s*.7+.4:0;put(PART.leg(B,g),root.clone().multiply(mx(s*B.lx,hipY,0,sit?-1.42:-(k*.72*mv)-c-cr*(s<0?.5:-.35),0,sit?s*.12:o.dead?s*.12:0,1,1-cr*.3)),fade)}
    const waist=root.clone().multiply(mx(0,hipY,0,lean,tw));put(PART.torso(B,g),waist.clone().multiply(mx(0,0,0,0,0,0,1+breathe*.5)),fade);
    if(B.race==='fox')put(PART.tail(B),waist.clone().multiply(mx(0,.8,-2.2,0,Math.sin(t*2.6+m.ph)*(.22+mv*.2))),fade);
    put(PART.head(B,g),waist.clone().multiply(mx(0,B.h,B.race==='ghoul'?1.4:0,nod,-tw*.8)),fade);
    let tip=null;for(const s of[-1,1]){const a=s<0?R_:L_,arm=waist.clone().multiply(mx(s*B.sx,B.h-.5,0,-a.x,a.y,a.z*-1*s*s));put(PART.arm(B,g,s),arm,fade);
      const name=s<0?(bow?null:o.main):bow?o.main:K2(o)?o.main==='twinsword'?'sword':o.main==='daggers'?'dagger':'handaxe':o.off;if(!name||o.dead)continue;
      const it=name==='twinsword'?'sword':name==='twinaxe'?'handaxe':name==='daggers'?'dagger':name,hand=Vc.set(0,-B.al+.7,.5).applyMatrix4(arm),hx=hand.x,hy=hand.y,hz=hand.z,long=['spear','staff','holy','hexstaff'].includes(it)?(B.race==='dwarf'||B.race==='fox'?.84:1):B.race==='goblin'?.8:it==='axe'?.88:1;
      const item=mx(hx,hy,hz,0,m.ry).multiply(mx(0,0,0,0,iy??(s<0||bow?tw:o.off==='shield'?(o.gd?0:.25):tw))).multiply(mx(0,0,0,s<0?fr:fl,0,0,B.S*long,B.S*long*RAISE));
      put(it==='shield'?PART.item('shield',o.offArg||0,o.iron?1:0):PART.item(it),item,fade);
      if(it==='staff'||it==='holy'||it==='hexstaff')tip=new THREE.Vector3(0,it==='staff'?17:12,0).applyMatrix4(item);
      if(bow&&show)put(PART.item('arrow'),item.clone().multiply(mx(0,0,-1.5)),fade)}
    return tip}
  const K2=o=>o.main==='twinaxe'||o.main==='twinsword'||o.main==='daggers';
  function wolf(put,f,o){const bl=f.type==='blight'?1:0,st=f.st||0,stalk=!bl,m=gait(f,o.x,o.y,o.ry,o.dt),t=o.t,run=stalk&&st===2,ready=st===1,mv=m.mv,ph=m.ph*(run?1.1:1.25),low=ready?(stalk?3.4:2.2):0,S=2,shakeX=bl&&ready?Math.sin(t*60)*.35:0;
    const gal=run?Math.sin(t*16)*.16:0,root=mx(o.x,(run?7:0)+(o.z||0),o.y,0,m.ry,0,S,S*1.16),bodyY=10.6-low+Math.abs(Math.sin(ph))*.5*mv,body=root.clone().multiply(mx(shakeX,bodyY,0,gal+(ready?.14:0)));
    put(WOLF_.body(bl),body,o.fade);put(WOLF_.head(bl),body.clone().multiply(mx(0,2.4,8,(ready?.32:run?.22:bl&&st===2?-.28:.02+Math.sin(t*1.6+f.id)*.05),mv<.2&&!st?Math.sin(t*.7+f.id)*.35:0)),o.fade);
    put(WOLF_.tail(bl),body.clone().multiply(mx(0,2.2,-10.6,run?.35:ready?.5:.05,Math.sin(t*3+f.id)*(.25+mv*.15))),o.fade);
    [[-2.3,6.8,0,0],[2.3,6.8,0,Math.PI],[-2.2,-8,1,Math.PI],[2.2,-8,1,0]].forEach(([x,z,h,p])=>{const a=run?(h?.95:-1.05)+Math.sin(t*16+p*.25)*.35:Math.sin(ph+p)*.6*mv+(ready?(h?-.25:.3):0);put(WOLF_.leg(bl,h),root.clone().multiply(mx(x+shakeX,bodyY,z,-a*(h?-1:1)*(run?-1:1),0,0,1,run?.95:Math.max(.5,bodyY/10.6))),o.fade)})}
  function bat(put,f,o){const fl=Math.sin(o.t*20+f.id)*.75,root=mx(o.x,o.z,o.y,.15,gait(f,o.x,o.y,o.ry,o.dt).ry,0,2);put(WOLF_.bat(),root,o.fade);for(const s of[-1,1])put(WOLF_.wing(s),root.clone().multiply(mx(s*1.8,1,0,0,0,s*fl)),o.fade)}
  return{person,wolf,bat}})();
