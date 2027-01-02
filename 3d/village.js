"use strict";
// ---- Ruin Runner village: houses put together from the "Modular Village" pieces, recoloured for each people ----
// VILLAGE holds the pieces (quantised). One unit of the pack = one tile (32 game pixels). Pieces face +x in the pack; here the front of a house is +z.
// To change a people's houses edit FOLK. A house: Kit3 key 'hs~folk~width~depth~floors~variant'.
const VILLAGE=/*PIECES*/;
{const made=new Map(),T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),U=32,UVZ=[0,0];
function piece(n){let p=made.get(n);if(p)return p;const [nv,nt,b]=VILLAGE.p[n],s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const d=new DataView(u.buffer),v=[],t=[];
  for(let i=0;i<nv;i++)v.push(V(d.getInt16(i*6,true)/200,d.getInt16(i*6+2,true)/200,d.getInt16(i*6+4,true)/200));for(let i=0,o=nv*6;i<nt;i++,o+=7)t.push([d.getUint8(o),d.getUint16(o+1,true),d.getUint16(o+3,true),d.getUint16(o+5,true)]);made.set(n,p=[v,t]);return p}
const MAT=Object.keys(VILLAGE.mats),GLOWS={Window:.5,Candlelight:.5};
const Kit=Kit3.Kit;
// put one piece down: position in units, turned ry, mirrored along z if flip, s scale; pal swaps colours by material name
Kit.prototype.piece=function(n,x,y,z,ry=0,pal={},s=1,flip=false,rx=0,rz=0){const [v,t]=piece(n);this.push(x*U,y*U,z*U,ry,rx,rz,s*U);if(flip)this.m.multiply(new T3.Matrix4().makeScale(1,1,-1));
  for(const [m,a,b,c] of t){const k=MAT[m],col=pal[k]||VILLAGE.mats[k];flip?this.tri(v[a],v[c],v[b],UVZ,UVZ,UVZ,col,GLOWS[k]||0):this.tri(v[a],v[b],v[c],UVZ,UVZ,UVZ,col,GLOWS[k]||0)}this.pop();return this};
const H=-Math.PI/2;   // turns +x to +z: the front
// colours and habits of each people. wall: stucco / stone foot; roof: Straight, Concave or Convex
const FOLK={
  human:{roof:'Straight',win:'Stucco_Window_Double_Narrow',pal:{Stucco:'#efe0c4',Red_Roof:'#b04a36',Dark_Red_Roof:'#8a3426',Window:'#ffd97a'},foot:1,brace:1,chim:1},
  elf:{roof:'Concave',win:'Stucco_Window_Rounded_Narrow',pal:{Stucco:'#e3ecd2',Red_Roof:'#6ea34a',Dark_Red_Roof:'#4c7d38',Wood_Darker:'#8a6a42',Wood_Dark:'#a9855a',Window:'#d6ffb0'},foot:0,brace:0,vine:1},
  dwarf:{roof:'Straight',win:'Stucco_Window_Single_Narrow',pal:{Stucco:'#7f858e',Red_Roof:'#4d5661',Dark_Red_Roof:'#39414b',Wood_Darker:'#54402f',Window:'#ffb04a',Stone_Brit_Gray:'#6a717b',Stone_Brit_Gray_Light:'#868e99',Stone_Bri_Gray_Lighter:'#a7aeb8'},foot:2,brace:0,chim:2},
  barbarian:{roof:'Convex',win:'Stucco_Window_Single_Narrow',pal:{Stucco:'#7d5a3a',Red_Roof:'#a98a52',Dark_Red_Roof:'#86693a',Wood_Darker:'#4a3322',Wood_Dark:'#5f4430',Window:'#ff9a3c'},foot:0,brace:0,logs:1,horns:1},
  fox:{roof:'Convex',win:'Stucco_Window_Rounded_Narrow',pal:{Stucco:'#e9b878',Red_Roof:'#d08a2c',Dark_Red_Roof:'#a8661c',Wood_Darker:'#6b452a',Window:'#fff0a0'},foot:0,brace:1,chim:0},
  shop:{roof:'Straight',win:'Stucco_Window_Double_Narrow',pal:{Stucco:'#e6dcc8',Red_Roof:'#47699c',Dark_Red_Roof:'#324d78',Window:'#ffd97a'},foot:1,brace:1,chim:1},
  pub:{roof:'Straight',win:'Stucco_Window_Double_Narrow',pal:{Stucco:'#e0c79c',Red_Roof:'#9a3b2c',Dark_Red_Roof:'#742a20',Window:'#ffc14a'},foot:1,brace:1,chim:1}};
Kit3.FOLK=FOLK;
// every people has a few roof and wall shades, so no street looks stamped
const SHADES={human:[['#b04a36','#8a3426','#efe0c4'],['#a8533a','#843e28','#f2e7d2'],['#8f4a5a','#6e3544','#eddcc8'],['#b5673a','#8f4c28','#f4ead2']],elf:[['#6ea34a','#4c7d38','#e3ecd2'],['#4f9a72','#357556','#eaf2dc'],['#8fae4c','#6c8a36','#e6efd0'],['#5b8f9a','#416f7a','#e9f0e4']],
  dwarf:[['#4d5661','#39414b','#7f858e'],['#5a4f5e','#433a47','#8a8690'],['#48606a','#344851','#7d878c'],['#64564a','#4a3f35','#8b857c']],barbarian:[['#a98a52','#86693a','#7d5a3a'],['#9a7a48','#775b34','#6f4f34'],['#8f5a3c','#6e432c','#84603f'],['#b59a62','#917a48','#755436']],
  fox:[['#d08a2c','#a8661c','#e9b878'],['#c9662e','#a04c20','#f0cf96'],['#d9a63a','#b08226','#e6b07a'],['#b8563a','#914028','#efc88c']],shop:[['#47699c','#324d78','#e6dcc8'],['#7a4f96','#5c3a73','#ece2d0'],['#3f8a86','#2c6865','#eee6d2'],['#b04a5e','#873546','#f0e4d0']],pub:[['#9a3b2c','#742a20','#e0c79c']]};
function houseKit(k,folk,w,d,f,v){const F=FOLK[folk],sh=SHADES[folk][v%SHADES[folk].length],pal={...F.pal,Red_Roof:sh[0],Dark_Red_Roof:sh[1],Stucco:sh[2]},wall=pal.Stucco,dark=pal.Wood_Darker||'#625040',h=f*2-(folk==='dwarf'&&f===1?.4:0),z1=0,zc=-d/2,r=i=>k.rnd();
  const bx=(x,y,z,a,b,c,col,skin=0)=>k.box(x*U,y*U,z*U,a*U,b*U,c*U,col,skin);
  bx(0,0,zc,w-.04,h,d-.04,wall,F.logs?2:0);
  // corner posts, beams between floors
  for(const x of[-w/2,w/2])for(const z of[z1,-d])bx(x,0,z,.2,h,.2,dark,2);for(let j=1;j<=f;j++){const y=Math.min(h-.08,j*2-.1);for(const z of[z1,-d])bx(0,y,z,w+.1,.16,.16,dark,2);for(const x of[-w/2,w/2])bx(x,y,zc,.16,.16,d+.1,dark,2)}
  if(F.logs)for(let y=.25;y<h;y+=.5)for(const z of[z1+.02,-d-.02])bx(0,y,z,w+.3,.12,.14,y%1<.5?'#8d6845':'#6b4c31',2);
  // stone foot
  if(F.foot)for(let j=0;j<(F.foot>1?h:1);j++){for(let i=0;i<w;i++)if(!(j<2&&i===door(w)))k.piece(['Stone_Wall_1','Stone_Wall_3','Stone_Wall_4'][(i+j+v)%3],i-w/2+.5,j,z1-.46,-H,pal);for(let i=0;i<d;i++){k.piece(['Stone_Wall_3','Stone_Wall_4','Stone_Wall_1'][(i+j)%3],-w/2+.46,j,-i-.5,0,pal);k.piece(['Stone_Wall_4','Stone_Wall_1','Stone_Wall_3'][(i+j)%3],w/2-.46,j,-i-.5,Math.PI,pal)}}
  // door and windows along the front
  const D=door(w),dx=D-w/2+.5;bx(dx,0,z1+.03,.98,1.62,.1,dark,2);k.piece(v%2?'Wall_Prop_Door_Ornate':'Wall_Prop_Door_Simple',dx,0,z1-.34,H,pal,1.05);bx(dx,0,z1+.3,1.3,.12,.6,'#9a948a',1);
  for(let j=0;j<f;j++)for(let i=0;i<w;i++){if(!j&&i===D)continue;if(w>3&&(i+j+v)%2&&j===0&&i!==D+1)continue;k.piece(F.win,i-w/2+.5,j*2+.62+(folk==='dwarf'?-.1:0),z1-(F.foot>1?.4:.49),H,pal,.96)}
  for(let j=0;j<f;j++)for(let i=0;i<w;i++)if((i+j+v)%2||j&&w<5)k.piece(F.win,i-w/2+.5,j*2+.62,-d+(F.foot>1?.4:.49),-H,pal,.96);
  if(folk==='shop'){const c=['#c8413a','#3f6fb0','#4f9a55','#d9a032','#7a4f96'][v%5];for(let i=0;i<w*2;i++){k.push((i-w+.5)*16,70,6,0,.5);k.box(0,0,12,16,2,34,i%2?'#f4ead0':c,0);k.box(0,-6,28,16,7,1.6,i%2?'#f4ead0':c,0);k.pop()}for(const s of[-1,1])k.box(s*(w/2-.1)*U,0,30,3,52,3,dark,2)}
  for(let j=0;j<f;j++)for(const s of[-1,1])k.piece(F.win,s*(w/2-(F.foot>1?.4:.49)),j*2+.62,zc,s>0?0:Math.PI,pal,.96);
  if(F.brace)for(let i=0;i<w;i++)if((i+v)%2===0&&f>1)k.piece('Stucco_Prop_Support_Angled_Large',i-w/2+.5,2,z1-.44,-H,pal,.82);
  // roof: two slopes that meet over the middle, stepped one tile a course
  const n=Math.max(1,Math.round(d/2)),st=F.roof==='Straight'?1.0:.57,R='Roof_'+F.roof+'_Side',sc=d/2/n;
  for(let j=0;j<n;j++){const y=h+j*st*sc*1.0;if(j)bx(0,h,zc,w-.06,j*st*sc,d-2*j*sc-.02,wall,F.logs?2:0);
    for(let i=0;i<w;i++)for(const s of[0,1]){const e0=i===0,e1=i===w-1,edge=e0||e1,name=R+(j===0?'_Eave':'')+(edge?'_Edge':''),x=i-w/2+.5,z=s?-d+(j+.5)*sc:-(j+.5)*sc;   // the edge pieces overhang on one side, so mirror them for the other gable
      const flip=edge&&(s?e1:e0);k.piece(name,x,y,z,s?-H:H,pal,1,s?!flip:flip)}}
  const top=h+(n-1)*st*sc+(F.roof==='Straight'?1.06:.6);bx(0,top-.02,zc,w+.5,.2,.26,dark,2);
  if(F.horns)for(const s of[-1,1]){k.push(s*(w/2+.35)*U,(top+.05)*U,zc*U,0,0,-s*.5);k.pile(0,0,0,5,1,26,'#e8dfc6',0);k.pop();k.push(s*(w/2+.35)*U,(top+.05)*U,zc*U,0,.7*s,-s*.2);k.pile(0,0,0,5,1,22,'#e8dfc6',0);k.pop()}
  if(F.chim)k.piece('Roof_Prop_Chimney_Stone',w/2-1.1,h+.35,zc+(F.chim>1?0:.7),0,pal,F.chim>1?1.5:1.1);
  if(F.vine)for(let i=0;i<9;i++){const x=(k.rnd()-.5)*w*.95,y=k.rnd()*h;k.clump(x*U,y*U+6,(z1+.06)*U,4+k.rnd()*5,['#3f6e2c','#588a3c','#7bb04c','#f0a6c8'],10)}
  k.piece('Wall_Prop_Lamp',dx+(D>=w-1?-.85:.85),1.0,z1+.42,H,{},.8)}
const door=w=>w>>1;
Kit3.door=w=>door(w)-w/2+.5;
const old=Kit3.get;Kit3.get=key=>{if(!key.startsWith('hs~'))return old(key);const [,folk,w,d,f,v]=key.split('~');Kit3.add(key,k=>houseKit(k,folk,+w,+d,+f,+v));return old(key)};
// ---- single things ----
const one=(key,n,s=1,ry=0,pal={})=>Kit3.add(key,k=>k.piece(n,0,0,0,ry,pal,s));
one('vbarrel','Prop_Barrel_1',1.25);one('vbarrel2','Prop_Barrel_2',1.25);one('vcrate','Prop_Crate_1',.8);one('vhay','Prop_Hay_1',1.2);one('vhaycart','Prop_Cart_1_Hay',1);one('vcart','Prop_Cart_1_Barrels',1);one('vwell','Prop_Well_1',1.3);one('vboat','Prop_Boat_1',1.1);one('vlamp','Prop_Lamp_Street',1.5,H);one('vwheel','Waterwheel_1',.62);
Kit3.add('vsails',k=>k.piece('Wall_Prop_Windmill_1',0,0,0,H,{Canvas:'#f3ecd8'},.62));
Kit3.add('vfence',k=>k.piece('Wood_Railing_Straight',0,.1,-.5,0,{},1));
Kit3.add('vmill',k=>{const p=FOLK.fox.pal;k.pile(0,0,-48,92,66,110,'#e9c48c',0);for(let i=0;i<4;i++)k.pile(0,i*30,-48,93-i*6.9,91-i*6.9,4,'#6b452a',2);k.pile(0,0,-48,98,94,22,'#a5a397',1);k.pile(0,110,-48,82,8,44,'#a8661c',3);k.push(0,0,0);k.box(0,0,0,26,46,4,'#4a2f1c',2);k.box(0,0,2,20,42,3,'#846b55',2);for(const y of[62])k.box(0,y,-4,16,18,4,'#ffe28a',.5);k.pop();k.box(0,92,-8,8,8,22,'#4a2f1c',2)});
// the archmage's tower: stone drum, balcony, pointed blue roof, floating stones
Kit3.add('vtower',k=>{const S='#7480a6',L='#96a2c6',D='#525c7c',B='#2f4f9c',G='#f2c21a',W='#a8e8ff',Z=-128,o={sides:12,skin:1};
  const ring=(y,r,n,f)=>{for(let i=0;i<n;i++){const a=i/n*6.2832;f(Math.sin(a)*r,y,Z+Math.cos(a)*r,a)}},win=(y,r,n,w=12,h=26)=>ring(y,r,n,(x,y_,z,a)=>{k.push(x,y_,z,a);k.box(0,-3,0,w+8,h+10,5,D,1);k.box(0,0,2,w,h,4,W,.5);k.box(0,h*.5,3.4,w,1.6,2.4,D,0);k.pop()}),cone=(x,y,z,r,h,c)=>{k.tube(x,y-5,z,r+5,r+3,6,G,{sides:12});k.tube(x,y,z,r+2,r*.45,h*.45,c,{sides:12,skin:3});k.tube(x,y+h*.45,z,r*.45,1,h*.55,c,{sides:12,skin:3});k.clump(x,y+h+4,z,5,[G,'#ffec7a','#fff6cf'],0,1)};
  k.tube(0,0,Z,132,126,16,D,o);k.tube(0,16,Z,122,112,16,L,o);k.tube(0,32,Z,104,86,230,S,o);for(let i=0;i<4;i++)k.tube(0,78+i*46,Z,103-i*3.5,102-i*3.5,5,L,{sides:12});
  ring(0,100,8,(x,y,z,a)=>{if(Math.abs(x)<30&&z>Z)return;k.push(x,y,z,a);k.pile(0,14,4,30,16,130,D,1);k.pile(0,144,1,16,4,22,B,3);k.pop()});
  win(96,97,8);win(150,93,8);win(206,90,8);
  // the balcony with its battlements, and the study above it
  k.tube(0,262,Z,88,118,24,L,o);k.tube(0,286,Z,118,118,8,D,o);ring(294,110,18,(x,y,z,a)=>{k.push(x,y,z,a);k.box(0,0,0,18,16,9,L,1);k.pop()});
  k.tube(0,294,Z,78,70,128,S,o);win(318,74,8,16,58);k.tube(0,418,Z,72,92,16,L,o);cone(0,436,Z,92,250,B);ring(470,66,6,(x,y,z,a)=>{k.push(x,y,z,a);k.box(0,0,0,20,24,16,S,1);k.pile(0,24,0,26,2,22,B,3);k.box(0,4,7,9,14,4,W,.5);k.pop()});
  // four little towers that hang off the sides
  for(const [a,y,h] of[[.85,196,96],[-.85,232,120],[2.3,214,110],[-2.3,180,90]]){const x=Math.sin(a)*104,z=Z+Math.cos(a)*104;k.tube(x,y-46,z,4,30,46,D,{sides:10,skin:1});k.tube(x,y,z,30,27,h,S,{sides:10,skin:1});k.tube(x,y+h-4,z,27,36,8,L,{sides:10});cone(x,y+h+4,z,32,92,'#5a3f9c');for(const b of[a-.7,a+.7]){k.push(x+Math.sin(b)*27,y+h*.45,z+Math.cos(b)*27,b);k.box(0,0,1,9,20,4,W,.5);k.pop()}}
  // steps, door and the sign of the star over it
  for(let i=0;i<4;i++)k.box(0,i*5,2-i*6,96-i*10,5,14,i%2?L:'#aab4d2',1);k.box(0,16,-14,76,92,26,D,1);k.pile(0,108,-14,84,10,34,B,3);k.box(0,18,0,46,74,6,'#3a2c52',2);k.box(0,18,3.5,2,74,2,G,0);for(const s_ of[-1,1]){k.tube(s_*34,20,4,7,6,80,L,{sides:8,skin:1});k.box(s_*34,100,4,18,6,18,G,0);k.clump(s_*34,113,4,8,['#4aa9d6','#8fe8ff','#ffffff'],0,1);k.box(s_*12,50,3.4,5,5,3,G,0)}
  for(let i=0;i<6;i++){k.push(0,122,4,0,0,i*Math.PI/3);k.pile(0,2,0,5,1,13,'#8ff0ff',.5);k.pop()}
  for(const [x,y,c] of[[-58,150,'#5a3f9c'],[58,150,'#5a3f9c']]){k.box(x,y-60,-46,20,62,2,c,0);k.box(x,y-62,-46,20,4,3,G,0);k.box(x,y-36,-44.4,8,12,1,G,0)}});
// ---- the capital: guild hall, gates, walls, bridges ----
// a banner that hangs on a wall
const hang=(k,x,y,z,w,h,c,g='#f2c21a')=>{k.box(x,y-h,z,w,h,2,c,0);k.box(x,y,z,w+6,4,4,'#4a2f1c',2);k.box(x,y-h,z+.4,w,4,2.2,g,0);k.push(x,y-h*.52,z+1.6,0,0,Math.PI/4);k.box(0,-w*.22,0,w*.44,w*.44,1,g,0);k.pop();k.box(x,y-h*.52-w*.12,z+2.4,w*.2,w*.24,1,c,0)};
const TUR=(k,x,z,r,h,wall,roof,trim='#f2c21a',flag)=>{k.tube(x,0,z,r+5,r+2,18,'#77736a',{sides:10,skin:1});k.tube(x,18,z,r,r-2,h-18,wall,{sides:10,skin:1});for(let y=60;y<h-20;y+=58)k.tube(x,y,z,r+1.5,r+1.5,5,'#b9b3a2',{sides:10});k.tube(x,h,z,r-2,r+8,12,'#b9b3a2',{sides:10,skin:1});k.tube(x,h+12,z,r+8,r+8,5,'#77736a',{sides:10});for(let i=0;i<8;i++){const a=i*.7854;k.box(x+Math.sin(a)*(r+4),h+17,z+Math.cos(a)*(r+4),8,9,8,'#b9b3a2',1)}
  if(roof){k.tube(x,h+17,z,r+1,r*.45,r*1.1,roof,{sides:10,skin:3});k.tube(x,h+17+r*1.1,z,r*.45,.8,r*1.7,roof,{sides:10,skin:3});k.tube(x,h+14+r*2.8,z,1.2,1.2,26,trim,{sides:5});if(flag)k.box(x+11,h+26+r*2.8,z,20,11,1,flag,0)}
  for(let y=70;y<h-10;y+=52)for(const a of[0,1.57,3.14,-1.57]){k.push(x+Math.sin(a)*(r-1),y,z+Math.cos(a)*(r-1),a);k.box(0,-2,0,11,24,3,'#5c584f',1);k.box(0,0,1.4,7,18,3,'#ffd97a',.5);k.pop()}};
Kit3.add('ghall',k=>{const at=(x,z,ry,f)=>{k.push(x*U,0,z*U,ry);f();k.pop()},R='#9a3b2c';
  k.box(0,0,-4*U,18.2*U,10,8.3*U,'#8f8a7d',1);
  // the great nave runs front to back, with a wing on either side
  at(0,-.15,0,()=>houseKit(k,'pub',8,8,4,0));at(-6,-.5,0,()=>houseKit(k,'pub',4,7,2,0));at(6,-.5,0,()=>houseKit(k,'pub',4,7,2,0));
  for(const x of[-8.2,8.2])for(const z of[-.6,-7.4])TUR(k,x*U,z*U,30,230,'#a39d8f',R,'#f2c21a','#d8432f');for(const x of[-3.95,3.95])for(const z of[-.3,-7.7])TUR(k,x*U,z*U,20,320,'#a39d8f',R,'#f2c21a','#f2c21a');
  // the same fine front towards the square and towards the city gate
  for(const [z,ry] of[[0,0],[-8,Math.PI]])at(0,z,ry,()=>{for(let i=0;i<3;i++)k.box(0,i*5,20-i*7,190-i*18,5,16,i%2?'#a39d8f':'#b9b3a2',1);for(const x of[-66,-34,34,66]){k.tube(x,15,15,9,7.5,92,'#d8cdb4',{sides:8,skin:1});k.box(x,10,15,22,7,22,'#b9b3a2',1);k.box(x,105,15,20,6,20,'#f2c21a',0)}
      k.box(0,111,10,166,12,32,'#8f8a7d',1);k.pile(0,123,10,170,8,46,R,3);k.box(0,15,-2,58,80,8,'#4a2f1c',2);k.box(0,15,2,50,74,5,'#7a5230',2);k.box(0,15,5,3,74,2,'#f2c21a',0);for(const x of[-10,10])k.box(x,48,5,5,8,3,'#f2c21a',0);for(const y of[30,62])k.box(0,y,4.4,50,5,2,'#3a3a3a',0);
      // crossed swords on a round shield
      k.push(0,214,6);for(const s_ of[-1,1]){k.push(0,0,0,0,0,s_*.78);k.box(0,-44,0,6,70,3,'#dfe6ee',0);k.box(0,24,0,24,5,5,'#f2c21a',0);k.box(0,29,0,5,14,4,'#6b452a',2);k.pop()}k.push(0,0,3,0,Math.PI/2);k.tube(0,0,0,26,26,5,'#f2c21a',{sides:16});k.tube(0,4,0,21,21,4,'#b8332a',{sides:16});k.tube(0,7,0,7,5,5,'#f2c21a',{sides:10});k.pop();k.pop();
      for(const x of[-98,98])hang(k,x,214,12,30,96,'#b8332a');for(const x of[-196,196])hang(k,x,124,2,26,74,'#2f4f9c');for(const x of[-50,50]){k.box(x,78,24,8,12,8,'#ffd97a',.5);k.box(x,90,24,11,3,11,'#3a3a3a',0)}})});
Kit3.add('wtower',k=>TUR(k,0,0,44,190,'#8d8a80','#47699c','#f2c21a','#d8432f'));
// a gatehouse over the street: two towers and an arch wide enough for a cart
const WARD={fox:['#c9a26a','#c9662e','#f0cf96'],elf:['#9db08a','#4c7d38','#f0a6c8'],dwarf:['#7f858e','#39414b','#ffb04a'],barbarian:['#7d5a3a','#6e432c','#e8dfc6'],shop:['#a39d8f','#47699c','#f2c21a'],human:['#a39d8f','#b04a36','#f2c21a']};
for(const r in WARD)for(const hw of[2.2,2.6])Kit3.add('gate~'+r+'~'+hw,k=>{const [S,R,C]=WARD[r],x=(hw+1.1)*U,H_=118;for(const s_ of[-1,1]){TUR(k,s_*x,0,24,170,S,R,'#f2c21a',C);for(const z of[-1,1]){k.push(0,0,0,z>0?0:Math.PI);hang(k,s_*x,150,25,20,62,R);k.pop()}}
  const w=x*2-34;for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI,c=Math.cos(a)*w/2,y=H_-44+Math.sin(a)*44;k.push(c,y,0,0,0,a-Math.PI/2);k.box(0,-4,0,w*.19,16,34,i%2?S:'#b9b3a2',1);k.pop()}k.box(0,H_+6,0,w+18,34,30,S,1);k.box(0,H_+40,0,w+22,5,36,'#b9b3a2',1);for(let i=0;i<7;i++)k.box(-w/2+i*w/6,H_+45,13,12,12,6,S,1),k.box(-w/2+i*w/6,H_+45,-13,12,12,6,S,1);for(const s_ of[-1,1])k.box(s_*(w/2-12),60,20,8,11,8,'#ffd97a',.5)});
for(let l=2;l<=10;l+=.5)for(const hw of[1.9,2.2,2.6])Kit3.add('bridge~'+l+'~'+hw,k=>{const L=l*U,x=hw*U+5;for(const s_ of[-1,1]){k.box(s_*x,0,0,10,20,L,'#a39d8f',1);k.box(s_*x,20,0,14,5,L+4,'#c9c3b2',1);for(const z of[-.5,0,.5]){k.box(s_*x,0,z*L,18,34,18,'#8f8a7d',1);k.box(s_*x,34,z*L,22,5,22,'#c9c3b2',1);if(z){k.tube(s_*x,39,z*L,2.4,2,22,'#3a3a3a',{sides:6});k.box(s_*x,61,z*L,9,11,9,'#ffd97a',.5);k.pile(s_*x,72,z*L,13,3,6,'#3a3a3a',0)}}}});
Kit3.add('statue',k=>{const S='#b9b3a2',D='#8f8a7d';k.box(0,0,0,34,8,34,D,1);k.box(0,8,0,26,26,26,S,1);k.box(0,34,0,31,5,31,D,1);k.box(0,15,13.4,16,10,1,'#f2c21a',0);for(const s_ of[-1,1]){k.box(s_*5,39,0,7,20,8,S,1);k.box(s_*12,60,2,5,19,7,S,1);k.box(s_*9,76,0,10,6,11,D,1)}k.box(0,58,0,18,22,10,S,1);k.pile(0,40,-6,24,16,40,4,D,0);k.box(0,80,0,11,12,11,S,1);k.pile(0,90,0,13,4,6,D,1);k.box(0,39,11,4,34,2,'#d7dde2',0);k.box(0,71,11,16,4,4,'#f2c21a',0);k.box(0,75,11,4,9,4,D,0)});
for(const hw of[1.9,2.2,2.6])Kit3.add('garland~'+hw*2,k=>{const w=hw*U*2,N=14,at=i=>V(-w/2+w*i/N,104-Math.sin(i/N*Math.PI)*20,0),c=['#d8432f','#f2c21a','#3f6fb0','#4f9a55','#f4ead0'];for(const s_ of[-1,1]){k.tube(s_*w/2,0,0,3.4,2.6,106,'#5f3d22',{sides:6,skin:2});k.box(s_*w/2,106,0,7,5,7,'#f2c21a',0)}for(let i=0;i<N;i++){k.limb(at(i),at(i+1),.7,.7,'#4a2f1c',{sides:4});const p=at(i+.5),x=c[i%5];if(i%3===1)k.box(p.x,p.y-9,0,6,8,6,'#ffe28a',.5);else{k.quad(V(p.x-4,p.y,.2),V(p.x,p.y-12,.2),V(p.x,p.y-12,.2),V(p.x+4,p.y,.2),4,4,x);k.quad(V(p.x+4,p.y,-.2),V(p.x,p.y-12,-.2),V(p.x,p.y-12,-.2),V(p.x-4,p.y,-.2),4,4,x)}}});
Kit3.add('curb',k=>{k.box(0,0,0,50,9,9,'#a39d8f',1);k.box(0,9,0,52,3,12,'#c9c3b2',1);k.box(-25,0,0,13,19,13,'#8f8a7d',1);k.box(-25,19,0,16,3,16,'#c9c3b2',1)});
// trees for the quarters
const tree=(key,cols,h=46,r=24)=>Kit3.add(key,k=>{k.tube(0,0,0,7,5,h,'#6b4a30',{sides:7,skin:2});for(const[x,y,z,s] of[[0,h+12,0,1],[-15,h+4,6,.72],[15,h+6,4,.74],[2,h+2,-14,.72],[0,h+28,0,.66]])k.clump(x,y,z,r*s,cols,16)});
tree('tr~green',['#33612c','#47803a','#62a04a','#86c060']);tree('tr~pink',['#a8507c','#cf76a4','#eb9cc2','#ffd0e4'],50);tree('tr~gold',['#a5641c','#cc8a2a','#e6ac3e','#ffd36a']);tree('tr~pine',['#1f4a3a','#2b6049','#3d7a5a','#5a9a70'],30,22);
// gardens, market and field
const BLOOM=[['#e85a6a','#ffd36a'],['#f0a6c8','#ffffff'],['#8f7ae0','#c9a6ff'],['#ffd24a','#ff9a3c'],['#ffffff','#8fd0ff']];
[...BLOOM,...BLOOM].forEach((c,i)=>{if(i<5)Kit3.add('bed~'+i,k=>{k.box(0,0,0,30,5,13,'#8b5f38',2);k.box(0,4,0,26,2,9,'#4a3320',0);for(let j=0;j<11;j++){const x=-11+j*2.2,z=(k.rnd()-.5)*7,h=4+k.rnd()*6;k.box(x,5,z,1,h,1,'#4f8a3c',0);k.box(x,5+h,z,3,2.6,3,c[j%3?0:1],0);if(j%2)k.box(x+1,6,z+1,3,3,3,'#5f9a44',0)}});
  if(i<5)Kit3.add('flower~'+i,k=>{for(let j=0;j<4;j++){const a=j*1.7+i,r=3+j*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r,h=3+k.rnd()*5;k.box(x,0,z,.9,h,.9,'#4f8a3c',0);k.box(x,h,z,2.6,2,2.6,c[j%2],0);k.box(x,h+1.6,z,1.1,.9,1.1,'#ffe98a',0)}});
  const cl=['#c8413a','#3f6fb0','#4f9a55','#d9a032','#7a4f96','#d0608c','#8a5a34','#e07a9a','#9a3b2c','#2f8a86'][i],goods=[['#d8432f','#8fbf4a'],['#9fb6c6','#dfe6ee'],['#e6b85a','#c98a3a'],['#f08a2c','#ffd36a'],['#b06ad0','#f0a6c8'],['#f0a6c8','#ffffff'],['#b5673a','#d9a06a'],['#ff8fb0','#8fe0d0'],['#a8332c','#e0a090'],['#8c3b3b','#3b5f8c']][i];
  Kit3.add('mstall~'+i,k=>{for(const x of[-32,32])for(const z of[-3,-30])k.box(x,0,z,4,z<-10?62:52,4,'#6b452a',2);k.box(0,0,-10,62,20,18,'#8a5f38',2);k.box(0,20,-9,68,3,23,'#a8743f',2);for(let j=0;j<6;j++){k.push((j-2.5)*12,51,2,0,.32);k.box(0,0,-20,12,2.4,44,j%2?'#f4ead0':cl,0);k.box(0,-5,2,12,6,1.4,j%2?'#f4ead0':cl,0);k.pop()}
    for(let j=0;j<4;j++){const x=-24+j*16;k.box(x,23,-9,13,4,15,'#6b452a',2);for(let n=0;n<7;n++)k.box(x-4+(n%3)*4,26,-14+(n/3|0)*5,3.6,3.6,3.6,goods[(n+j)%2],0)}k.box(-22,0,8,14,12,12,'#a8743f',2);for(let n=0;n<4;n++)k.box(-25+(n%2)*6,12,5+(n>>1)*6,4,4,4,goods[n%2],0)})});
['#e0bb55','#7fb04a','#9a7ad0'].forEach((c,i)=>Kit3.add('crop~'+i,k=>{for(let j=0;j<8;j++)for(let n=0;n<22;n++){const x=-90+n*8.4+(k.rnd()-.5)*3,z=-122+j*16,h=(i?6:13)+k.rnd()*6;if(i===1){k.box(x,0,z,7,5,7,n%2?'#6fa044':'#8fc25a',0)}else{k.box(x,0,z,1.4,h,1.4,i?'#5f8a4a':'#c9a040',0);k.box(x,h-1,z,3,5,3,c,0)}}}));
Kit3.add('bench',k=>{k.box(0,8,0,38,3,11,'#9a6b3c',2);k.box(0,13,-5,38,9,2.4,'#8a5f38',2);for(const x of[-15,15])k.box(x,0,0,4,9,11,'#5f3d22',0)});
Kit3.add('hen',k=>{k.box(0,5,0,7,7,10,'#f4ead0',0);k.box(0,9,5,5,7,5,'#fff8e6',0);k.box(0,15.6,5,1.4,2.4,4,'#d8432f',0);k.box(0,11,8.4,2,1.8,2.6,'#f0a030',0);k.box(0,9,-6,5,6,3,'#dccfa8',0);for(const s of[-1,1]){k.box(s*2,0,1,1,5,1,'#f0a030',0);k.box(s*2.6,13,6.4,.6,1.2,1.2,'#171a1f',0)}});
const pet=(key,a,b,cat)=>Kit3.add(key,k=>{k.box(0,7,0,8,7.4,17,a,0);k.box(0,11,9.4,8,7.6,7.4,a,0);k.box(0,11,14,4,3.6,3,b,0);k.box(0,13.8,15.4,1.8,1.4,.8,'#171a1f',0);for(const s of[-1,1]){k.box(s*2.5,18,9.4,2.2,cat?4:3,2,cat?a:b,0);k.box(s*2.2,15,13.2,1.1,1.4,.6,'#171a1f',0);for(const z of[-6,6])k.box(s*2.8,0,z,2.4,7.4,2.6,z>0?b:a,0)}k.push(0,13,-8,0,cat?.9:.5);k.box(0,0,0,2.2,cat?12:8,2.2,a,0);k.pop()});
pet('dog','#a8743f','#e8cf9a',false);pet('cat','#5a5660','#dcd6e0',true);
// furniture for the rooms you can walk into
Kit3.add('ipew',k=>{k.box(0,10,0,84,5,18,'#8a5f38',2);k.box(0,15,8,84,20,4,'#734c2b',2);for(const x of[-38,38])k.box(x,0,2,6,24,20,'#5f3d22',2)});
Kit3.add('ialtar',k=>{k.box(0,0,-24,190,8,90,'#ddd3b6',1);k.box(0,8,-30,150,6,66,'#f3ecd8',1);k.box(0,14,-30,70,26,26,'#f3ecd8',1);k.box(0,40,-30,80,5,32,'#f2c21a',0);k.box(0,16,-16.5,26,20,1,'#f2c21a',.3);for(const x of[-30,30]){k.tube(x,45,-30,2.4,2,12,'#fff6d8',{sides:6});k.box(x,57,-30,2.4,4,2.4,'#ffe17a',.5)}for(const x of[-66,66]){k.tube(x,14,-44,8,7,86,'#efe6cc',{sides:8});k.box(x,100,-44,20,6,20,'#f2c21a',0)}});
Kit3.add('isun',k=>{k.push(0,0,0,0,Math.PI/2);k.tube(0,0,0,24,24,5,'#f2c21a',{sides:18,skin:.5});k.pop();for(let i=0;i<12;i++){k.push(0,0,2,0,0,i*.5236);k.pile(0,27,0,7,1,i%2?13:20,'#ffe98a',.5);k.pop()}});
Kit3.add('iglass',k=>{k.box(0,0,0,30,64,4,'#c9bfa2',1);const c=['#ffd36a','#ff9a6a','#8fd0ff','#b8ffb0','#e0a0ff'];for(let j=0;j<5;j++)for(let i=0;i<2;i++)k.box(-6+i*12,5+j*11.4,2,10.6,10,2.4,c[(i*2+j*3)%5],.5)});
Kit3.add('ibar',k=>{k.box(0,0,0,170,30,22,'#7a5230',2);k.box(0,30,2,178,5,28,'#a8743f',2);for(let i=0;i<7;i++)k.box(-72+i*24,4,11.6,18,22,1.5,'#5f3d22',0);for(const[x,c] of[[-60,'#d9a441'],[-48,'#d9a441'],[34,'#9fd6a0'],[58,'#c77']]){k.tube(x,35,2,3.2,3,8,c,{sides:7})}});
Kit3.add('ishelf',k=>{k.box(0,0,0,96,78,12,'#5f3d22',2);for(let j=0;j<3;j++){k.box(0,10+j*23,2,88,18,12,'#2c1c10',0);for(let i=0;i<9;i++)k.tube(-40+i*10,10+j*23,5,3,2.2,9+((i*7+j*3)%5)*1.6,['#8c3b3b','#3f7a4a','#3b5f8c','#b58a3a','#7a4f96'][(i+j*2)%5],{sides:6,skin:i%3?0:.3})}});
Kit3.add('ibooks',k=>{k.box(0,0,0,96,92,12,'#4a3a5e',2);for(let j=0;j<4;j++){k.box(0,8+j*21,2,88,17,12,'#1e1830',0);for(let i=0;i<15;i++)k.box(-41+i*5.8,8+j*21,5,4.8,11+((i*5+j*7)%6),8,['#8c3b3b','#3f7a4a','#3b5f8c','#b58a3a','#7a4f96','#9a9a9a'][(i*3+j)%6],0)}});
Kit3.add('iboard',k=>{k.box(0,34,0,74,48,4,'#6b452a',2);k.box(0,37,2,66,42,2,'#a8804f',0);for(const[x,y,c] of[[-22,58,'#f4ead0'],[-4,62,'#eadbb4'],[16,56,'#f4ead0'],[-16,42,'#eadbb4'],[6,40,'#f4ead0'],[24,42,'#e8cf9a']]){k.box(x,y,3.4,13,14,.6,c,0);k.box(x,y+12,4,2,2,1,'#b8433a',0);for(let i=0;i<3;i++)k.box(x,y+3+i*3,4,8,.8,.3,'#8a6a42',0)}});
Kit3.add('itable',k=>{k.tube(0,20,0,24,24,4,'#9a6b3c',{sides:12,skin:2});k.tube(0,0,0,5,4,20,'#5f3d22',{sides:7});k.tube(0,0,0,13,10,3,'#5f3d22',{sides:8});for(const a of[.4,2.5,4.6]){const x=Math.cos(a)*36,z=Math.sin(a)*36;k.tube(x,0,z,7,8,13,'#734c2b',{sides:8,skin:2})}k.tube(-7,24,4,3.4,3,7,'#d9a441',{sides:7});k.tube(9,24,-6,3.4,3,7,'#d9a441',{sides:7});k.box(4,24,9,3,5,3,'#ffe17a',.5)});
Kit3.add('ihearth',k=>{k.box(0,0,0,104,66,22,'#7b776c',1);k.box(0,66,0,84,60,18,'#8f8a7d',1);k.box(0,62,4,116,7,28,'#5f3d22',2);k.box(0,0,10,56,40,6,'#1a1210',0);for(const s of[-12,0,12])k.box(s,2,12,10,7,14,'#4a2f1c',2)});
Kit3.add('ichandelier',k=>{for(let i=0;i<10;i++){const a=i*.6283,c=a+.6283;k.limb(V(Math.cos(a)*34,0,Math.sin(a)*34),V(Math.cos(c)*34,0,Math.sin(c)*34),2.4,2.4,'#4a2f1c',{sides:5});if(i%2)k.box(Math.cos(a)*34,2,Math.sin(a)*34,3,8,3,'#ffe17a',.5)}});
Kit3.add('icarpet',k=>{k.box(0,0,0,64,1.2,300,'#8c2f2a',0);for(const s of[-1,1])k.box(s*28,0,0,4,1.6,300,'#f2c21a',0)});
Kit3.add('irune',k=>{for(let i=0;i<24;i++){const a=i*.2618,c=a+.2618;k.limb(V(Math.cos(a)*56,1,Math.sin(a)*56),V(Math.cos(c)*56,1,Math.sin(c)*56),1.6,1.6,'#8ff0ff',{sides:4,skin:.5})}for(let q=0;q<3;q++)for(let i=0;i<4;i++){const a=i*1.5708+q*.5236,c=a+1.5708;k.limb(V(Math.cos(a)*55,1,Math.sin(a)*55),V(Math.cos(c)*55,1,Math.sin(c)*55),1,1,q%2?'#8ff0ff':'#c9a6ff',{sides:4,skin:.5})}for(let i=0;i<16;i++){const a=i*.3927,c=a+.3927;k.limb(V(Math.cos(a)*30,1,Math.sin(a)*30),V(Math.cos(c)*30,1,Math.sin(c)*30),1.1,1.1,'#8ff0ff',{sides:4,skin:.5})}});
Kit3.add('iorb',k=>{k.tube(0,0,0,14,10,8,'#565f7c',{sides:8,skin:1});k.tube(0,8,0,6,5,16,'#8b97ba',{sides:8});k.clump(0,38,0,13,['#4aa9d6','#6fd6ff','#a8f0ff','#ffffff'],0)});
}
