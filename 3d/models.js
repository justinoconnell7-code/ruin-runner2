"use strict";
// ---- Ruin Runner 3D models ----
// Every prop that used to be a flat picture, built from simple solids in the colours of the original art.
// Sizes are in game pixels. Models stand on y=0, centred on x=0,z=0, with their front towards +z (down the screen).
// To change a prop, edit its entry in MODELS. kit.box(x,y,z,w,h,d,colour,skin): x,z are the centre, y is the bottom.
var Kit3=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),PLAIN=0,STONE=1,PLANK=2,SHINGLE=3,GLOW=.5;   // add GLOW to a skin to make it shine in the dark
  class Kit{
    constructor(seed=1){this.p=[];this.n=[];this.c=[];this.u=[];this.q=seed;this.m=new THREE.Matrix4();this.stack=[]}
    rnd(){return(this.q=(this.q*16807)%2147483647)/2147483647}
    push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.stack.push(this.m.clone());this.m.multiply(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(s,s,s)));return this}
    pop(){this.m=this.stack.pop();return this}
    tri(a,b,c,ua,ub,uc,col,skin,na,nb,nc){const A=a.clone().applyMatrix4(this.m),B=b.clone().applyMatrix4(this.m),C=c.clone().applyMatrix4(this.m),f=B.clone().sub(A).cross(C.clone().sub(A)).normalize(),k=new THREE.Color(col),r=n=>n?n.clone().transformDirection(this.m):f;
      for(const [v,n,u] of[[A,r(na),ua],[B,r(nb),ub],[C,r(nc),uc]]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(k.r,k.g,k.b);this.u.push(u[0],u[1],skin)}}
    quad(a,b,c,d,w,h,col,skin=0){const o=this.rnd()*64|0;this.tri(a,b,c,[o,h],[o+w,h],[o+w,0],col,skin);this.tri(a,c,d,[o,h],[o+w,0],[o,0],col,skin)}   // a,b bottom; c,d top, seen from outside
    box(x,y,z,w,h,d,col,skin=0,top){const X=x-w/2,Y=y,Z=z-d/2,X1=x+w/2,Y1=y+h,Z1=z+d/2,s=skin;
      this.quad(V(X,Y,Z1),V(X1,Y,Z1),V(X1,Y1,Z1),V(X,Y1,Z1),w,h,col,s);this.quad(V(X1,Y,Z),V(X,Y,Z),V(X,Y1,Z),V(X1,Y1,Z),w,h,col,s);
      this.quad(V(X1,Y,Z1),V(X1,Y,Z),V(X1,Y1,Z),V(X1,Y1,Z1),d,h,col,s);this.quad(V(X,Y,Z),V(X,Y,Z1),V(X,Y1,Z1),V(X,Y1,Z),d,h,col,s);
      this.quad(V(X,Y1,Z1),V(X1,Y1,Z1),V(X1,Y1,Z),V(X,Y1,Z),w,d,top||col,s%1?s:0);if(y>1)this.quad(V(X,Y,Z),V(X1,Y,Z),V(X1,Y,Z1),V(X,Y,Z1),w,d,col,s%1?s:0);return this}
    // a tapering limb, pole, cone or disc between two points
    limb(a,b,r0,r1,col,{sides=6,skin=0,cap=true,smooth=false}={}){const ax=b.clone().sub(a),L=ax.length()||1;ax.normalize();const s=Math.abs(ax.y)>.9?V(1,0,0):V(0,1,0),U=s.clone().cross(ax).normalize(),W=ax.clone().cross(U);
      const at=(c,r,i)=>c.clone().addScaledVector(U,Math.cos(i/sides*6.2832)*r).addScaledVector(W,Math.sin(i/sides*6.2832)*r),nn=i=>smooth?at(V(0,0,0),1,i):undefined,w=6.2832*Math.max(r0,r1)/sides;
      for(let i=0;i<sides;i++){const p=at(a,r0,i),q=at(a,r0,i+1),t=at(b,r1,i+1),v=at(b,r1,i);if(r0>.01)this.tri(p,q,t,[i*w,0],[i*w+w,0],[i*w+w,L],col,skin,nn(i),nn(i+1),nn(i+1));if(r1>.01)this.tri(p,t,v,[i*w,0],[i*w+w,L],[i*w,L],col,skin,nn(i),nn(i+1),nn(i));
        if(cap&&r1>.5)this.tri(b,v,t,[0,0],[r1,0],[r1,r1],typeof cap==='string'?cap:col,skin%1?skin:0)}return this}
    tube(x,y,z,r0,r1,h,col,o){return this.limb(V(x,y,z),V(x,y+h,z),r0,r1,col,o)}
    // four-sided stone block that narrows towards the top
    pile(x,y,z,w0,w1,h,col,skin=1){const a=w0/2,b=w1/2,c=[[-1,1],[1,1],[1,-1],[-1,-1]];for(let i=0;i<4;i++){const[p,q]=c[i],[r,s]=c[(i+1)%4];this.quad(V(x+p*a,y,z+q*a),V(x+r*a,y,z+s*a),V(x+r*b,y+h,z+s*b),V(x+p*b,y+h,z+q*b),w0,h,col,skin)}
      this.quad(V(x-b,y+h,z+b),V(x+b,y+h,z+b),V(x+b,y+h,z-b),V(x-b,y+h,z-b),w1,w1,col,0);return this}
    // gable roof with its ridge running front to back
    roof(x,y,z,half,h,d,col,gable){const A=z+d/2,B=z-d/2,L=Math.hypot(half,h),t=4;for(const s of[1,-1]){const e=x+s*half,p=[V(e,y,A),V(e,y,B),V(x,y+h,B),V(x,y+h,A)],o=p.map(v=>v.clone().add(V(0,-t,0)));
        if(s>0){this.quad(...p,d,L,col,SHINGLE);this.quad(o[3],o[2],o[1],o[0],d,L,'#24140f',0)}else{this.quad(p[1],p[0],p[3],p[2],d,L,col,SHINGLE);this.quad(o[2],o[3],o[0],o[1],d,L,'#24140f',0)}
        for(const [i,j,n] of[[0,3,1],[1,2,-1]]){const a=o[i],b=o[j],c=p[j],q=p[i];(s*n>0)?this.quad(b,a,q,c,L,t,col,0):this.quad(a,b,c,q,L,t,col,0)}
        s>0?this.quad(o[0],o[1],p[1],p[0],d,t,col,0):this.quad(o[1],o[0],p[0],p[1],d,t,col,0)}
      if(gable){const g=half-9,k=h*g/half-3;for(const [zz,s] of[[A-6,1],[B+6,-1]]){const a=V(x-g*s,y-1,zz),b=V(x+g*s,y-1,zz),c=V(x,y+k,zz);this.tri(a,b,c,[0,0],[2*g,0],[g,k],gable,PLANK)}}return this}
    // leafy clump: a lumpy ball with loose leaves standing off it, so the edge looks ragged from every side
    clump(x,y,z,r,cols,leaves=26,sq=.82){const G=new THREE.IcosahedronGeometry(1,1).attributes.position,P=[];for(let i=0;i<G.count;i++)P.push(V(G.getX(i),G.getY(i),G.getZ(i)));
      const at=v=>V(x+v.x*r,y+v.y*r*sq,z+v.z*r),shade=v=>cols[v.y>.35?2:v.y>-.25?1:0];for(let i=0;i<P.length;i+=3){const a=P[i],b=P[i+1],c=P[i+2],m=a.clone().add(b).add(c).divideScalar(3);this.tri(at(a),at(b),at(c),[a.x*r,a.y*r],[b.x*r,b.y*r],[c.x*r,c.y*r],shade(m),0,a,b,c)}
      for(let i=0;i<leaves;i++){const t=this.rnd()*6.283,h=this.rnd()*1.7-.7,k=Math.sqrt(Math.max(0,1-Math.min(1,h*h))),n=V(Math.cos(t)*k,h,Math.sin(t)*k),o=at(n.clone().multiplyScalar(1.01)),s=2.5+this.rnd()*2.5,T=V(-Math.sin(t),this.rnd()-.5,Math.cos(t)).normalize().multiplyScalar(s),B=n.clone().multiplyScalar(s*.9).add(V(0,-s*.5,0)),col=cols[h>.62&&i%3===0?3:h>0?2:1];
        this.tri(o.clone().sub(T),o.clone().add(T),o.clone().add(B),[0,0],[2,0],[1,2],col,0,n,n,n)}return this}
    // a voxel object from CASTLE_ART: every visible face, neighbours of one colour joined up. Two game pixels a voxel, back edge at z=-depth
    voxels(key){const v=vox(key),S=2,{w,d,h}=v,fx=V(0,0,0),col=v.c,ux=[0,0];
      const face=(p,q,r,s,c)=>{this.tri(p,q,r,ux,ux,ux,col[c-1],-1);this.tri(p,r,s,ux,ux,ux,col[c-1],-1)},X=i=>(i-w/2)*S,Z=j=>-j*S,Y=i=>i*S;
      const sweep=(A,B_,C,at,draw)=>{for(let c=0;c<C;c++){const m=new Uint8Array(A*B_);for(let b=0;b<B_;b++)for(let a=0;a<A;a++)m[b*A+a]=at(a,b,c);
          for(let b=0;b<B_;b++)for(let a=0;a<A;){const n=m[b*A+a];if(!n){a++;continue}let e=1;while(a+e<A&&m[b*A+a+e]===n)e++;let t=1;grow:while(b+t<B_){for(let i=0;i<e;i++)if(m[(b+t)*A+a+i]!==n)break grow;t++}
            for(let j=0;j<t;j++)m.fill(0,(b+j)*A+a,(b+j)*A+a+e);draw(a,b,c,a+e,b+t,n);a+=e}}},at=v.at;
      sweep(w,h,d,(x,z,y)=>at(x,y-1,z)?0:at(x,y,z),(x,z,y,x1,z1,n)=>face(V(X(x),Y(z),Z(y)),V(X(x1),Y(z),Z(y)),V(X(x1),Y(z1),Z(y)),V(X(x),Y(z1),Z(y)),n));
      sweep(w,h,d,(x,z,y)=>at(x,y+1,z)?0:at(x,y,z),(x,z,y,x1,z1,n)=>face(V(X(x1),Y(z),Z(y+1)),V(X(x),Y(z),Z(y+1)),V(X(x),Y(z1),Z(y+1)),V(X(x1),Y(z1),Z(y+1)),n));
      sweep(d,h,w,(y,z,x)=>at(x+1,y,z)?0:at(x,y,z),(y,z,x,y1,z1,n)=>face(V(X(x+1),Y(z),Z(y)),V(X(x+1),Y(z),Z(y1)),V(X(x+1),Y(z1),Z(y1)),V(X(x+1),Y(z1),Z(y)),n));
      sweep(d,h,w,(y,z,x)=>at(x-1,y,z)?0:at(x,y,z),(y,z,x,y1,z1,n)=>face(V(X(x),Y(z),Z(y1)),V(X(x),Y(z),Z(y)),V(X(x),Y(z1),Z(y)),V(X(x),Y(z1),Z(y1)),n));
      sweep(w,d,h,(x,y,z)=>at(x,y,z+1)?0:at(x,y,z),(x,y,z,x1,y1,n)=>face(V(X(x),Y(z+1),Z(y)),V(X(x1),Y(z+1),Z(y)),V(X(x1),Y(z+1),Z(y1)),V(X(x),Y(z+1),Z(y1)),n));return this}
    geometry(){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));G.setAttribute('skin',new THREE.Float32BufferAttribute(this.u,3));return G}
  }
  const INKY='#1c1a17',WOOD='#8a6238',WOOD2='#6b431f',GOLD='#f6c945',ST='#8a7750',ST2='#b39a63',RED='#a84f3a',DARK='#3b2522';
  const BLUE=['#0e1d2c','#163447','#215264','#3a8385'],GREEN=['#1f3d24','#33602c','#5d8f3a','#79a84a'],TRUNK=['#1d1926','#2c2636','#453a4f'];
  const flame=(k,x,y,z,s=1)=>{k.tube(x,y,z,4*s,0,13*s,'#f08a2a',{sides:5,skin:GLOW});k.tube(x,y,z+1.5*s,2.4*s,0,8*s,'#ffe27a',{sides:5,skin:GLOW})};
  const skull=(k,x,y,z)=>{k.box(x,y+3,z,10,8,6,'#d9d5bd');k.box(x,y,z,7,4,5,'#c6c1a6');for(const e of[-2.6,2.6])k.box(x+e,y+5,z+2.6,2.6,3,1.4,'#17110f')};
  function hut(k,s){const w=56*s,h=32,d=46*s;
    k.box(0,0,0,w+12,4,d+10,'#6b5238',0,'#80654a');k.box(0,4,0,w,h,d,ST,STONE);
    for(const x of[-1,1])for(const z of[-1,1])k.box(x*(w/2),4,z*(d/2),6,h+2,6,DARK,PLANK);
    const f=d/2;k.box(0,4,f,17,22,1.6,'#120b08');k.box(0,25,f+1.5,22,3.5,5,'#c9a05e');k.box(-6,9,f+1,5,17,1.5,RED);                    // doorway, lintel, curtain
    for(const x of[-1,1]){k.box(x*w*.34,14,f,9,9,1.8,INKY);k.box(x*w*.34,16,f+.5,5,5,1.8,'#ffbf4a',GLOW)}
    for(const z of[1,-1])k.box(0,14,-f*1,10,9,1.8,INKY);k.box(0,16,-f-.5,6,5,1.8,'#ffbf4a',GLOW);
    k.roof(0,h+1,0,w/2+13,44*s,d+16,'#7a4636','#4a2a22');k.box(0,h+44*s-1,0,5,4,d+20,'#4f2d24');skull(k,0,h+20*s,d/2+4)}
  function crown(k,y,w,col){k.box(0,y,0,w,6,w,ST2,STONE);k.box(0,y+6,0,w,2,w,col||'#54462f');const e=w/2-3;for(const[x,z]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]])k.box(x*e,y+6,z*e,6,11,6,'#e0c07c',0)}
  function pillar(k,h,{band,torch,broken}={}){k.box(0,0,0,31,7,31,ST2,STONE,'#e0c07c');k.pile(0,7,0,27,21,7,ST);k.box(0,14,0,18,h-22,18,ST,STONE);
    if(!broken)crown(k,h-16,27);else{k.box(0,h-14,0,24,8,24,RED,STONE,'#c76a4e');k.box(-5,h-6,3,7,9,7,ST2);k.box(5,h-6,-4,6,5,8,ST)}
    if(band)k.box(0,h-30,0,23,7,23,RED,0,'#c76a4e');
    if(torch)for(const[x,z]of[[0,1],[1,0],[0,-1],[-1,0]]){const y=Math.min(h-36,h*.52);k.push(x*10,y-12,z*10,Math.atan2(x,z));k.limb(V(0,0,0),V(0,12,4),1.6,2.2,DARK,{sides:4});k.box(0,11,4,6,3,6,'#54462f');flame(k,0,14,4,.8);k.pop()}}
  function stallBase(k,w,d,col,h){for(const x of[-1,1])for(const z of[-1,1])k.box(x*(w/2-3),0,z*(d/2-3),5,h,5,INKY);
    k.box(0,0,d/2-6,w-4,20,14,WOOD,PLANK,'#a87b48');k.box(0,20,d/2-6,w,3,18,'#a87b48');
    const n=8,s=(w+12)/n;for(let i=0;i<n;i++){const c=i%2?'#efe6cf':col,x=-(w+12)/2+i*s,a=d/2-13,b=-d/2-8,y0=h-3,y1=h+12;
      k.quad(V(x,y0,a),V(x+s,y0,a),V(x+s,y1,b),V(x,y1,b),s,d+12,c);k.quad(V(x+s,y0-1,a),V(x,y0-1,a),V(x,y1-1,b),V(x+s,y1-1,b),s,d+12,'#6d6353');   // striped cloth, top and underside
      for(const q of[1,-1]){const A=V(x,y0,a+.2),B=V(x+s,y0,a+.2),C=V(x+s/2,y0-9,a+.2);q>0?k.tri(C,B,A,[0,0],[1,0],[1,1],c,0):k.tri(C,A,B,[0,0],[1,0],[1,1],c,0)}
      k.quad(V(x+s,0,b),V(x,0,b),V(x,y1,b),V(x+s,y1,b),s,h,i%2?'#d8cfb8':col)}}
  const RUB=(k,size)=>{const wide=[14,22,32,46][size],n=[8,16,26,40][size];for(let i=0;i<n;i++){const a=k.rnd()*6.283,r=Math.sqrt(k.rnd())*wide,x=Math.cos(a)*r,z=Math.sin(a)*r*.75,hi=(1-r/wide)*wide*.3*k.rnd();
      k.push(x,hi,z,k.rnd()*6.283,(k.rnd()-.5)*.7,(k.rnd()-.5)*.7);i%3===0?k.box(0,0,0,14+k.rnd()*16,4,5,i%2?'#7a4636':WOOD2,PLANK):i%3===1?k.box(0,0,0,8+k.rnd()*5,6,8,i%2?ST:'#8d918a',STONE):k.box(0,0,0,13,3,12,'#7a4636',SHINGLE);k.pop()}if(size===3)skull(k,16,4,18)};
  const MODELS={
    H0:k=>hut(k,1),H1:k=>hut(k,.86),
    SB1:k=>{k.box(0,0,0,52,9,46,ST2,STONE,'#e0c07c');k.pile(0,9,0,46,42,18,'#a08a5a');k.box(0,27,0,40,66,40,ST,STONE);k.box(0,42,0,43,4,43,RED);k.box(0,90,0,46,5,46,'#4b3f2c');k.box(0,95,0,48,11,48,ST2,STONE,'#4a382c');
      const e=21;for(let i=-1;i<2;i++)for(const s of[-1,1]){k.box(i*e,106,s*e,11,12,7,'#c9ab6b',STONE);k.box(s*e,106,i*e,7,12,11,'#c9ab6b',STONE)}
      for(const[x,z]of[[0,1],[0,-1],[1,0],[-1,0]]){k.push(0,0,0,Math.atan2(x,z));k.box(0,z>0?3:60,z>0?23:20,17,z>0?50:18,2,RED);k.box(0,z>0?3:62,z>0?24:20.6,12,z>0?46:14,2,'#120d0b');for(let i=-4;i<5;i+=4)k.box(i,z>0?3:62,z>0?25:21.4,1.6,z>0?46:14,1.6,'#54413a');if(z>0)for(let j=10;j<46;j+=10)k.box(0,j,25,12,1.6,1.8,'#54413a');
        k.box(0,70,20.5,13,18,1.5,z>0?RED:ST);k.pop()}
      k.tube(0,106,0,1.6,1.2,34,DARK,{sides:4});for(const s of[1,-1])k.quad(...(s>0?[V(1,126,0),V(20,130,0),V(20,138,0),V(1,139,0)]:[V(20,130,0),V(1,126,0),V(1,139,0),V(20,138,0)]),19,12,RED)},
    P0:k=>pillar(k,86,{band:true,torch:true}),P1:k=>pillar(k,98,{band:true}),P3:k=>pillar(k,62,{torch:true,broken:true}),
    G0:k=>{for(let i=0;i<20;i++){const x=-61+i*6.4,h=26+k.rnd()*18,lean=(k.rnd()-.5)*.1;k.push(x,0,(k.rnd()-.5)*2,k.rnd()*.5,0,lean);k.tube(0,0,0,3.3,3,h,['#5a3329','#4a2a22','#663b2d'][i%3],{sides:5,skin:PLANK});k.tube(0,h,0,3,0,7,'#c99a6a',{sides:5});k.pop()}
      for(const z of[3.6,-3.6]){k.box(0,11,z,127,4,2.4,'#2b1814');k.box(0,22,z,127,2.4,2.2,RED)}},
    lamp:k=>{k.box(0,0,0,13,4,13,INKY);k.box(0,4,0,5,38,5,'#2c2925');k.box(0,40,0,13,2.5,13,INKY);k.box(0,42,0,10,11,10,'#ffe9a0',GLOW);for(const x of[-1,1])for(const z of[-1,1])k.box(x*5.5,42,z*5.5,2,12,2,INKY);k.pile(0,53.5,0,13,4,4,INKY,0)},
    fire:k=>{for(let i=0;i<10;i++){const a=i*.628;k.push(Math.cos(a)*17,0,Math.sin(a)*15,a);k.box(0,0,0,7,6,9,i%2?'#8d918a':'#a3a79e',0,'#c3c7bd');k.pop()}for(let i=0;i<3;i++){k.push(0,2,0,i*1.05);k.limb(V(-13,0,0),V(13,4,0),2.6,2.2,WOOD2,{sides:5,cap:'#c99a5b'});k.pop()}
      for(const s of[-1,1])k.box(s*23,0,0,4,44,4,WOOD,PLANK,'#c99a5b');k.box(0,40,0,50,3.5,3.5,WOOD2,PLANK);k.box(0,33,0,1.6,8,1.6,'#6c747e');k.tube(0,20,0,6,10,6,'#3a3f45',{sides:8});k.tube(0,26,0,10,10,7,'#2e3338',{sides:8,cap:'#c9642f'});for(const s of[-1,1])k.box(s*11,30,0,2,3,4,'#6c747e')},
    flame:k=>{for(const[x,z,s]of[[0,0,1.5],[-5,2,1],[5,-1,1.05],[1,5,.8]]){flame(k,x,0,z,s)}},
    barrel:k=>{k.tube(0,0,0,8,10,9,WOOD,{sides:9,skin:PLANK});k.tube(0,9,0,10,8.5,10,WOOD,{sides:9,skin:PLANK,cap:'#5c3819'});k.tube(0,5,0,9.8,10,2.4,'#4a4f4a',{sides:9});k.tube(0,13,0,10,9.6,2.4,'#4a4f4a',{sides:9});k.box(-3,19,1,5,4,5,'#d23f2e');k.box(3,19,-2,4,3.5,4,GOLD)},
    stakes:k=>{for(const x of[-9,0,9]){k.tube(x,0,0,2.8,2.6,17,WOOD,{sides:5});k.tube(x,17,0,2.6,0,7,'#c99a5b',{sides:5})}for(const z of[2.8,-2.8])k.box(0,7,z,26,3.5,2,WOOD2)},
    tent:k=>{const a=19,h=30,d=17;for(const s of[1,-1]){const e=[V(s*a,0,d),V(s*a,0,-d),V(0,h,-d),V(0,h,d)];s>0?k.quad(...e,34,35,'#8c6a45',0):k.quad(e[1],e[0],e[3],e[2],34,35,'#9c7850',0)}k.tri(V(-a,0,d),V(a,0,d),V(0,h,d),[0,0],[1,0],[1,1],'#7a5a39',0);k.tri(V(a,0,-d),V(-a,0,-d),V(0,h,-d),[0,0],[1,0],[1,1],'#7a5a39',0);k.tri(V(-7,0,d+.5),V(7,0,d+.5),V(0,15,d+.5),[0,0],[1,0],[1,1],'#160f09',0);k.box(0,h-3,0,3,8,38,WOOD2)},
    rack:k=>{for(const s of[-1,1])k.box(s*12,0,0,3,20,5,'#5c3c22');k.box(0,14,0,27,3,3,WOOD);for(const x of[-7,0,7]){k.box(x,2,3,2,20,2,'#c99a5b');k.pile(x,22,3,5,0,8,'#d9dde4',0)}},
    log:k=>k.limb(V(0,6,-15),V(0,6,15),6,6,'#7a5230',{sides:8,skin:PLANK,cap:'#c99a5b'}).limb(V(0,6,0),V(0,6,-15.2),6,6,'#7a5230',{sides:8,cap:'#c99a5b'}),
    fern:k=>{for(let i=0;i<14;i++){const a=i*.45+k.rnd()*.2,r=9+k.rnd()*5,h=8+k.rnd()*6,c=Math.cos(a),s=Math.sin(a),w=2.6,A=V(-s*w,0,c*w),B=V(s*w,0,-c*w),T=V(c*r,h*.5,s*r),M=V(c*r*.55,h,s*r*.55);const n=V(0,1,0);for(const[p,q,t]of[[A,B,M],[B,A,M]])k.tri(p,q,t,[0,0],[1,0],[1,1],GREEN[1+i%2],0,n,n,n);for(const[p,q,t]of[[M.clone().add(A),M.clone().add(B),T],[M.clone().add(B),M.clone().add(A),T]])k.tri(p,q,t,[0,0],[1,0],[1,1],GREEN[2+i%2],0,n,n,n)}},
    bush:k=>{k.clump(-6,7,2,9,GREEN,16);k.clump(6,7,-1,9,GREEN,16);k.clump(0,12,0,10,GREEN,20)},
    fountain:k=>{const r=(y,a,b,h,c,o)=>k.tube(0,y,0,a,b,h,c,{sides:14,...o});r(0,31,31,5,'#6f7560',{skin:STONE,cap:'#8a9070'});r(5,28,28,9,'#8a9070',{skin:STONE,cap:'#c3c79c'});r(14,30,30,3,'#a9ad85',{cap:'#c3c79c'});r(17.1,24,24,.3,'#1d5f78',{cap:'#2f9fb8',skin:GLOW*.5});
      r(14,7,5,16,'#a9ad85',{skin:STONE});r(30,5,13,5,'#8a9070',{cap:'#c3c79c'});r(35.1,10,10,.3,'#3fc3d4',{cap:'#5fdbe6',skin:GLOW*.6});r(35,3,2,7,'#a9ad85')},
    // the guild hall: stone foot, timber walls, a big red roof, lit windows and a board over the door
    guild:k=>{const W_='#8a5f38',D='#4a2f1c';k.box(0,0,-60,188,20,118,'#8f8d82',1);k.box(0,20,-60,182,66,112,W_,2);for(const x of[-91,-46,46,91])for(const z of[-4,-116])k.box(x,18,z,8,70,8,D,2);k.box(0,82,-4,190,8,8,D,2);k.roof(0,86,-60,110,70,140,'#8a3426',W_);
      k.box(0,0,-1,34,48,4,D,0);k.box(0,0,1.5,26,43,3,'#6b452a',2);k.box(8,20,3.5,3,3,2,'#f6c945',.5);k.box(0,0,8,46,5,16,'#a5a397',1);for(const x of[-72,-44,44,72]){k.box(x,38,-3,20,26,4,D,0);k.box(x,41,-1.2,14,20,3,'#ffcf5a',.5);k.box(x,41,.6,2,20,1,D,0)}
      for(const s of[-1,1]){k.box(s*94,38,-60,4,24,18,'#ffcf5a',.5);k.box(s*30,46,4,4,4,10,D,0);k.box(s*30,34,10,8,12,8,'#ffcf5a',.5)}k.box(62,120,-84,20,62,20,'#8f8d82',1);k.box(62,182,-84,24,6,24,'#6c6a60',1);
      for(const x of[-112,-100]){k.tube(x,0,6,8,8,20,'#7a5230',{sides:9,skin:2});k.tube(x,6,6,8.6,8.6,2.5,'#6c6a60',{sides:9})}},
    // the temple: three broad steps, columns all round, a golden gable and dome with the sun on top
    temple:k=>{const M_='#f3ecd8',N_='#ddd3b6',G='#f2c21a',D='#b07d10';for(let i=0;i<3;i++)k.box(0,i*6,-128,448-i*16,6,262-i*14,i%2?N_:M_,1);
      k.box(0,18,-134,344,96,176,'#cfc5a8',1);k.box(0,18,-44,70,78,6,D,0);k.box(0,18,-41.5,56,70,4,'#fff0a0',.5);for(const x of[-110,110]){k.box(x,42,-45,34,46,4,D,0);k.box(x,46,-43.5,24,38,4,'#ffe98a',.5)}
      for(const z of[-22,-232])for(let i=0;i<8;i++){const x=-182+i*52;k.box(x,18,z,26,6,26,N_,0);k.tube(x,24,z,10.5,9,84,M_,{sides:10});k.box(x,108,z,26,7,26,G,0)}
      for(const x of[-182,182])for(let i=1;i<5;i++){const z=-22-i*42;k.box(x,18,z,26,6,26,N_,0);k.tube(x,24,z,10.5,9,84,M_,{sides:10});k.box(x,108,z,26,7,26,G,0)}
      k.box(0,115,-127,410,14,246,M_,1);k.box(0,129,-127,418,5,254,G,0);k.roof(0,134,-127,214,62,256,'#e0b030','#efe6cc');
      k.push(0,160,2.5,0,Math.PI/2);k.tube(0,0,0,15,15,3,G,{sides:16,skin:.5});k.pop();
      k.tube(0,160,-127,76,76,34,M_,{sides:20,skin:1});k.tube(0,194,-127,80,80,6,G,{sides:20});for(let i=0;i<6;i++){const a=i*.2618,b=a+.2618;k.tube(0,200+Math.sin(a)*72,-127,Math.cos(a)*74,Math.max(.2,Math.cos(b)*74),(Math.sin(b)-Math.sin(a))*72,i%2?'#e0b030':G,{sides:20,cap:false,smooth:false})}
      k.tube(0,270,-127,5,4,20,M_,{sides:8});k.box(0,290,-127,16,16,16,'#fff3a8',.5);for(let i=0;i<8;i++){const a=i*.785;k.push(0,298,-127,0,0,a);k.pile(0,10,0,4,.4,12,G,0);k.pop()}},
    orb:k=>{k.box(0,0,0,18,4,18,'#6f6d64');k.pile(0,4,0,14,11,14,'#8f8d82');k.box(0,18,0,17,4,17,'#b5b3a6')},
    ball:k=>{k.clump(0,0,0,8,['#2c86b4','#4aa9d6','#8fe0ff','#d8faff'],0,1);for(let i=0;i<k.u.length;i+=3)k.u[i+2]=GLOW},
    chest:k=>{k.box(0,0,0,24,10,16,'#7a4c26',PLANK);k.pile(0,10,0,24,18,6,WOOD,PLANK);k.box(0,8.5,0,25,2.6,17,GOLD);for(const s of[-1,1]){k.box(s*10.5,0,0,2.5,11,17,'#5a3b28')}k.box(0,5,8.6,5,6,1.6,GOLD);k.box(0,6,9.4,1.8,3,1,INKY)},
    soul:k=>{const a=k.rnd;for(const[y,h]of[[6,7],[6,-6]])for(let i=0;i<4;i++){const p=i*1.571,q=p+1.571,A=V(Math.cos(p)*4.2,y,Math.sin(p)*4.2),B=V(Math.cos(q)*4.2,y,Math.sin(q)*4.2),T=V(0,y+h,0);h>0?k.tri(B,A,T,[0,0],[1,0],[1,1],i%2?'#ff5a6e':'#d9203c',GLOW):k.tri(A,B,T,[0,0],[1,0],[1,1],i%2?'#b3142e':'#8a0f26',GLOW)}},
    dais:k=>{k.tube(0,0,0,33,31,3,'#6c6480',{sides:12,cap:'#8d7fae'});k.tube(0,3,0,26,26,1,'#4a3f66',{sides:12,cap:'#3a2f5c'})},
    spikes:k=>{for(let i=0;i<8;i++){const a=i*.785+.39;k.push(Math.cos(a)*29,2,Math.sin(a)*29,-a);k.pile(0,0,0,5,0,9,i%2?'#6fe6ff':'#c9a6ff',GLOW);k.pop()}},
    shroom0:k=>shroom(k,1.2,'#5aebd7'),shroom1:k=>shroom(k,.9,'#5aebd7'),shroom2:k=>shroom(k,1,'#be82ff'),
    bush20:k=>blueBush(k,.8),bush21:k=>blueBush(k,1),bush22:k=>blueBush(k,1.25),
    rub0:k=>RUB(k,0),rub1:k=>RUB(k,1),rub2:k=>RUB(k,2),rub3:k=>RUB(k,3)};
  MODELS.G1=MODELS.G0;
  function shroom(k,s,c){k.tube(0,0,0,4*s,3*s,12*s,'#d9e4dd',{sides:6});k.tube(0,10*s,0,14*s,15*s,3*s,c,{sides:10,skin:GLOW*.55});k.tube(0,13*s,0,15*s,10*s,5*s,c,{sides:10,skin:GLOW*.55});k.tube(0,18*s,0,10*s,2*s,3*s,c,{sides:10,skin:GLOW*.55});
    for(const[a,r,y]of[[.6,10,16],[2.4,8,18],[4,10.5,15.5],[5.3,7,18.5]])k.box(Math.cos(a)*r*s,y*s,Math.sin(a)*r*s,4*s,2*s,4*s,'#ffffff',GLOW)}
  function blueBush(k,s){for(const[x,z,y,r]of[[-12,3,9,15],[12,1,9,14],[0,-3,16,17]])k.clump(x*s,y*s,z*s,r*s,BLUE,24)}
  // bare trees: the same crooked forking limbs as the drawn ones, now branching in every direction
  [.85,.95,1.05,1.2].forEach((s,i)=>MODELS['dead'+i]=k=>{const grow=(a,tilt,az,l,w,d)=>{const dir=V(Math.sin(tilt)*Math.cos(az),Math.cos(tilt),Math.sin(tilt)*Math.sin(az)),b=a.clone().addScaledVector(dir,l),mid=a.clone().addScaledVector(dir,l*.68),c=TRUNK[d%2?1:2];
        if(l>25){const bend=mid.clone().add(V((k.rnd()-.5)*l*.14,0,(k.rnd()-.5)*l*.14));k.limb(a,bend,w*.5,w*.38,d?TRUNK[1]:TRUNK[1],{sides:d<2?6:4,cap:false,skin:d<2?PLANK:0});k.limb(bend,b,w*.38,w*.28,c,{sides:d<2?6:4,cap:false});mid.copy(bend)}else k.limb(a,b,w*.48,w*.2,c,{sides:3,cap:false});
        if(d<5&&w>3.2){grow(b,tilt*.55+.42+k.rnd()*.35,az+k.rnd()*1.1-.55,l*.68,w*.58,d+1);grow(mid,tilt*.5+.72+k.rnd()*.35,az+2.1+k.rnd()*1.8,l*.62,w*.54,d+1)}};
      const az=k.rnd()*6.28;grow(V(0,-2,0),.06,az,84*s,22*s,0);for(let j=0;j<5;j++){const a=j*1.257+k.rnd();k.limb(V(Math.cos(a)*5*s,13*s,Math.sin(a)*5*s),V(Math.cos(a)*20*s,-1,Math.sin(a)*20*s),5*s,1.5,TRUNK[1],{sides:4,cap:false})}});
  [.65,.72,.82].forEach((s,i)=>MODELS['oak'+i]=k=>{const S=s*2,h=52*S;k.tube(0,-1,0,10*S,7.5*S,h*.5,TRUNK[1],{sides:7,skin:PLANK,cap:false});k.tube(0,h*.5-1,0,7.5*S,7*S,h*.5,TRUNK[1],{sides:7,skin:PLANK,cap:false});
      for(let j=0;j<5;j++){const a=j*1.257+k.rnd()*.6;k.limb(V(Math.cos(a)*6*S,11*S,Math.sin(a)*6*S),V(Math.cos(a)*17*S,-1,Math.sin(a)*17*S),4*S,1,TRUNK[1],{sides:4,cap:false})}
      for(const[x,y,z,r]of[[-25,2,6,20],[25,3,4,20],[-10,13,-16,21],[13,12,17,21],[2,0,-24,19],[-6,1,24,19],[0,16,0,26],[1,33,0,17]])k.clump(x*S,h+y*S*.95,z*S,r*S,BLUE,46)});
  const made=new Map(),seedOf=s=>{let n=7;for(const c of s)n=(n*31+c.charCodeAt(0))%99991;return n+1};
  return{V,GLOW,Kit,has:key=>!!MODELS[key],add(key,f){MODELS[key]=f},
    get(key){let G=made.get(key);if(G)return G;const k=new Kit(seedOf(key)),[kind,col,v]=key.split('|');
      if(kind==='banner'){k.box(0,0,0,9,3,9,'#6f6d64');k.box(0,3,0,4,54,4,INKY);k.box(11,54,0,26,4,4,INKY);k.box(14,26,0,18,28,2,INKY);k.box(14,28,0,15,26,3,col);for(const z of[1.6,-1.6])z>0?k.tri(V(14,18,z),V(21.5,28,z),V(6.5,28,z),[0,0],[1,0],[1,1],col,0):k.tri(V(14,18,z),V(6.5,28,z),V(21.5,28,z),[0,0],[1,0],[1,1],col,0);k.box(14,38,0,6,6,4,GOLD)}
      else if(kind==='stall'){stallBase(k,70,34,col,46);['#c8463c','#e0a33a','#6f9d45','#c8463c','#e0a33a'].forEach((c,i)=>{k.box(-26+i*13,23,11,10,3,13,WOOD2);k.box(-26+i*13,25,11,8,4,10,c)})}
      else if(kind==='shop'){stallBase(k,94,40,col,68);for(const x of[-36,-22,22,36]){if(v==='potion'){const c=x%4?'#4aa9d6':'#e0503f';k.tube(x,23,14,4.5,4.5,7,c,{sides:6,skin:GLOW*.6});k.tube(x,30,14,2,2,4,'#c99a5b',{sides:5})}
          else if(v==='armour'){k.push(x,23,13,0,-.25);k.box(0,2,0,11,10,2.5,'#a9b0b8');k.pile(0,-2,0,3,8,4,'#a9b0b8',0);k.box(0,5,1.5,4,4,1.5,GOLD);k.pop()}
          else{k.box(x,23,14,2.5,11,2.5,'#8b5a2b');k.box(x,32,14,11,6,5,x%4?'#8f8d82':'#c9d0da')}}}
      else MODELS[kind](k);
      made.set(key,G=k.geometry());return G}}
})();
