"use strict";
// ---- Ruin Runner 3D view ----
// Replaces only the drawing of the world. The game rules, maps, AI, HUD and menus are untouched in index.html.
// Walls, ground, houses and light are real 3D; heroes and monsters are the original sprites standing up as cards.
// 1 world unit = 1 game pixel. Game x -> X, game y -> Z, height -> Y.
{
const LOOKS=[ // press N to cycle
  {name:'A  Classic tilt',yaw:0,pitch:52,zoom:1,px:1},
  {name:'B  Corner diorama',yaw:45,pitch:44,zoom:1.1,px:2},
  {name:'C  Low and close',yaw:0,pitch:38,zoom:1.45,px:1}];
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
THREE.ColorManagement.enabled=false;      // stay in the same colour space as the 2D art
let look=0,yaw=0,yawTo=0,pitch=LOOKS[0].pitch*PI/180,zoom=1,pxSize=1;
try{look=clamp(+localStorage.getItem('ruin-runner-look')||0,0,2)}catch(e){}

// ---- canvases: 3D behind, the game's own canvas (HUD) in front ----
const glc=document.createElement('canvas');glc.id='c3d';glc.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;image-rendering:pixelated;display:none';
document.body.prepend(glc,cv,hudCv);cv.style.position='relative';   // first in the page, so every menu, book and button stays on top and clickable
let renderer=null;
try{renderer=new THREE.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance'})}catch(e){console.warn('3D is not available here, staying in 2D',e)}
if(renderer){
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.BasicShadowMap;renderer.autoClear=false;
const scene=new THREE.Scene(),cam3=new THREE.OrthographicCamera(-1,1,1,-1,1,6000);
const rt=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.HalfFloatType,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});

// ---- light ----
const sun=new THREE.DirectionalLight(0xffffff,1),hemi=new THREE.HemisphereLight(0xffffff,0x888888,1),SHADOW=1150;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0012;sun.shadow.normalBias=1.5;
Object.assign(sun.shadow.camera,{left:-SHADOW,right:SHADOW,top:SHADOW,bottom:-SHADOW,near:1,far:4000});
scene.add(sun,sun.target,hemi);
const LAMPS=8,lamps=Array.from({length:LAMPS},()=>{const l=new THREE.PointLight(0xffffff,0,100,0);scene.add(l);return l});
const steps=new THREE.DataTexture(new Uint8Array([0,0,0,0,135,190,240,255]),8,1,THREE.RedFormat);steps.minFilter=steps.magFilter=THREE.NearestFilter;steps.needsUpdate=true;

// ---- shared shader extras: snow on upward faces, drifting cloud shadow, glinting pools ----
const mirror=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.HalfFloatType}),camM=new THREE.OrthographicCamera(-1,1,1,-1,1,6000);
const U={uMir:{value:mirror.texture},uRes:{value:new THREE.Vector2(4,4)},uDay:{value:1},uT:{value:0},uSnow:{value:0},uCloud:{value:.3},uWet:{value:0},uGloss:{value:0},uNight:{value:0},uRoof:{value:new THREE.Vector4()}};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
function worldly(mat,{water=false}={}){
  mat.customProgramCacheKey=()=>(water?'water ':'dry ')+mat.onBeforeCompile.toString().length;   // or the floor borrows the sign's shader and loses its water
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN;')
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
      #ifdef USE_INSTANCING
      w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
      #endif
      vW=(modelMatrix*w_).xyz;vN=normalize(n_);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN;uniform vec4 uRoof;uniform float uT,uSnow,uCloud,uWet,uDay,uGloss,uNight;float pud_=0.;uniform sampler2D uMir;uniform vec2 uRes;vec3 wet_=vec3(0.);float isW_=0.;'+NOISE)
      .replace('#include <map_fragment>',`#include <map_fragment>
      ${water?`float blue=min(diffuseColor.b,diffuseColor.g+.02)-diffuseColor.r;
      if(blue>.13&&diffuseColor.b>.3){isW_=1.;
        float w=vn(vec2(vW.x*.045+uT*.3,vW.z*.13+sin(uT*.5+vW.x*.02))),rip=(w-.5)*7.;
        vec2 m_=vec2(gl_FragCoord.x+floor(rip),uRes.y-gl_FragCoord.y+floor(rip*.6))/uRes;vec4 mir=texture2D(uMir,m_);   // the world upside down
        // short strokes that drift and wink, a few at a time
        vec2 c_=vec2(floor((vW.x+floor(vW.z/5.)*23.)/26.),floor(vW.z/5.));float ph=h21(c_),on_=step(.72,ph)*smoothstep(.2,1.,sin(uT*(.7+ph)+ph*40.)),lx=mod(vW.x+floor(vW.z/5.)*23.,26.),line=on_*step(abs(lx-13.),4.+6.*ph)*step(mod(vW.z,5.),1.7);
        wet_=mix(mix(vec3(.10,.27,.34),vec3(.16,.38,.44),step(.5,w))*uDay,mir.rgb,mir.a>.01?.62:.0)+line*vec3(.5,.66,.66)*(.25+.75*uDay);float ice_=smoothstep(.35,1.,uSnow);if(ice_>0.){vec2 z_=floor(vW.xz/3.);float crack=step(abs(vn(z_*.13)-.5),.018)+step(abs(vn(z_*.09+40.)-.5),.014);vec3 i_=mix(vec3(.58,.76,.86),vec3(.90,.95,.99),smoothstep(.45,.62,vn(z_*.07+9.)))*(.35+.65*uDay);wet_=mix(wet_,mix(i_,vec3(.40,.60,.72)*(.35+.65*uDay),clamp(crack,0.,1.)*.6),ice_*.86);}diffuseColor.rgb=vec3(.16,.38,.44);}
      else{vec2 p_=floor(vW.xz/2.)*2.;float n_=vn(p_*.0125+3.)*.6+vn(p_*.034)*.3+vn(p_*.11)*.1;pud_=smoothstep(.70-uWet*.17,.735-uWet*.17,n_)*step(.12,uWet)*(1.-smoothstep(.15,.5,uSnow));diffuseColor.rgb*=1.-uWet*.2-pud_*.28;}`:''}
      float keep_=1.;`)
      .replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
      if(uSnow>.005&&isW_<.5){float up_=smoothstep(.16,.46,vN.y),roof_=step(uRoof.x,vW.x)*step(vW.x,uRoof.z)*step(uRoof.y,vW.z)*step(vW.z,uRoof.w)*step(vW.y,53.);
        vec2 c_=floor((vW.xz+vW.y*.31)/3.);float q_=vn(c_*.11)*.62+vn(c_*.43)*.28+h21(c_)*.1,lie_=smoothstep(1.-uSnow*1.12,1.12-uSnow*1.12,q_),k_=(1.-roof_)*keep_;
        vec3 sno_=mix(vec3(.80,.87,.97),vec3(.97,.985,1.),vn(c_*.19+7.));
        diffuseColor.rgb=mix(diffuseColor.rgb,sno_,k_*max(up_*max(lie_*.95,min(uSnow,1.)*.35),(1.-up_)*uSnow*.1));}`)
      .replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
      float cl=smoothstep(.45,.62,vn(vW.xz*.0021+uT*.012)*.65+vn(vW.xz*.0063-uT*.017)*.35);reflectedLight.directDiffuse*=1.-uCloud*cl;`)
      .replace('#include <opaque_fragment>',`if(isW_>.5)outgoingLight=wet_+reflectedLight.directDiffuse*.22;
      ${water?`else if(uWet>.05&&uSnow<.5){float shine_=max(pud_*.62,uGloss*(.16+.16*vn(floor(vW.xz/2.)*.09)))*(1.-uSnow);
        vec2 rp_=vec2(vn(vW.xz*.09+uT*1.3)-.5,vn(vW.zx*.09-uT*1.1)-.5)*(2.5+6.*uGloss)*(1.-pud_*.5);vec4 mi_=texture2D(uMir,(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)+floor(rp_))/uRes);
        vec3 sky_=mix(vec3(.10,.14,.22),vec3(.58,.68,.80),uDay);outgoingLight=mix(outgoingLight,mi_.a>.01?mi_.rgb*1.06:sky_,shine_);outgoingLight+=pud_*.05*uDay;}`:''}
      #include <opaque_fragment>`)};
  return mat}
const toon=(o,x)=>worldly(new THREE.MeshToonMaterial({gradientMap:steps,...o}),x);
function tex(c,pre=false){const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.premultiplyAlpha=pre;t.flipY=false;return t}

// ---- a growable pile of quads, rebuilt every frame ----
class Quads{
  constructor(max,mat,{foot=false}={}){this.max=max;this.n=0;const a=(k)=>{const b=new THREE.BufferAttribute(new Float32Array(max*4*k),k);b.setUsage(THREE.DynamicDrawUsage);return b};
    const G=this.geo=new THREE.BufferGeometry();this.pos=a(3);this.uv=a(2);this.col=a(4);G.setAttribute('position',this.pos);G.setAttribute('uv',this.uv);G.setAttribute('color',this.col);
    if(foot){this.foot=a(4);G.setAttribute('foot',this.foot)}
    const nrm=new Float32Array(max*12);for(let i=1;i<nrm.length;i+=3)nrm[i]=1;G.setAttribute('normal',new THREE.BufferAttribute(nrm,3));
    const ix=new Uint32Array(max*6);for(let i=0;i<max;i++)ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);G.setIndex(new THREE.BufferAttribute(ix,1));
    this.mesh=new THREE.Mesh(G,mat);this.mesh.frustumCulled=false;scene.add(this.mesh)}
  // corners run top-left, top-right, bottom-right, bottom-left
  add(c,u0,v0,u1,v1,rgba,foot){if(this.n>=this.max)return;const i=this.n++*4,P_=this.pos.array,V=this.uv.array,C=this.col.array;
    P_.set(c,i*3);V.set([u0,v0,u1,v0,u1,v1,u0,v1],i*2);for(let k=0;k<4;k++){C.set(rgba,(i+k)*4);if(foot)this.foot.array.set(foot,(i+k)*4)}}
  flush(){this.geo.setDrawRange(0,this.n*6);for(const a of[this.pos,this.uv,this.col,this.foot])if(a&&this.n){a.clearUpdateRanges();a.addUpdateRange(0,this.n*4*a.itemSize);a.needsUpdate=true}this.n=0}}

// ---- sprite sheets. "still" keeps pictures that never change; "live" is redrawn each frame by the game's own code ----
const still=canvas(2048,2048),stillG=still.getContext('2d'),live=canvas(2048,2048),liveG=live.getContext('2d'),fxc=canvas(1024,1024),fxG=fxc.getContext('2d');
const stillT=tex(still),liveT=tex(live),fxT_=tex(fxc,true);
{const real=liveG.createRadialGradient.bind(liveG);liveG.createRadialGradient=(...a)=>{const q=real(...a);q.addColorStop=()=>{};return q}}   // painted glows are real light here
const shelf=(W,H_)=>({W,H:H_,x:0,y:0,h:0,reset(){this.x=this.y=this.h=0},take(w,h){w=Math.ceil(w)+2;h=Math.ceil(h)+2;if(this.x+w>this.W){this.x=0;this.y+=this.h;this.h=0}if(this.y+h>this.H)return null;const r=[this.x+1,this.y+1];this.x+=w;this.h=Math.max(this.h,h);return r}});
const stillS=shelf(2048,2048),liveS=shelf(2048,2048),fxS=shelf(1024,1024);let stillAt=new Map();
const BAYER=`float bayer(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[k])+.5)/16.;}`;
function cardMat(map){const m=new THREE.MeshLambertMaterial({map,alphaTest:.45,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 foot;varying float vFade;')
      .replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(foot.xyz,1.);vFade=foot.w;')
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <fog_vertex>','vViewPosition=-(viewMatrix*vec4(foot.xyz,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFade;'+BAYER)
      .replace('#include <alphatest_fragment>','if(vFade<1.?diffuseColor.a*vFade<bayer(gl_FragCoord.xy):diffuseColor.a<.45)discard;')
      .replace('vec3 normal = normalize( vNormal );','vec3 normal = normalize( vNormal );')
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal_=normal;\nfloat faceDirection=1.;vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=.5;')};   // .5 marks a sprite so the outline pass leaves it alone
  return m}
const casterMat=map=>new THREE.MeshBasicMaterial({map,alphaTest:.45,side:THREE.DoubleSide,colorWrite:false,depthWrite:false});
const cards={still:new Quads(1500,cardMat(stillT),{foot:true}),live:new Quads(500,cardMat(liveT),{foot:true})};
const casts={still:new Quads(1500,casterMat(stillT)),live:new Quads(500,casterMat(liveT))};
for(const k in cards){cards[k].mesh.receiveShadow=true;casts[k].mesh.castShadow=true}
// flat marks on the floor and soft glows share one tiny picture: soft dot, ring, square
const dotC=canvas(192,64);{const q=dotC.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);
  q.strokeStyle='#fff';q.lineWidth=5;q.beginPath();q.arc(96,32,28,0,7);q.stroke();q.fillStyle='#fff';q.fillRect(128,0,64,64)}
const dotT=tex(dotC),flats=new Quads(700,new THREE.MeshBasicMaterial({map:dotT,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));
const glows=new Quads(2200,new THREE.MeshBasicMaterial({map:dotT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
const spells=new Quads(60,new THREE.MeshBasicMaterial({map:fxT_,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));
flats.mesh.renderOrder=1;glows.mesh.renderOrder=3;spells.mesh.renderOrder=4;

// ---- solid props (models.js): each frame, the ones on screen are handed to the graphics card in one go per kind ----
const skinC=canvas(256,64);{const q=skinC.getContext('2d'),P_=(v,x,y,w,h)=>{q.fillStyle='rgb('+v+','+v+','+v+')';q.fillRect(x,y,w,h)};P_(246,0,0,256,64);
  for(let i=0;i<70;i++)P_(i%2?228:255,hash(i,3)*31*2|0,hash(i,4)*31*2|0,2+(i%3)*2,2);                                                        // plain grain
  for(let j=0,y=0;y<64;j++,y+=8){P_(178,64,y,64,2);for(let i=0;i<5;i++){const x=(i*16+(j%2)*8)%64;P_(178,64+x,y,2,8);P_(232+(hash(i,j)*23|0),66+x,y+2,Math.min(14,62-x),4);P_(255,66+x,y+6,Math.min(12,62-x),2)}}   // stone courses
  for(let x=0;x<64;x+=8){P_(185,128+x,0,2,64);P_(255,132+x,0,2,64);P_(215,128+x+(hash(x,1)*5|0)+2,hash(x,2)*50|0,2,10)}                          // planks
  for(let j=0,y=0;y<64;j++,y+=8){P_(170,192,y,64,2);for(let x=(j%2)*4;x<64;x+=8){P_(195,192+x,y,2,8);P_(222+(hash(x,j)*33|0),194+x,y+2,Math.min(6,62-x),6)}}}   // shingles
const skinT=new THREE.CanvasTexture(skinC);skinT.minFilter=skinT.magFilter=THREE.NearestFilter;skinT.generateMipmaps=false;skinT.flipY=false;
const propMat=toon({vertexColors:true,side:THREE.DoubleSide});{const was=propMat.onBeforeCompile;propMat.onBeforeCompile=s=>{was(s);s.uniforms.tK={value:skinT};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 skin;attribute float aFade;varying vec3 vK;varying float vFade;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=skin;vFade=aFade;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tK;varying vec3 vK;varying float vFade;'+BAYER)
    .replace('#include <color_fragment>','#include <color_fragment>\nif(vFade<1.&&vFade<bayer(gl_FragCoord.xy))discard;bool fig=vK.z<-.5;if(fig)keep_=.12;keep_*=1.-clamp(vK.z-floor(vK.z+.01),0.,.5)*1.6*(fig?0.:1.);float ks=fig?0.:floor(vK.z+.01),kg=fig?.5:(vK.z-ks)*2.;diffuseColor.rgb*=mix(texture2D(tK,vec2(ks*.25+(mod(floor(vK.x),64.)+.5)/256.,(mod(floor(vK.y),64.)+.5)/64.)).rgb,vec3(1.),step(.4,kg));if(vFade>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.82,1.),.55);else if(vFade>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.6);')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat win_=fig?0.:step(.86,kg)*step(kg,.94),on_=step(.4,h21(floor((vW.xz+3.)/36.)+floor(vW.y/44.)*7.3));if(win_>.5)diffuseColor.rgb*=mix(1.,mix(.28,1.1,on_),uNight);\ntotalEmissiveRadiance+=diffuseColor.rgb*(win_>.5?mix(.22,on_*1.25,uNight):fig?0.:max(0.,kg)*.75);').replace('#include <opaque_fragment>','#include <opaque_fragment>\nif(vK.z<-.5)gl_FragColor.a=.5;')}}
const props=new Map(),PM=new THREE.Matrix4(),PQ=new THREE.Quaternion(),PE=new THREE.Euler(),PV=new THREE.Vector3(),PS=new THREE.Vector3();
function prop(key,x,y,z,ry=0,s=1,fade=1,sy=s,tx=0,tz=0){let b=props.get(key);if(!b){const G=Kit3.get(key).clone(),max=/^(dead|oak|bush2|soul|flower|bed|c~(leg|arm|wleg))/.test(key)?260:90;b={n:0,max,fade:new THREE.InstancedBufferAttribute(new Float32Array(max),1)};G.setAttribute('aFade',b.fade);
    b.mesh=new THREE.InstancedMesh(G,propMat,max);b.mesh.castShadow=b.mesh.receiveShadow=true;b.mesh.frustumCulled=false;scene.add(b.mesh);props.set(key,b)}
  if(b.n>=b.max)return;b.fade.array[b.n]=fade;b.mesh.setMatrixAt(b.n++,x.isMatrix4?x:PM.compose(PV.set(x,y,z),PQ.setFromEuler(PE.set(tx,ry,tz,'YXZ')),PS.set(s,sy,s)))}
const put=(key,m,fade=1)=>prop(key,m,0,0,0,1,fade);
// townsfolk stand their ground: they keep facing down the street whichever way you look
const folk=new Map();function person(cls,race,sex,x,y,z,t,gear,ry=0){const id=cls+race+sex+(x|0);let e=folk.get(id);if(!e)folk.set(id,e={});Act3.person(put,e,Chars3.body(race,cls,sex,0),{x,y:z,z:y,ry,dt:.016,t:t+x,gear})}
function flushProps(){for(const b of props.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;b.mesh.instanceMatrix.needsUpdate=true;b.fade.needsUpdate=true;b.n=0}}
const pal2=(img,list)=>Math.max(0,list.indexOf(img));
{const was=drawOrb;drawOrb=function(...a){if(!capturing)was(...a)}}                       // the town orbs are models now
// flames that flicker: a few glowing tongues, resized every frame
const burn=(x,y,z,s,t)=>{const f=Math.sin(t*11+x)*.14;prop('flame',x,y,z,t*2+x,s*(1-f*.4),1,s*(1+f));dot(x,y+10*s,z,38*s,'#ff9632',.3);for(let i=0;i<3;i++){const k=(t*.9+i*.33+x*.01)%1;dot(x+Math.sin(i*2+t*3)*7*s,y+10*s+k*34*s,z,1.6,'#ffc85a',1-k,2)}};

// ---- camera helpers ----
let rx=1,rz=0,sp=1,cp=1,dir=[0,1,0],lr=[1,0];        // screen-right on the floor, sin/cos pitch, towards the eye, across the light
const seenBy=(vx,vy)=>[vx*rx+vy*rz,-vx*rz+vy*rx];   // a floor direction as the eye sees it: [right, towards you]
const toWorld=(sx,sy)=>[sx*rx-sy*rz,sx*rz+sy*rx];
// an upright picture standing at floor point (x,z), y units up. ox,oy = where its feet are inside the picture
function card(kind,x,y,z,u,v,w,h,ox,oy,{fade=1,flip=false,bias=12,fixed=false,cast=true}={}){
  const S=2048,SH=2048,ax=fixed?1:rx,az=fixed?0:rz,bx=x+dir[0]*bias,by=y+dir[1]*bias,bz=z+dir[2]*bias,l=-ox,r=w-ox,t=oy/cp,b=(oy-h)/cp;
  const u0=(flip?u+w:u)/S,u1=(flip?u:u+w)/S,v0=v/SH,v1=(v+h)/SH;
  cards[kind].add([bx+ax*l,by+t,bz+az*l,bx+ax*r,by+t,bz+az*r,bx+ax*r,by+b,bz+az*r,bx+ax*l,by+b,bz+az*l],u0,v0,u1,v1,[1,1,1,1],[x+sunDir[0]*9,y+10,z+sunDir[2]*9,fade]);
  if(cast&&fade>.6){const qx=fixed?1:lr[0],qz=fixed?0:lr[1],T_=oy*.95,B=Math.max(-2,oy-h);casts[kind].add([x+qx*l,y+T_,z+qz*l,x+qx*r,y+T_,z+qz*r,x+qx*r,y+B,z+qz*r,x+qx*l,y+B,z+qz*l],u0,v0,u1,v1,[1,1,1,1])}}
function picture(img,x,y,z,oy,o){let a=stillAt.get(img);if(!a){const w=img.width,h=img.height;if(!w)return;const p_=stillS.take(w,h);if(!p_)return;stillG.drawImage(img,p_[0],p_[1]);stillT.needsUpdate=true;stillAt.set(img,a=[p_[0],p_[1],w,h])}
  card('still',x,y,z,a[0],a[1],a[2],a[3],a[2]/2,oy??a[3],o)}
const Rplain=R;let capturing=false;
R=function(c,x,y,w,h){if(capturing&&typeof c==='string'&&(c.startsWith('rgba(4,14,12')||c.startsWith('rgba(0,0,0,.')))return;Rplain(c,x,y,w,h)};   // no painted shadows on cards
function pen(ctx,S,w,h,ox,oy,x,y,fn){const at=S.take(w,h);if(!at)return null;const was=g;ctx.save();ctx.beginPath();ctx.rect(at[0],at[1],w,h);ctx.clip();ctx.translate(at[0]+ox-Math.round(x),at[1]+oy-Math.round(y));
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;g=ctx;capturing=ctx===liveG;try{fn()}finally{g=was;capturing=false;ctx.restore()}return at}
// let the game draw something at its own x,y, then stand that picture up in the world
function act(o,w,h,ox,oy,fn,{z=0,feet=10,dz=0,...opt}={}){const a=pen(liveG,liveS,w,h,ox,oy,o.x,o.y,fn);if(a)card('live',o.x,z,o.y+dz,a[0],a[1],w,h,ox,oy+feet,opt)}
function spell(x,y,z,w,h,ox,oy,fn){const a=pen(fxG,fxS,w,h,ox,oy,x,z,()=>{g.globalCompositeOperation='lighter';fn()});if(!a)return;
  const bx=x+dir[0]*40,by=y+dir[1]*40,bz=z+dir[2]*40,l=-ox,r=w-ox,t=oy/cp,b=(oy-h)/cp;
  spells.add([bx+rx*l,by+t,bz+rz*l,bx+rx*r,by+t,bz+rz*r,bx+rx*r,by+b,bz+rz*r,bx+rx*l,by+b,bz+rz*l],a[0]/1024,a[1]/1024,(a[0]+w)/1024,(a[1]+h)/1024,[1,1,1,1])}
const RGB=new Map(),rgb=s=>{let c=RGB.get(s);if(!c){if(s[0]==='#'){const n=parseInt(s.slice(1),16);c=[n>>16,n>>8&255,n&255]}else c=s.replace(/[^\d.,]/g,'').split(',').map(Number);c=c.slice(0,3).map(v=>v/255);RGB.set(s,c)}return c};
function dot(x,y,z,r,col,a=1,cell=0,bias=16){if(a<=0||r<=0)return;const c=rgb(col),bx=x+dir[0]*bias,by=y+dir[1]*bias,bz=z+dir[2]*bias,ux=rz*sp,uy=cp,uz=-rx*sp;
  const X=rx*r,Z=rz*r,A=ux*r,B=uy*r,C=uz*r;glows.add([bx-X+A,by+B,bz-Z+C,bx+X+A,by+B,bz+Z+C,bx+X-A,by-B,bz+Z-C,bx-X-A,by-B,bz-Z-C],cell/3+.002,0,(cell+1)/3-.002,1,[...c,Math.min(1,a)])}
function mark(x,z,r,col,a,cell=0,y=1,sq=1){const c=rgb(col),s=r*sq;flats.add([x-r,y,z-s,x+r,y,z-s,x+r,y,z+s,x-r,y,z+s],cell/3+.002,0,(cell+1)/3-.002,1,[...c,a])}

// ---- building the floor: walls, ground, grass, trees round the edge, houses ----
let floorMesh=null,built=null,world3=new THREE.Group();scene.add(world3);
function wipe(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material){n.material.map&&n.material.map.dispose();n.material.dispose()}});scene.remove(o)}
class Solid{constructor(){this.p=[];this.n=[];this.u=[];this.i=[]}
  quad(c,n,u){const k=this.p.length/3;this.p.push(...c);for(let j=0;j<4;j++)this.n.push(...n);this.u.push(...u);this.i.push(k,k+2,k+1,k,k+3,k+2)}
  tri(c,n,u){const [a,b,d]=[0,3,6].map(i=>c.slice(i,i+3)),e=b.map((v,i)=>v-a[i]),f=d.map((v,i)=>v-a[i]);   // wind it so it faces the way n points
    if((e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]<0){c=[...a,...d,...b];u=[u[0],u[1],u[4],u[5],u[2],u[3]]}
    const k=this.p.length/3;this.p.push(...c);for(let j=0;j<3;j++)this.n.push(...n);this.u.push(...u);this.i.push(k,k+1,k+2)}
  mesh(mat){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));G.setIndex(this.i);
    const m=new THREE.Mesh(G,mat);m.castShadow=m.receiveShadow=true;world3.add(m);return m}}
let grass3=[],rooms3={};
// the rooms behind the doors: a floor cut from the painted ground and walls that only show from the inside
function buildRooms(floorC,F_){for(const k in rooms3)scene.remove(rooms3[k]);rooms3={};for(const k in ROOMS){const q=ROOMS[k],G_=new THREE.Group(),X=(q.x+M)*T,Z=(q.y+M)*T,W=q.w*T,D=q.h*T,Hh=150,c=canvas(W/F_,(D+40)/F_);c.getContext('2d').drawImage(floorC,-X/F_,-Z/F_);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D+40).rotateX(-PI/2).translate(X+W/2,0,Z+(D+40)/2),toon({map:tex(c)}));fl.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v});fl.receiveShadow=true;G_.add(fl);
  const w=canvas(192,150),g_=w.getContext('2d'),R_=(col,x,y,a,b)=>{g_.fillStyle=col;g_.fillRect(x,y,a,b)};
  if(k!=='church'&&k!=='tower'){R_(k==='pub'?'#b08a58':k==='home'?'#d8c49a':'#c2a06e',0,0,192,150);for(let i=0;i<192;i+=4)if(hash(i,3)>.6)R_('rgba(90,60,30,.12)',i,0,4,90);for(let i=0;i<192;i+=48){R_('#4a2f1c',i,0,7,150);R_('#6b452a',i,0,2,150)}R_('#4a2f1c',0,0,192,8);R_('#4a2f1c',0,86,192,7);R_('#734c2b',0,93,192,57);for(let i=0;i<192;i+=12)R_('#5a3a20',i,93,2,57);R_('#3a2412',0,142,192,8)}
  else{const a=k==='church'?['#e9dfc4','#d9cdac','#c9bb96','#f2c21a']:['#4a547c','#414a70','#363e60','#8ff0ff'];R_(a[0],0,0,192,150);for(let j=0;j<10;j++)for(let i=-(j%2);i<6;i++){R_(hash(i,j)>.5?a[1]:a[0],i*32+(j%2)*16+1,j*15+1,30,13);R_('rgba(255,255,255,.16)',i*32+(j%2)*16+1,j*15+1,30,2);R_('rgba(0,0,0,.14)',i*32+(j%2)*16+1,j*15+12,30,2)}R_(a[2],0,0,192,8);R_(a[3],0,10,192,2);R_(a[2],0,136,192,14);for(let i=0;i<192;i+=96){R_(a[2],i,0,12,150);R_('rgba(255,255,255,.2)',i,0,3,150)}}
  const S=new Solid(),u=(len)=>[0,0,len/192,0,len/192,1,0,1],T_=tex(w);T_.wrapS=THREE.RepeatWrapping;const X1=X+W,Z1=Z+D;
  S.quad([X,Hh,Z,X1,Hh,Z,X1,0,Z,X,0,Z],[0,0,1],u(W));S.quad([X,Hh,Z1,X,Hh,Z,X,0,Z,X,0,Z1],[1,0,0],u(D));S.quad([X1,Hh,Z,X1,Hh,Z1,X1,0,Z1,X1,0,Z],[-1,0,0],u(D));
  const m=S.mesh(toon({map:T_,side:THREE.DoubleSide}));world3.remove(m);m.castShadow=false;G_.add(m);scene.add(G_);rooms3[k]=G_}}
// the castle: its own stone on every face, battlements along the outside, towers at the corners
function castleWalls(isW){const castle_=castle||{x:0,y:0,w:MW,h:MH},pick_=castle?castleWall:(x,y)=>['wallG','wallA','wallG','wallC'][hash(x/3|0,y/3|0)*4|0];
  const names=['wallA','wallB','wallC','wallK','wallG'],A=canvas(64,256),q=A.getContext('2d');names.forEach((n,i)=>q.drawImage(wallPic(n),0,i*32));q.drawImage(wallPic('floor'),0,160);q.fillStyle='rgba(255,232,180,.16)';q.fillRect(0,160,48,48);q.fillStyle='#c1a14c';q.fillRect(50,0,14,200);q.fillStyle='#e2c063';q.fillRect(50,0,14,20);q.fillStyle='#876f42';q.fillRect(50,40,14,20);
  const S=new Solid(),uv=(x,y,w,h)=>{const a=(x+.02)/64,b=(x+w-.02)/64,c=(y+.02)/256,d=(y+h-.02)/256;return[a,c,b,c,b,d,a,d]},PLAIN=uv(50,70,6,6),LITE=uv(50,4,6,6),DARK=uv(50,44,6,6);
  const block=(x,z,w,d,y,h)=>{const X=x+w,Z=z+d,Y=y+h;S.quad([x,Y,Z,X,Y,Z,X,y,Z,x,y,Z],[0,0,1],PLAIN);S.quad([X,Y,z,x,Y,z,x,y,z,X,y,z],[0,0,-1],PLAIN);S.quad([X,Y,Z,X,Y,z,X,y,z,X,y,Z],[1,0,0],PLAIN);S.quad([x,Y,z,x,Y,Z,x,y,Z,x,y,z],[-1,0,0],PLAIN);S.quad([x,Y,z,X,Y,z,X,Y,Z,x,Y,Z],[0,1,0],LITE);S.quad([x,y,Z,X,y,Z,X,y,z,x,y,z],[0,-1,0],DARK)};
  const Hw=castle?H:104;if(!castle){const B=canvas(64,256),z=B.getContext('2d');z.drawImage(A,0,0);q.filter='saturate(.18) brightness(.98)';q.clearRect(0,0,64,256);q.drawImage(B,0,0);q.filter='none'}
  const {x:cx,y:cy,w:cw,h:ch}=castle_,V_=(x,y)=>names.indexOf(pick_(x,y))*32;
  for(let y=cy;y<cy+ch;y++)for(let x=cx;x<cx+cw;x++){if(!isW(x,y))continue;const X=x*T,Z=y*T,X1=X+T,Z1=Z+T,u=x%3*16,w=y%3*16;
    S.quad([X,Hw,Z,X1,Hw,Z,X1,Hw,Z1,X,Hw,Z1],[0,1,0],uv(u,160+w,16,16));
    if(!isW(x,y+1))S.quad([X,Hw,Z1,X1,Hw,Z1,X1,0,Z1,X,0,Z1],[0,0,1],uv(u,V_(x,y+1),16,27));
    if(!isW(x,y-1))S.quad([X1,Hw,Z,X,Hw,Z,X,0,Z,X1,0,Z],[0,0,-1],uv(32-u,V_(x,y-1),16,27));
    if(!isW(x+1,y))S.quad([X1,Hw,Z1,X1,Hw,Z,X1,0,Z,X1,0,Z1],[1,0,0],uv(w,V_(x+1,y),16,27));
    if(!isW(x-1,y))S.quad([X,Hw,Z,X,Hw,Z1,X,0,Z1,X,0,Z],[-1,0,0],uv(w,V_(x-1,y),16,27));
    if(!castle){if((x+y)%2===0)block(X+5,Z+5,22,22,Hw,15);continue}
    if(y===cy&&x%1===0)block(X+8,Z,16,10,Hw,12);if(y===cy+ch-1)block(X+8,Z1-10,16,10,Hw,12);if(x===cx)block(X,Z+8,10,16,Hw,12);if(x===cx+cw-1)block(X1-10,Z+8,10,16,Hw,12)}
  for(const d of decor)if(d.type==='tower'){const w=d.s*T,x=d.x-w/2,z=d.y-w,X=x+w,Z=z+w,t_=d.tall;
    for(let a=0;a<w;a+=T)for(let y=0;y<t_;y+=54){const h=Math.min(54,t_-y),v=(1-h/54)*27,U_=uv((a/T%3)*16,(y?0:64)+v,16,27-v),p=x+a,r=z+a,Y=y+h;
      S.quad([p,Y,Z,p+T,Y,Z,p+T,y,Z,p,y,Z],[0,0,1],U_);S.quad([p+T,Y,z,p,Y,z,p,y,z,p+T,y,z],[0,0,-1],U_);S.quad([X,Y,r+T,X,Y,r,X,y,r,X,y,r+T],[1,0,0],U_);S.quad([x,Y,r,x,Y,r+T,x,y,r+T,x,y,r],[-1,0,0],U_)}
    for(let a=0;a<w;a+=T)for(let b=0;b<w;b+=T)S.quad([x+a,t_,z+b,x+a+T,t_,z+b,x+a+T,t_,z+b+T,x+a,t_,z+b+T],[0,1,0],uv(a/T%3*16,160+b/T%3*16,16,16));
    for(let a=0;a<w-8;a+=24){block(x-4+a,Z-8,16,12,t_-6,20);block(x-4+a,z-4,16,12,t_-6,20);block(x-4,z-4+a,12,16,t_-6,20);block(X-8,z-4+a,12,16,t_-6,20)}
    for(const y of[46,96])if(y+30<t_)S.quad([d.x-5,y+24,Z+.6,d.x+5,y+24,Z+.6,d.x+5,y,Z+.6,d.x-5,y,Z+.6],[0,0,1],DARK)}
  S.mesh(toon({map:tex(A),side:THREE.DoubleSide}))}
for(const k in CASTLE_ART)if(!/^(wall|floor|grass|rug)/.test(k))Kit3.add('v~'+k,K=>K.voxels(k));
Kit3.add('v~pillar',k=>{k.box(0,0,0,30,8,30,'#876f42',1);k.tube(0,8,0,11,10,54,'#c1a14c',{sides:8,skin:1});k.box(0,62,0,28,10,28,'#c1a14c',1,'#e2c063')});
let townW=null;   // the town's finished 3D world, ready for the next visit
function buildWorld(){
  if(!floor){for(const b of buildings)Kit3.get(b.kind||'hs~'+[b.folk,b.mw,b.md,b.f,b.v].join('~'));for(const d of decor)if(d.type==='gate')Kit3.get('gate~'+d.race+'~'+d.hw)}   // make every house now, not when you first walk up to it
  if(townW&&world3===townW.g)scene.remove(world3);else wipe(world3);built=ground;
  if(townW&&townW.ground===ground){world3=townW.g;scene.add(world3);grass3=townW.grass;floorMesh=townW.fl;rooms3=townW.rooms;stillS.reset();stillAt=new Map();stillG.clearRect(0,0,2048,2048);stillT.needsUpdate=true;return}
  world3=new THREE.Group();scene.add(world3);
  stillS.reset();stillAt=new Map();stillG.clearRect(0,0,2048,2048);stillT.needsUpdate=true;
  const W=MW*T,D=MH*T,inner=(x,y)=>x>=M&&y>=M&&x<MW-M&&y<MH-M,isW=(x,y)=>y>=0&&x>=0&&y<MH&&x<MW&&map[y][x]===1&&inner(x,y);
  const F_=ground.width<W?2:1,floorC=canvas(W/F_,D/F_),fg=floorC.getContext('2d',{willReadFrequently:true});fg.drawImage(ground.plain||ground,0,0);   // the forest floor is kept at half size
  // soft dark line where the floor meets a wall
  {const a=canvas(W/8,D/8),q=a.getContext('2d');q.fillStyle='#04100c';for(let y=M;y<MH-M;y++)for(let x=M;x<MW-M;x++)if(isW(x,y))q.fillRect(x*4-1,y*4-1,6,6);fg.save();fg.imageSmoothingEnabled=true;fg.globalAlpha=.42;fg.filter='blur('+5/F_+'px)';fg.drawImage(a,0,0,W/F_,D/F_);fg.restore()}
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2).translate(W/2,0,D/2),toon({map:tex(floorC)},{water:!forest}));fl.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v});fl.receiveShadow=true;world3.add(fl);floorMesh=fl;
  const px_=fg.getImageData(0,0,W/F_,D/F_).data;
  // walls: tops and front faces are the game's own painted stone
  const rows=[];if(castle||!floor)castleWalls(isW);else for(let y=M;y<MH-M;y++)if(map[y].some((v,x)=>isW(x,y)))rows.push(y);
  if(rows.length){const topC=canvas(W,rows.length*T),faceC=canvas(W,rows.length*H),tq=topC.getContext('2d'),fq=faceC.getContext('2d'),run=[];
    rows.forEach((y,j)=>{const s=makeStrip(y);tq.drawImage(s,0,0,W,T,0,j*T,W,T);fq.drawImage(s,0,T,W,H,0,j*H,W,H);for(let x=M;x<MW-M;x++)if(isW(x,y)&&!isW(x,y+1))run.push([x,j])});
    const tops=new Solid(),faces=new Solid(),TH=rows.length*T,FH=rows.length*H,uvF=([x,j],flip)=>{const a=(x*T+.02)/W,b=((x+1)*T-.02)/W,c=(j*H+.02)/FH,d=((j+1)*H-.02)/FH;return flip?[b,c,a,c,a,d,b,d]:[a,c,b,c,b,d,a,d]};
    rows.forEach((y,j)=>{for(let x=M;x<MW-M;x++){if(!isW(x,y))continue;const X=x*T,Z=y*T,X1=X+T,Z1=Z+T,u=[X/W,j*T/TH,X1/W,j*T/TH,X1/W,(j+1)*T/TH,X/W,(j+1)*T/TH];
      tops.quad([X,H,Z,X1,H,Z,X1,H,Z1,X,H,Z1],[0,1,0],u);
      const side=k=>run[((k%run.length)+run.length)%run.length];   // other sides borrow a stretch of painted front wall
      if(!isW(x,y+1))faces.quad([X,H,Z1,X1,H,Z1,X1,0,Z1,X,0,Z1],[0,0,1],uvF([x,j]));
      if(!isW(x,y-1))faces.quad([X1,H,Z,X,H,Z,X,0,Z,X1,0,Z],[0,0,-1],uvF(side(y*37-x)));
      if(!isW(x+1,y))faces.quad([X1,H,Z1,X1,H,Z,X1,0,Z,X1,0,Z1],[1,0,0],uvF(side(x*53-y)));
      if(!isW(x-1,y))faces.quad([X,H,Z,X,H,Z1,X,0,Z1,X,0,Z],[-1,0,0],uvF(side(x*71+y)));
      // loose stones along the broken top edge
      if(floor)for(let k=0;k<3;k++){const q=hash(x*7+k,y*11+3);if(q>.34)continue;const w=7+hash(x+k,y*5)*9|0,d=7+hash(x*3,y+k)*7|0,h=3+hash(k+x*2,y*9)*7|0,edge=k===0&&!isW(x,y+1)?[X+hash(x,k)*(T-w),Z1-d]:k===1&&!isW(x,y-1)?[X+hash(y,k)*(T-w),Z]:k===2&&!isW(x+1,y)?[X1-w,Z+hash(x,y+k)*(T-d)]:null;if(!edge)continue;
        const [a,b]=edge.map(Math.round),A=a+w,B=b+d,Y=H+h,uu=(x0,z0,x1,z1)=>{const p=(s,t_)=>[s/W,(j*T+clamp(t_-Z,0,T))/TH];return[...p(x0,z0),...p(x1,z0),...p(x1,z1),...p(x0,z1)]},U_=uu(a,b,A,B);
        tops.quad([a,Y,b,A,Y,b,A,Y,B,a,Y,B],[0,1,0],U_);tops.quad([a,Y,B,A,Y,B,A,H,B,a,H,B],[0,0,1],U_);tops.quad([A,Y,b,a,Y,b,a,H,b,A,H,b],[0,0,-1],U_);tops.quad([A,Y,B,A,Y,b,A,H,b,A,H,B],[1,0,0],U_);tops.quad([a,Y,b,a,Y,B,a,H,B,a,H,b],[-1,0,0],U_)}}});
    tops.mesh(toon({map:tex(topC),side:THREE.DoubleSide}));faces.mesh(toon({map:tex(faceC),side:THREE.DoubleSide}))}
  // grass blades wherever the painted floor is green; each takes the colour of the ground under it
  {const spots=[];for(let y=M;y<MH-M;y++)for(let x=M;x<MW-M;x++){if(map[y][x]!==0)continue;for(let k=0;k<(forest?2:7)&&spots.length<(forest?70000:26000);k++){const X=x*T+hash(x*9+k,y*3)*T|0,Z=y*T+hash(x*5,y*7+k)*T|0,o=((Z/F_|0)*(W/F_)+(X/F_|0))*4,r=px_[o],g_=px_[o+1],b=px_[o+2];
      if(forest?b>r+22&&g_>45:g_>r+14&&g_>b+14)spots.push([X,Z,r/255,g_/255,b/255,hash(X,Z)])}}
    if(spots.length){const bc=canvas(16,16),q=bc.getContext('2d');q.fillStyle='#fff';for(const [x,h] of[[1,7],[4,12],[7,15],[10,10],[13,13]])for(let i=0;i<h;i++){q.fillStyle=i<h*.4?'#c9c9c9':'#fff';q.fillRect(x+(i>h*.65?1:0),15-i,i>h*.8?1:2,1)}
      const mat=new THREE.MeshLambertMaterial({map:tex(bc),alphaTest:.5,side:THREE.DoubleSide}),G=new THREE.PlaneGeometry(1,1).translate(0,.5,0);G.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v});
      mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uR:uR});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uR;')
          .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
          .replace('#include <project_vertex>',`vec3 o_=instanceMatrix[3].xyz;float sz=length(instanceMatrix[1].xyz);float sway=sin(uT*1.7+o_.x*.021+o_.z*.017)+.5*sin(uT*3.1+o_.x*.05);
            vec3 wp=o_+uR*(position.x*12.+position.y*position.y*sway*2.2)+vec3(0.,position.y*sz,0.);vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;`)
          .replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(o_+vec3(0.,3.,0.),1.);');
        s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);float faceDirection=1.;vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=.5;')};
      // grown in square patches, so only the patches near you are drawn
      const patch=new Map(),m4=new THREE.Matrix4(),c=new THREE.Color();for(const s of spots){const k=(s[0]/1000|0)+','+(s[1]/1000|0);patch.has(k)?patch.get(k).push(s):patch.set(k,[s])}
      grass3=[];for(const list of patch.values()){const I=new THREE.InstancedMesh(G,mat,list.length);I.frustumCulled=false;I.receiveShadow=true;I.mid=[(list[0][0]/1000|0)*1000+500,(list[0][1]/1000|0)*1000+500];
        list.forEach(([X,Z,r,g_,b,h],i)=>{I.setMatrixAt(i,m4.makeScale(1,10+h*9,1).setPosition(X,0,Z));I.setColorAt(i,c.setRGB(r*1.12,g_*1.14,b*1.05))});world3.add(I);grass3.push(I)}}}
  // jungle canopy round the outside
  if(!forest){const leaf=[],cols=['#17362a','#1f4a33','#2c5538','#376641'];for(let y=-4;y<MH+4;y+=2)for(let x=-4;x<MW+4;x+=2){if(!floor){const q=Math.hypot((x-M+1-TOWN.cx)/TOWN.rx,(y-M+1-TOWN.cy)/TOWN.ry);if(q<1.06||q>1.3)continue;const r=34+hash(x,y*3)*24;leaf.push([x*T+hash(x*3,y*5)*50,14+hash(x*3,y*5)*34,y*T+hash(x,y)*50,r,cols[hash(y,x)*4|0]]);continue}if(x>=M-2&&x<MW-M+1&&y>=M-2&&y<MH-M+1)continue;for(let k=0;k<2;k++){const h=hash(x*3+k,y*5),r=26+hash(x,y*3+k)*24;leaf.push([x*T+h*50,12+h*30,y*T+hash(x+k,y)*50,r,cols[hash(y,x+k)*4|0]])}}
    const lc=canvas(64,64),q=lc.getContext('2d');q.fillStyle='#bbb';q.fillRect(0,0,64,64);for(let i=0;i<220;i++){q.fillStyle=i%3?'#fff':'#8a8a8a';q.fillRect(hash(i,1)*62|0,hash(i,2)*62|0,3,2)}
    const lt=tex(lc);lt.wrapS=lt.wrapT=THREE.RepeatWrapping;lt.repeat.set(3,2);
    const I=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,floor?2:1),toon({map:lt}),leaf.length),m4=new THREE.Matrix4(),c=new THREE.Color();leaf.forEach(([x,y,z,r,k],i)=>{I.setMatrixAt(i,m4.makeScale(r,r*.85,r).setPosition(x,y,z));I.setColorAt(i,c.set(k))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;world3.add(I)}
  for(const b of buildings)if(b.sign&&!b.kind)board(b.sign,b.fx,82,b.fy,Math.max(120,b.sign.length*10),20,.95,b.rot*PI/2,24);
  if(!floor)for(const d of decor){if(d.type==='gate'){const q=Math.abs(Math.sin(d.ry))>.7;board(d.sign,d.x,q?92:136,d.y+(q?74+d.hw*T:20),Math.max(150,d.sign.length*11),22,1.15)}if(d.type==='mstall'&&d.sign)board(d.sign,d.x,74,d.y,Math.max(56,d.sign.length*10),16,.9,d.ry||0,-4)}
  if(!floor)buildRooms(floorC,F_);else{for(const k in rooms3)rooms3[k].visible=false;rooms3={}}
  for(const d of decor)if(d.type==='lfgfire')board('LOOKING FOR PARTY',d.x,58,d.y-66,150,18,.9);
  for(const d of decor)if(d.type==='qstand')board('QUARTERMASTER TOLAN',d.x,94,d.y-24,176,22,1.05);else if(d.type==='cstand'){const n=NPCS.find(n=>n.camp===d.k).name.toUpperCase();board(n,d.x,d.k==='elf'?112:d.k==='barbarian'?124:96,d.y-22,n.length*10,22,1.05)}
  for(const n of npcs){const o=NPCS[n.i].orb;if(o)board('MANA STONE',n.x+o[0],66,n.y+o[1]-10,92,16,.85)}
  for(const d of decor)if(d.type==='guild')board('GUILD HALL',d.x,62,d.y+10,110,20,1);
  for(const d of decor)if(d.type==='shop'){const q=d.ry?-1:1;board(d.shop.sign,d.x,80,d.y-(q>0?39:-8),72,18,1);board(d.shop.name,d.x,97,d.y-(q>0?41:-10),Math.max(70,d.shop.name.length*9.4),14,.9)}
  if(!floor)townW={g:world3,ground,grass:grass3,fl:floorMesh,rooms:rooms3};
}
// a wooden name board fixed above a shop or house: words on both sides, turned the way its stall is turned
function board(words,X,y,Z,w,h,s,ry=0,out=0){const x=0,z=0;const c=canvas(w,h+12),q=c.getContext('2d'),was=g;q.fillStyle='#1c1a17';q.fillRect(0,0,w,h+12);q.fillStyle='#5c3c22';q.fillRect(2,2,w-4,h-4);q.fillStyle='#704a2b';q.fillRect(2,2,w-4,2);g=q;text(words,w/2,h/2+4,h>18?12:11,'#f6c945','center');g=was;q.fillStyle='#3d2716';q.fillRect(0,h,w,12);
  const o=new Solid(),H1=h+12,f=[0,0,1,0,1,h/H1,0,h/H1],e=[0,(h+2)/H1,1,(h+2)/H1,1,1,0,1],block=(x0,y0,z0,x1,y1,z1,u)=>{o.quad([x0,y1,z1,x1,y1,z1,x1,y0,z1,x0,y0,z1],[0,0,1],u);o.quad([x1,y1,z0,x0,y1,z0,x0,y0,z0,x1,y0,z0],[0,0,-1],u);o.quad([x1,y1,z1,x1,y1,z0,x1,y0,z0,x1,y0,z1],[1,0,0],e);o.quad([x0,y1,z0,x0,y1,z1,x0,y0,z1,x0,y0,z0],[-1,0,0],e);o.quad([x0,y1,z0,x1,y1,z0,x1,y1,z1,x0,y1,z1],[0,1,0],e)};
  const a=w*s/2;block(x-a,y,z-2.5,x+a,y+h*s*1.15,z+2.5,f);const m=o.mesh(toon({map:tex(c),side:THREE.DoubleSide}));m.rotation.y=ry;m.position.set(X+Math.sin(ry)*out,0,Z+Math.cos(ry)*out)}
// a house as a real block: its front is the original painting, the rest is made to match
function house(b){const c=canvas(256,256),was=g,q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;
  const art=canvas(160,220);g=art.getContext('2d');capturing=true;drawBuilding({...b,x:80,y:214,sign:''},0);capturing=false;
  const hw=b.tower?33:46,hh=b.tower?130:52,top=b.tower?66:48,rw=b.tower?44:54,base=b.tower?128:49,d=b.tower?60:62;
  q.drawImage(art,80-hw,214-hh,hw*2,hh,0,0,hw*2,hh);                       // front
  const sd=(x,w)=>{q.fillStyle=b.col;q.fillRect(x,0,w,hh);if(b.tower)for(let j=0;j<hh;j+=13)for(let i=-(j%2)*7;i<w;i+=15){q.fillStyle='rgba(255,255,255,.08)';q.fillRect(x+Math.max(0,i),j,13,2);q.fillStyle='rgba(0,0,0,.25)';q.fillRect(x+Math.max(0,i),j+10,13,2)}
    else{q.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<w;i+=12)q.fillRect(x+i,0,2,hh);q.fillStyle='#3d2a1a';q.fillRect(x,0,4,hh);q.fillRect(x+w-4,0,4,hh);q.fillRect(x,0,w,4);q.fillStyle='#8f8d82';q.fillRect(x,hh-9,w,9)}
    q.fillStyle='#1c1a17';q.fillRect(x+w/2-8,14,16,18);q.fillStyle='#f6c945';q.fillRect(x+w/2-6,16,12,14);q.fillStyle='#1c1a17';q.fillRect(x+w/2-1,16,2,14)};sd(96,64);
  q.fillStyle=b.roof;q.fillRect(0,140,160,80);for(let j=0;j<80;j+=8){q.fillStyle='rgba(0,0,0,.24)';q.fillRect(0,140+j,160,2);q.fillStyle='rgba(0,0,0,.18)';for(let i=(j%16?6:0);i<160;i+=12)q.fillRect(i,140+j,2,7)}q.fillStyle='rgba(255,240,200,.3)';q.fillRect(0,140,160,3);
  q.fillStyle=b.col;q.fillRect(170,140,60,60);q.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<60;i+=10)q.fillRect(170+i,140,2,60);
  if(!b.tower){q.drawImage(art,80-9,214-70,18,16,191,166,18,16)}
  q.fillStyle='#8f8d82';q.fillRect(236,140,16,40);q.fillStyle='#5f5d55';for(let j=0;j<40;j+=6)q.fillRect(236,140+j,16,1);
  g=was;
  const s=new Solid(),uv=(x,y,w,h)=>[x/256,y/256,(x+w)/256,y/256,(x+w)/256,(y+h)/256,x/256,(y+h)/256],X0=b.x-hw,X1=b.x+hw,Z1=b.y,Z0=b.y-d;
  s.quad([X0,hh,Z1,X1,hh,Z1,X1,0,Z1,X0,0,Z1],[0,0,1],uv(0,0,hw*2,hh));s.quad([X1,hh,Z0,X0,hh,Z0,X0,0,Z0,X1,0,Z0],[0,0,-1],uv(96,0,64,hh));
  s.quad([X1,hh,Z1,X1,hh,Z0,X1,0,Z0,X1,0,Z1],[1,0,0],uv(96,0,64,hh));s.quad([X0,hh,Z0,X0,hh,Z1,X0,0,Z1,X0,0,Z0],[-1,0,0],uv(96,0,64,hh));
  const E=7,Y=hh-3,R0=b.x-rw,R1=b.x+rw,A=Z0-E,B=Z1+E,tp=hh+top,zc=(Z0+Z1)/2,l=Math.hypot(rw,top),nx=top/l,ny=rw/l;
  if(b.tower){for(const [p0,p1,n] of[[[R0,B],[R1,B],[0,.55,.83]],[[R1,B],[R1,A],[.83,.55,0]],[[R1,A],[R0,A],[0,.55,-.83]],[[R0,A],[R0,B],[-.83,.55,0]]])s.tri([p0[0],Y,p0[1],p1[0],Y,p1[1],b.x,tp,zc],n,[0,215/256,160/256,215/256,80/256,142/256])}
  else{s.quad([b.x,tp,B,b.x,tp,A,R1,Y,A,R1,Y,B],[nx,ny,0],uv(0,141,80,70));s.quad([b.x,tp,A,b.x,tp,B,R0,Y,B,R0,Y,A],[-nx,ny,0],uv(0,141,80,70));
    for(const [z,n] of[[Z1,1],[Z0,-1]])s.tri([X0,Y,z,X1,Y,z,b.x,tp-5,z],[0,0,n],[171/256,199/256,229/256,199/256,200/256,141/256]);
    const a=b.x+20,C=a+14,z0=zc-7,z1=zc+7,K=hh+48;for(const f of[[[a,K,z1,C,K,z1,C,hh,z1,a,hh,z1],[0,0,1]],[[C,K,z1,C,K,z0,C,hh,z0,C,hh,z1],[1,0,0]],[[a,K,z0,a,K,z1,a,hh,z1,a,hh,z0],[-1,0,0]],[[a,K,z0,C,K,z0,C,K,z1,a,K,z1],[0,1,0]]])s.quad(f[0],f[1],uv(237,141,14,38))}
  s.mesh(toon({map:tex(c),side:THREE.DoubleSide}))}

// ---- final pass: ink outline on silhouettes, bright edge on outward corners, smooth scroll, light grade ----
const post=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rt.texture},tD:{value:rt.depthTexture},res:{value:new THREE.Vector2()},off:{value:new THREE.Vector2()},texel:{value:1},vig:{value:.4},tint:{value:new THREE.Vector3(1,1,1)},flash:{value:0},tS:{value:null},mS:{value:new THREE.Matrix4()},cO:{value:new THREE.Vector3()},cR:{value:new THREE.Vector3()},cU:{value:new THREE.Vector3()},cD:{value:new THREE.Vector3()},beam:{value:new THREE.Vector3()},filt:{value:0},amt:{value:1},uT:U.uT},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`#include <packing>
  uniform float filt,amt;uniform sampler2D tS;uniform mat4 mS;uniform vec3 cO,cR,cU,cD,beam;uniform float uT;uniform sampler2D tC,tD;uniform vec2 res,off;uniform float texel,vig,flash;uniform vec3 tint;varying vec2 vUv;
  float D(ivec2 p){return texelFetch(tD,clamp(p,ivec2(0),ivec2(res)-1),0).r*5999.;}
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  // walk from the surface back towards the eye and count how much of the air is in the light
  float beams(ivec2 p,float d){vec3 w=cO+cR*(float(p.x)+.5-res.x*.5)*texel+cU*(float(p.y)+.5-res.y*.5)*texel-cD*d;float top=(150.-w.y)/max(cD.y,.2),j=h2(vec2(p)),s=0.;if(top<=0.)return 0.;
    for(int i=0;i<14;i++){vec3 q=w+cD*top*(float(i)+j)/14.;vec4 c=mS*vec4(q,1.);vec2 u=c.xy;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){s+=.5;continue;}float z=unpackRGBAToDepth(texture2D(tS,u));s+=step(c.z-.002,z)*(1.-.5*q.y/150.);}
    return s/14.;}
  void main(){ivec2 p=ivec2(floor(vUv*(res-2.)+1.+off));vec4 c=texelFetch(tC,p,0);vec3 col=c.rgb;
    if(c.a>.9){float d=D(p),a=D(p+ivec2(1,0)),b=D(p-ivec2(1,0)),e=D(p+ivec2(0,1)),f=D(p-ivec2(0,1));
      float gap=max(max(a-d,b-d),max(e-d,f-d)),lap=(a+b+e+f-4.*d)/texel;
      if(gap>11.)col*=.42;else if(lap>.9&&min(min(a-d,b-d),min(e-d,f-d))>-9.)col=col*1.32+.03;}
    if(beam.x+beam.y+beam.z>.001){float b_=beams(p,D(p));b_=floor(b_*9.+h2(vec2(p)+.5)*.5)/9.;col+=beam*smoothstep(.12,.8,b_);}
    vec3 raw=min(col,vec3(1.));
    // picture filters, off unless chosen (amt = strength): 1 sunny shaders, 2 toy diorama, 3 storybook, 4 chunky blocks
    if(filt>.5&&filt<2.5){vec3 b=vec3(0.);float n=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r_=sqrt(float(i)+.5)*(filt>1.5?1.1:2.6)*max(1.,res.y/360.);if(filt>1.5)r_*=smoothstep(.16,.5,abs(vUv.y-.47))*2.6;vec3 x=texelFetch(tC,clamp(p+ivec2(cos(a)*r_,sin(a)*r_),ivec2(0),ivec2(res)-1),0).rgb;if(filt<1.5)x=max(x-.72,0.);b+=x;n+=1.;}b/=n;if(filt<1.5)col=col*.9+b*vec3(1.05,.95,.75);else col=mix(col,b,smoothstep(.2,.42,abs(vUv.y-.47)));}
    if(filt>.5&&filt<1.5){col=min(col,vec3(1.));float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.22);col=mix(col*vec3(.86,.95,1.14),col*vec3(1.07,1.01,.9),smoothstep(.15,.7,l));col=clamp(col,0.,1.);col=mix(col,col*col*(3.-2.*col),.3)*1.04;}
    if(filt>1.5&&filt<2.5){float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.2)*1.06;}
    if(filt>2.5&&filt<3.5){float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,.82);col=col*.84+vec3(.15,.125,.10);col*=vec3(1.04,1.,.94);}
    if(filt>4.5&&filt<5.5){ // old CRT television: colour fringes, scan lines, phosphor stripes, a soft glow
      vec3 l_=texelFetch(tC,clamp(p-ivec2(1,0),ivec2(0),ivec2(res)-1),0).rgb,r_=texelFetch(tC,clamp(p+ivec2(1,0),ivec2(0),ivec2(res)-1),0).rgb;col=vec3(mix(col.r,l_.r,.55),col.g,mix(col.b,r_.b,.55));col+=max((l_+r_)*.5-.45,0.)*.35;
      float sl=.5+.5*cos(vUv.y*res.y*3.1416);col*=mix(.62,1.12,sl);int m_=int(mod(gl_FragCoord.x,3.));col*=m_==0?vec3(1.22,.88,.88):m_==1?vec3(.88,1.22,.88):vec3(.88,.88,1.22);col*=1.12*(.985+.015*sin(uT*50.));col+=(h2(vec2(p)+fract(uT)*91.)-.5)*.035;col*=1.+.05*smoothstep(.0,.08,fract(vUv.y-uT*.09))*(1.-smoothstep(.08,.2,fract(vUv.y-uT*.09)));}
    if(filt>5.5&&filt<6.5){ // NES: big pixels and only the colours that machine could show
      vec3 P_[54]=vec3[54](vec3(0.486,0.486,0.486),vec3(0.000,0.000,0.988),vec3(0.000,0.000,0.737),vec3(0.267,0.157,0.737),vec3(0.580,0.000,0.518),vec3(0.659,0.000,0.125),vec3(0.659,0.063,0.000),vec3(0.533,0.078,0.000),vec3(0.314,0.188,0.000),vec3(0.000,0.471,0.000),vec3(0.000,0.408,0.000),vec3(0.000,0.345,0.000),vec3(0.000,0.251,0.345),vec3(0.000,0.000,0.000),vec3(0.737,0.737,0.737),vec3(0.000,0.471,0.973),vec3(0.000,0.345,0.973),vec3(0.408,0.267,0.988),vec3(0.847,0.000,0.800),vec3(0.894,0.000,0.345),vec3(0.973,0.220,0.000),vec3(0.894,0.361,0.063),vec3(0.675,0.486,0.000),vec3(0.000,0.722,0.000),vec3(0.000,0.659,0.000),vec3(0.000,0.659,0.267),vec3(0.000,0.533,0.533),vec3(0.973,0.973,0.973),vec3(0.235,0.737,0.988),vec3(0.408,0.533,0.988),vec3(0.596,0.471,0.973),vec3(0.973,0.471,0.973),vec3(0.973,0.345,0.596),vec3(0.973,0.471,0.345),vec3(0.988,0.627,0.267),vec3(0.973,0.722,0.000),vec3(0.722,0.973,0.094),vec3(0.345,0.847,0.329),vec3(0.345,0.973,0.596),vec3(0.000,0.910,0.847),vec3(0.471,0.471,0.471),vec3(0.988,0.988,0.988),vec3(0.643,0.894,0.988),vec3(0.722,0.722,0.973),vec3(0.847,0.722,0.973),vec3(0.973,0.722,0.973),vec3(0.973,0.643,0.753),vec3(0.941,0.816,0.690),vec3(0.988,0.878,0.659),vec3(0.973,0.847,0.471),vec3(0.847,0.973,0.471),vec3(0.722,0.973,0.722),vec3(0.722,0.973,0.847),vec3(0.000,0.988,0.988));float d_=(mod(float(p.x+p.y),2.)-.5)*.03;vec3 c_=clamp(pow(col,vec3(.9))*1.06+d_,0.,1.);float bd=9.;vec3 bc=c_;for(int i=0;i<54;i++){vec3 e_=(P_[i]-c_)*vec3(.9,1.15,.75);float q_=dot(e_,e_);if(q_<bd){bd=q_;bc=P_[i];}}col=bc;}
    if(filt>6.5&&filt<7.5){ // worn VHS tape: colour bleeding sideways, wobble, fuzz and a tracking band
      float ln=floor(vUv.y*res.y/2.),band=smoothstep(.0,.03,fract(vUv.y+uT*.13))*(1.-smoothstep(.03,.09,fract(vUv.y+uT*.13))),wob=(sin(uT*3.+ln*.06)+sin(uT*7.3+ln*.31)*.5)*.9+band*(h2(vec2(ln,floor(uT*24.)))-.5)*26.;ivec2 s_=clamp(p+ivec2(int(wob),0),ivec2(0),ivec2(res)-1);vec3 a_=texelFetch(tC,s_,0).rgb;float y_=dot(a_,vec3(.3,.59,.11));vec3 ch=vec3(0.);for(int i=0;i<7;i++){vec3 x=texelFetch(tC,clamp(s_-ivec2(i*2-3,0),ivec2(0),ivec2(res)-1),0).rgb;ch+=x-dot(x,vec3(.3,.59,.11));}
      col=y_*.92+.05+ch/7.*1.25;float n_=h2(vec2(p)+floor(uT*24.)*vec2(7.1,3.7));col+=(n_-.5)*(.13+band*.5);col*=.94+.06*cos(vUv.y*res.y*3.1416);if(h2(vec2(ln,floor(uT*12.)))>.9965)col+=.35*step(.5,h2(vec2(floor(vUv.x*40.),ln)));col=mix(col,col*vec3(1.05,.98,.94),.7);}
    if(filt>7.5){float l=pow(dot(col,vec3(.3,.59,.11)),.8)+(mod(float(p.x),2.)+mod(float(p.y),2.)*2.-1.5)*.05;col=l<.24?vec3(.06,.22,.06):l<.46?vec3(.19,.38,.19):l<.68?vec3(.55,.67,.06):vec3(.61,.74,.06);}   // Game Boy greens
    if(filt>3.5&&filt<4.5){float k=7.,d_=(h2(vec2(p))-.5)*.0;col=floor(pow(col,vec3(.9))*k+.5+d_)/k;float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.15);}
    if(filt>.5)col=mix(raw,col,amt);
    vec2 q=vUv-.5;col*=tint*(1.-vig*smoothstep(.12,.62,dot(q,q)*1.5));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.03);
    gl_FragColor=vec4(col+flash*vec3(.16,.19,.28),1.);}`});
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));postScene.children[0].frustumCulled=false;

const uR={value:new THREE.Vector3(1,0,0)};let sunDir=[-.5,.7,.5],lastT=0,rings3=new Set(),rw=0,rh=0;
function size(){const px1=chunky||(talkK>.03?1:pxSize),w=Math.max(2,Math.round(VW/px1)),h=Math.max(2,Math.round(VH/px1)),k=Math.min(2,devicePixelRatio||1);if(w+2!==rw||h+2!==rh){rw=w+2;rh=h+2;rt.setSize(rw,rh);mirror.setSize(rw,rh);U.uRes.value.set(rw,rh)}
  if(fancy!==fancyWas){fancyWas=fancy;if(!fancy){renderer.setRenderTarget(mirror);renderer.setClearColor(0,0);renderer.clear();renderer.setRenderTarget(null)}}
  const W=Math.round(innerWidth*k),H_=Math.round(innerHeight*k);if(glc.width!==W||glc.height!==H_)renderer.setSize(W,H_,false)}

// reflections and light beams switch themselves off if the computer can't keep up (V3.fancy(true) forces them on)
let chunky=0,roomK=0,LIFT=18,talkK=0,talkAt=null,inside=null;const TALK={pitch:11*PI/180,tall:112,lift:34,side:.27};
const LIFT0=18;   // the camera turns around the middle of your hero
let fancy=true,fancyWas=true,slow=0,fixed_=false;
const mem3_=new WeakMap(),mem3=f=>{let v=mem3_.get(f);if(!v)mem3_.set(f,v={});return v};
// the things that fill the town and its rooms. Returns true when it has dealt with one
let curbs_=null,curbsOf=null;
function curbs(){if(curbsOf===ground)return curbs_;curbsOf=ground;curbs_=[];for(const o of[-9,CANAL.w*T+9]){const a=CANAL.rx*T+o,b=CANAL.ry*T+o;let last=null;for(let q=0;q<6.2832;q+=.002){const x=(66+M)*T+Math.cos(q)*a,y=(57+M)*T+Math.sin(q)*b;if(last&&Math.hypot(x-last[0],y-last[1])<50)continue;if(last){const mx=(x+last[0])/2,my=(y+last[1])/2;if(streetNear(mx/T-M,my/T-M)>1.9)curbs_.push({x:mx,y:my,ry:-Math.atan2(y-last[1],x-last[0])})}last=[x,y]}}return curbs_}
const LIFE=new Set(['cstand','ctent','ctotem','cjars','cdry','crug','cmoon','ccrystal','cforge','canvil','ccart','cingots','cdrum','cbones','mailbox','tstage','tbar','twall','tkegs','tdesk','tbanner','ttrophy','tpaint','tplant','thang','twindow','ttable','tnotice','tbox','tkitchen','tbuffet','maptable','brazier','lfgfire','treering','swordring','efern','bhut','bskull','btusks','bspit','brack','bfence','bstake','earch','eshroom','elantern','dgear','drail','dlamp','ftorii','flantern','fshrine','fpumpkin','hbanner','hwood','tbed','tchest','tstairs','sofa','armchair','fishtank','standlamp','wardrobe','mule','packs','pennon','planter','washing','gtable','qstand','qtent','wbarrel','astand','srack','dummy','grind','camppot','seat']);
// the great portal: a stone ring that hangs over an inlaid floor and always turns to face you
const swirlU={uT:{value:0},uP:{value:0}},swirl=new THREE.Mesh(new THREE.CircleGeometry(74,48),new THREE.ShaderMaterial({uniforms:swirlU,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=position.xy/74.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT,uP;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=floor(v*46.)/46.;float r=length(q),a=atan(q.y,q.x),s=uT*(.5+uP*.7);
    // arms that wind down a tunnel, in three layers moving at their own speed
    float d=1./(r+.16),arm=0.;for(int i=0;i<3;i++){float k=float(i);vec2 p=vec2(cos(a+d*1.1-s*(1.1+k*.5)+k*2.1),sin(a+d*1.1-s*(1.1+k*.5)+k*2.1));arm+=n(p*(1.7+k)+vec2(d*2.2+s*(1.5+k),k*7.))*(.56-.13*k);}
    float w=sin(a*3.+d*5.-s*4.)*.5+.5;arm=arm*.75+w*.34;
    vec3 c=mix(vec3(.05,.02,.16),vec3(.33,.10,.72),smoothstep(.25,.62,arm));c=mix(c,vec3(.16,.62,1.),smoothstep(.56,.8,arm));c=mix(c,vec3(.85,.98,1.),smoothstep(.8,.97,arm));
    c+=vec3(.75,.8,1.)*smoothstep(.34,.0,r)*(.75+.35*sin(uT*3.)+uP*.5);c+=vec3(.55,.25,1.)*smoothstep(.72,1.,r)*(.55+.25*sin(uT*2.+a*4.));
    float st=step(.985,h(floor(vec2(a*9.+s*2.,d*6.-s*6.))));c+=st*vec3(.9,.9,1.)*smoothstep(.1,.4,r);
    gl_FragColor=vec4(floor(c*12.+.5)/12.*(1.+uP*.25),.5);}`}));swirl.frustumCulled=false;scene.add(swirl);
const beamM=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,16,1,true).translate(0,.5,0),new THREE.ShaderMaterial({uniforms:swirlU,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;varying float e;void main(){v=uv;vec3 w=normalize(mat3(modelViewMatrix)*vec3(position.x,0.,position.z));e=abs(w.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT,uP;varying vec2 v;varying float e;float h(float p){return fract(sin(p*91.7)*4375.5);}void main(){float x=floor(v.x*40.),s=fract(v.y*2.5-uT*(.5+h(x)*.9)+h(x+3.)),l=smoothstep(.75,1.,s)*step(.35,h(x+9.));float g=pow(1.-v.y,1.6);vec3 c=mix(vec3(.34,.16,.85),vec3(.35,.85,1.),v.y*.6+.2*sin(uT*2.))*(.16+.1*uP)*g+vec3(.7,.9,1.)*l*g*(.3+.35*uP);gl_FragColor=vec4(c*smoothstep(0.,.5,e),1.);}`}));beamM.frustumCulled=false;beamM.renderOrder=5;scene.add(beamM);swirl.visible=beamM.visible=false;
const zig=(a,b,seed,col,w=2.6)=>{let p=a;for(let i=1;i<=9;i++){const k=i/9,j=Math.sin(k*Math.PI)*22,q=i===9?b:[a[0]+(b[0]-a[0])*k+(hash(seed,i)-.5)*j*2,a[1]+(b[1]-a[1])*k+(hash(seed,i+20)-.5)*j*2,a[2]+(b[2]-a[2])*k+(hash(seed,i+40)-.5)*j*2],n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/4));for(let s=0;s<n;s++){const u=s/n;dot(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u,w,col,.9,2);if(!(s%3))dot(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u,w*4,'#7a8cff',.2)}p=q}};
let power3=0;
function grandPortal(t,N,lamp,V,view,dt){if(!view(portal,520))return;const X=portal.x,Z=portal.y,near=party.some(h=>h&&h.hp>0&&Math.hypot(h.x-X,h.y-Z)<135);power3=mix(power3,near?1:0,1-Math.exp(-dt*2.5));const P_=power3,ry=yaw,hov=Math.sin(t*1.1)*5,cy=138+hov,bx=X-Math.sin(ry)*30,bz=Z-Math.cos(ry)*30;
  swirlU.uT.value=t;swirlU.uP.value=P_;swirl.visible=beamM.visible=true;swirl.position.set(bx,cy,bz);swirl.rotation.set(0,ry,0);swirl.scale.set(.74,.98,1);beamM.position.set(bx,cy+60,bz);beamM.scale.set(26+P_*6+Math.sin(t*3)*2,1900,26+P_*6);
  prop('pfloor',X,0,Z,0,.62,1,1);prop('prune',X,Math.sin(t*2)*.3,Z,t*.12,.62,1,1);prop('prune2',X,.2,Z,-t*(.3+P_*.5),.62,1,1);prop('pring',bx,cy,bz,ry,.74,1,.98);prop('pring2',bx,cy,bz,ry,.74,1,.74,0,t*(.35+P_*.8));
  // stacked crown rings climb the beam
  for(let i=0;i<5;i++)prop('pcrown',bx,cy+118+i*74+Math.sin(t*1.3+i)*6,bz,t*(i%2?-.5:.4)+i,1-i*.15);
  // the eight stones with their crystals; power runs along the floor into the middle
  const pick=Math.floor(t*(5+P_*6));for(let i=0;i<8;i++){const a=(i+.5)*PI/4,x=X+Math.cos(a)*94,z=Z+Math.sin(a)*94,back=clamp(.5-(Math.cos(a)*Math.sin(ry)+Math.sin(a)*Math.cos(ry))*1.1,0,1),tall=mix(.62,2.5,back*back*(3-2*back)),y=112*tall+Math.sin(t*1.8+i*.8)*5;prop('pstone',x,0,z,-a+PI/2,.66,1,tall);prop('pcrystal',x,y,z,t*1.3+i);dot(x,y+17,z,30+Math.sin(t*3+i)*4,'#6fe6ff',.4+.2*P_);
    for(let j=0;j<4;j++){const k=(t*(.45+P_*.5)+j/4+i*.13)%1,r=82-k*62;dot(X+Math.cos(a)*r,3,Z+Math.sin(a)*r,6+k*4,i%2?'#c9a6ff':'#6fe6ff',.75*Math.sin(k*PI))}
    if(hash(pick,i)<.05+.11*P_)zig([x,y+18,z],[bx+Math.cos(ry)*(hash(i,pick)-.5)*110,cy+(hash(pick,i+5)-.3)*110,bz-Math.sin(ry)*(hash(i,pick)-.5)*110],pick*9+i,'#dff6ff')}
  // broken rock that circles the ring, and dust that is drawn in
  for(let i=0;i<11;i++){const a=t*(.22+hash(i,1)*.16)+i*.571,r=88+hash(i,2)*30,y=110+hash(i,3)*330+Math.sin(t*.9+i)*9;prop('prock',bx+Math.cos(a)*r,y,bz+Math.sin(a)*r*.75,t*.7+i,.5+hash(i,4)*.75,1,undefined,t*.5+i,0)}
  for(let i=0;i<70;i++){const k=(t*(.16+.14*P_)+hash(i,8))%1,a=hash(i,9)*6.283+k*5.5,r=(1-k)*(1-k)*120+6,u=Math.cos(a)*r,w=Math.sin(a)*r*.8;dot(bx+Math.cos(ry)*u+Math.sin(ry)*(1-k)*70,cy+w*(.55+.45*k),bz-Math.sin(ry)*u+Math.cos(ry)*(1-k)*70,1.5+k*1.8,['#ffffff','#8fe8ff','#c9a6ff'][i%3],Math.sin(k*PI),2)}
  for(let i=0;i<26;i++){const k=(t*.3+hash(i,12))%1,a=hash(i,13)*6.283+t*.2,r=24+hash(i,14)*80;dot(X+Math.cos(a)*r,k*120,Z+Math.sin(a)*r,1.6,i%2?'#8fe8ff':'#d9b8ff',Math.sin(k*PI)*.8,2)}
  // a wave that rolls out over the square every few seconds
  const per=mix(4.2,1.9,P_),k=(t%per)/per;mark(X,Z,24+k*170,'#8fe8ff',(1-k)*.5,1,1.3);mark(X,Z,14+k*140,'#c9a6ff',(1-k)*.4,1,1.4);mark(X,Z,100+Math.sin(t*2)*5,'#5a38d0',.3+.15*P_,0,1.2);
  dot(bx,cy,bz,130+Math.sin(t*2)*10,'#6a4aff',.22+.12*P_);dot(bx,cy,bz,60+Math.sin(t*5)*6,'#bfeaff',.3+.25*P_);dot(bx,cy+110,bz,70,'#7f8cff',.22);
  lamp(X,70,Z+30,420,'#8f7bff',.75+.35*P_);lamp(bx,120,bz+50,330,'#6fd8ff',.45+.35*P_);
  nameTag('DUNGEON PORTAL',X,Z,52,'#e6d8ff',14)}
const SELLER={},SELL=['House for sale! Lovely house!','It has a hearth! Every home needs a hearth!','Come in, come in, have a look around!','The last owner went to floor three. Long story.','Flowers in the windows, no extra charge!','The keys could be yours today!'];
function homeSign(t,dt){if(net.on||!G.on||inside)return;Object.keys(HOMES).forEach((room,hi)=>{const d=DOORS.find(d=>d.room===room),q=tpx(d.at),far=Math.hypot(q.x-P.x,q.y-P.y);if(far>760)return;
  if(G[room]){if(far<150)nameTag(nick(P).toUpperCase()+'\'S HOME',q.x,q.y,88,'#ffe9a0',12);return}
  const s=sellerAt(room),e=SELLER[room]||(SELLER[room]={}),price=HOMES[room].price.toLocaleString('en-US');prop('yardsign',s.sx,0,s.sy);label(s.sx+8,s.sy+2,77,()=>{g.textAlign='center';g.font='bold 12px Runestone,monospace';g.fillStyle='#fff';g.fillText('FOR SALE',0,4)});label(s.sx+17,s.sy+2,44,()=>{g.textAlign='center';g.fillStyle='#ffe9a0';g.font='bold 9px Runestone,monospace';g.fillText(price,0,0);g.font='bold 7px Runestone,monospace';g.fillStyle='#fff';g.fillText('SOULS',0,8)});
  const near=Math.hypot(s.x-P.x,s.y-P.y),T_=t+hi*2.7,n=Math.floor(T_/5.5),k=T_%5.5,call=k<3.8,L=SELL.concat(hi?'You can hear the temple choir from the garden!':'Right next to the furniture shop!');blob2(s.x,s.y);Act3.person(put,e,Chars3.body(hi?'elf':'human','elf',hi?'f':'m',1),{x:s.x,y:s.y,z:0,ry:near<90?Math.atan2(P.x-s.x,P.y-s.y):Math.sin(t*.4+hi)*.5,dt,t,gear:hi?{chest:'gown'}:{hat:'post',chest:'royal'},main:'book',pose:call&&near>70?{R:[.9,0,.1],L:[2.5+Math.sin(t*7)*.25,0,-.15],nod:-.15}:null});if(call&&far<420&&talkK<.1)bubble(s,L[n%L.length],84)})}
const blob2=(x,y)=>mark(x,y,14,'#020a08',.45,0,1.2);
// umbrellas: about half the town has one and opens it when it rains
const BROLLY_H={dwarf:.8,fox:.84,elf:1.02,human:1,barbarian:1.12};
function brolly(o,race,k,sky,t,ry){const r_=RAIN[sky.w];if(!r_||inside)return 0;const a=clamp((sky.power-.15-((k*13.7)%1)*.4)*3,0,1);if(a<=0||(k*7.31)%1>.55)return 0;const h=BROLLY_H[race]||1;prop('brolly~'+(Math.floor(k*53)%5),o.x+Math.cos(ry)*-7,34*h,o.y+Math.sin(ry)*7,ry,a*.55+.5,1,h,Math.sin(t*1.7+k*9)*.05,.06);return a}
const splash=(t,V,sky)=>{const r_=RAIN[sky.w];if(!r_||inside)return;const n=Math.round(90*sky.power*(sky.w==='drizzle'?.35:1));for(let i=0;i<n;i++){const c=t*1.9+i*.618,q=Math.floor(c),k=c-q,x=V.x+(hash(i,q%997)-.5)*1100,y=V.y+(hash(q%991,i)-.5)*900;mark(x,y,2+k*9,'#dcefff',(1-k)*.5,1,1.3);if(k<.25)dot(x,2+k*16,y,1.3,'#eaf6ff',.8,2)}};
// ducks, lilies and boats in the canal. They keep to the stretches between the bridges
let reach_=null,reachOf=null;
function waterLife(t,view){if(reachOf!==ground){reachOf=ground;reach_=[];let a0=null;for(let a=0;a<=6.2832;a+=.01){const x=66+(CANAL.rx+CANAL.w/2)*Math.cos(a),y=57+(CANAL.ry+CANAL.w/2)*Math.sin(a),ok=streetNear(x,y)>3&&a<6.27;if(ok&&a0===null)a0=a;if(!ok&&a0!==null){if(a-a0>.12)reach_.push([a0,a]);a0=null}}}
  const at=(a,o)=>[(66+M+(CANAL.rx+CANAL.w/2+o)*Math.cos(a))*T,(57+M+(CANAL.ry+CANAL.w/2+o)*Math.sin(a))*T];
  reach_.forEach(([a,b],i)=>{const l=b-a,n=Math.min(7,Math.ceil(l*9));for(let k=0;k<n;k++){const [x,y]=at(a+l*(k+.4)/n,(hash(i,k)-.5)*1.7);if(view({x,y},30))prop('lily',x,0,y,k*2+i)}
    if(l>.25){const k=.5+.5*Math.sin(t*.05/l+i*2),q=a+.06+(l-.12)*k,[x,y]=at(q,0),[x2,y2]=at(q+.02,0);if(view({x,y},60)){const r=Math.atan2(x2-x,y2-y);prop('gondola',x,Math.sin(t*1.4+i)*1,y,r,1,1,1,0,Math.sin(t*1.1+i)*.03)}}
    for(let d=0;d<3;d++){const s=.16/l,k=.5+.5*Math.sin(t*s+i*3+d*.35),v=Math.cos(t*s+i*3+d*.35),q=a+l*(.06+.88*k),[x,y]=at(q,Math.sin(t*.4+d*2)*.5+(d-1)*.35),[x2,y2]=at(q+(v>0?.02:-.02),0);if(view({x,y},20)){prop('duck',x,Math.sin(t*3+d)*.5,y,Math.atan2(x2-x,y2-y)+Math.sin(t+d)*.2,d?.8:1);mark(x,y,13+Math.sin(t*2+d)*2,'#c8f0f4',.22,1)}}})}
// pigeons that fly up when you come near, butterflies over the flowers, smoke from the chimneys
let birds=null,birdsOf=null;
function skyLife(t,V,view,N){if(birdsOf!==ground){birdsOf=ground;birds=[];for(const [x,y,n] of[[66,50.5,9],[60,61,7],[73,62,7],[66,27,6],[66,83,7],[36,93,5],[91,26,4],[111,79,5],[112,47,4],[20,68,4],[23,40,4]])for(let i=0;i<n;i++)birds.push({x:(x+M)*T+hash(i,x|0)*150-75,y:(y+M)*T+hash(x|0,i)*90-45,hx:0,hy:0,a:hash(i,7)*6.3,up:-99,s:hash(i,9)});for(const b of birds){b.hx=b.x;b.hy=b.y}}
  for(const b of birds){if(!view({x:b.hx,y:b.hy},240))continue;const e=t-b.up;if(e>7&&party.some(h=>h&&h.hp>0&&Math.hypot(h.x-b.x,h.y-b.y)<62)){b.up=t+b.s*.25;b.a=Math.atan2(b.x-V.x,b.y-V.y)+b.s-.5}
    if(e>=0&&e<7){const k=e/7,r=Math.sin(Math.min(1,k)*Math.PI),x=b.hx+Math.sin(b.a+e*.9)*r*190,y=b.hy+Math.cos(b.a+e*.9)*r*150,z=r*130,f=Math.sin(t*26+b.s*9)*.8,ry=b.a+e*.9+1.2;prop('pigeon',x,z,y,ry);prop('wingL',x,z+5,y,ry,1,1,1,0,-f);prop('wingR',x,z+5,y,ry,1,1,1,0,f);b.x=b.hx;b.y=b.hy}
    else{const s=Math.floor(t*.5+b.s*9),w=Math.sin(s*7.3+b.s*20),hop=(t*.5+b.s*9)%1<.25;b.x=b.hx+Math.sin(s*1.3+b.s*9)*12;b.y=b.hy+Math.cos(s*1.7+b.s*5)*9;prop('pigeon',b.x,hop?Math.abs(Math.sin(t*14))*2:0,b.y,w*3,1,1,1,!hop&&Math.sin(t*5+b.s*30)>.5?.5:0)}}
  if(N<.5)for(let i=0;i<16;i++){const gx=Math.floor(V.x/230)+i%4-1,gy=Math.floor(V.y/200)+(i>>2)-1,h=hash(gx*7+i,gy*5);if(streetNear((gx+h)*230/T-M,(gy+h)*200/T-M)<2)continue;const x=(gx+h)*230+Math.sin(t*.7+i)*34,y=(gy+h)*200+Math.cos(t*.9+i*2)*24,z=16+Math.sin(t*2.3+i)*7,f=Math.abs(Math.sin(t*13+i))*4+1,c=['#ffd24a','#ff9ac0','#ffffff','#8fd0ff'][i%4];dot(x-f*.6,z,y,f*.9,c,.9,2);dot(x+f*.6,z,y,f*.9,c,.9,2)}
  // smoke from the chimneys, thicker when it is cold or dark, and warm light falling out of the lit houses
  const cold=Math.max(U.uNight.value,Math.min(1,U.uSnow.value*1.5)),wind=14+10*Math.sin(t*.07);for(const b of buildings){if(b.kind||!view(b,150))continue;const th=b.rot*PI/2,at=(lx,lz)=>[b.fx+Math.cos(th)*lx*T+Math.sin(th)*lz*T,b.fy-Math.sin(th)*lx*T+Math.cos(th)*lz*T],h_=hash(b.x|0,b.y|0);
    if(U.uNight.value>.1&&h_<.75){const [x,z]=at(0,.9);dot(x,30,z,54,'#ffc46a',.2*U.uNight.value);mark(x,z,46,'#ffbe62',.16*U.uNight.value,0,1.2)}
    const F=Kit3.FOLK[b.folk];if(!F||!F.chim||h_>.55+.4*cold)continue;const [x,z]=at(b.mw/2-1.1,-b.md/2+(F.chim>1?0:.7)),y0=(b.f*2+.35+(F.chim>1?1.5:1.15))*T,n=7;for(let i=0;i<n;i++){const k=(t*.11+i/n+h_*5)%1,a=Math.min(1,k*6)*(1-k)*(.34+.3*cold);dot(x+Math.sin(k*6+i*1.7+h_*9)*5*k+k*wind*2.2,y0+k*84,z,5+k*17,U.uSnow.value>.5?'#9a9ca6':'#c4c1ba',a)}}}
// ---- indoors: everybody in the hall, the temple and the tower, the stage, and what the camera does after three ales ----
const LOOK_={fox:'#ffc46a',elf:'#9dffc8',dwarf:'#ff9a4a',barbarian:'#ff7a4a'};
function campLight(d,X,Z,t,N,lamp){if(d.type==='cforge'){lamp(X,24,Z+34,230,'#ff8a32',.9);dot(X,16,Z+16,30+Math.sin(t*9)*3,'#ff7a22',.45);for(let i=0;i<5;i++){const k=(t*.25+i/5)%1;dot(X+Math.sin(k*5+i)*7,126+k*70,Z-18,7+k*12,'#8a8680',(1-k)*.2)}}else if(d.type==='canvil'){const k=(t*1.1)%1;if(k<.35)for(let i=0;i<12;i++){const a=i*.52+Math.floor(t*1.1),q=k/.35;dot(X+Math.cos(a)*q*34,26+Math.sin(q*3)*16-q*14,Z+Math.sin(a)*q*26,1.7,i%2?'#ffd06a':'#ff8a32',1-q,2)}}else if(d.type==='cmoon'||d.type==='ccrystal'||d.type==='ctotem'&&d.k==='elf'){dot(X,d.type==='cmoon'?18:28,Z,d.type==='cmoon'?30:24,'#8fffd8',(d.type==='cmoon'?.05+.3*N:.25)+.1*Math.sin(t*1.4+X));for(let i=0;i<4;i++){const k=(t*.16+i/4)%1;dot(X+Math.sin(k*7+i*2)*22,14+k*60,Z+Math.cos(k*6+i)*16,2,i%2?'#9dffc8':'#d0f8ff',Math.sin(k*PI)*.9,2)}if(d.type==='cmoon')lamp(X,34,Z+20,180,'#8fffe0',.03+.75*N)}else if(d.type==='ctotem'&&d.k!=='fox')dot(X,d.k==='dwarf'?66:52,Z+4,18+Math.sin(t*6+X)*2,'#ff9a3c',.35)}
function hallLight(d,X,Y,Z,t,lamp){if(d.type==='ttable')for(const x of[-34,36])dot(X+x,34,Z,7+Math.sin(t*9+X+x),'#ffcf6a',.7);else if(d.type==='tkitchen'){burn(X-62,4,Z+12,1,t);lamp(X-62,36,Z+34,230,'#ff8a32',.8)}else if(d.type==='tbar'&&d.y)lamp(X,70,Z+26,190,'#ffc070',.5);else if(d.type==='tdesk')lamp(X-36,46,Z+20,190,'#ffcf80',.6);else if(d.type==='tstage'){const s=showNow(t);stage3(s,X,Z,t,lamp)}}
function stage3(s,X,Z,t,lamp){prop('tback~'+(s.k==='band'||s.k==='shut'&&(s.end?s.close<1&&s.t>2:s.t<2)?0:PLAYS[s.n].back),X,19,Z-148);if(s.k==='band')prop('tdrum',X+112,19,Z-44);
  for(const e of[-1,1])for(let i=0;i<6;i++){const q=mix(i*5,i*32+8,s.close);prop('tcurt',X+e*(184-q),19,Z-10+(i%2)*3)}
  for(let i=0;i<3;i++){const c=s.k==='band'?['#ffb050','#ff7ab0','#7fd0ff'][(i+(t*.5|0))%3]:'#ffe6b0';lamp(X-110+i*110,90,Z+6,230,c,s.close>.5?.2:.75)}
  nameTag(s.k==='band'?'THE RUSTY CHORDS':s.k==='shut'?'...':s.k==='bow'?'APPLAUSE':PLAYS[s.n].name.toUpperCase(),X,Z,176,'#ffe17a',15);
  if(s.k==='band')for(let i=0;i<10;i++){const k=(t*.22+i/10)%1,x=X-110+((i*67)%220);dot(x+Math.sin(k*9+i)*12,60+k*80,Z-30,2.6,['#ffd24a','#ff9ac0','#8fe8ff','#b0ff9a'][i%4],Math.sin(k*PI)*.9,2);dot(x+Math.sin(k*9+i)*12+3,67+k*80,Z-30,1.6,['#ffd24a','#ff9ac0','#8fe8ff','#b0ff9a'][i%4],Math.sin(k*PI)*.9,2)}}
let heaps=[],snowAt=null,ebr=[],ebrOf=null;
let labels=[];const label=(x,y,z,fn)=>labels.push([x,y,z,fn]);
function drawLabels(){const L=labels;labels=[];if(talkK>.35)return;for(const [x,y,z,fn] of L){const [a,b]=V3.screen(x,y,z);if(a<-160||b<-20||a>VW+160||b>VH+40)continue;g.save();g.translate(Math.round(a),Math.round(b));fn();g.restore()}}
const nameTag=(s,x,y,z,col='#eafff8',size=12)=>label(x,y,z,()=>{g.font='bold '+size+'px Runestone,monospace';g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle='rgba(10,14,16,.85)';g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0)});
const bubble=(o_,line,z,tag)=>label(o_.x,o_.y,z,()=>{const q=g,o={x:0,y:0};q.scale(1.15,1.15);q.font='bold 10px Runestone,monospace';const w=q.measureText(line).width+12;if(tag){q.fillStyle='#2a1a0c';q.fillRect(o.x-w/2-1.5,o.y-14.5,w+3,17);q.fillStyle=tag;q.fillRect(o.x-w/2,o.y-13,w,14);q.fillStyle='#2a1608'}else{q.fillStyle='#2a1a0c';q.fillRect(o.x-w/2-1.5,o.y-15.5,w+3,19);q.fillStyle='#f6ecd0';q.fillRect(o.x-w/2,o.y-14,w,16);q.fillStyle='#2a1a0c';q.fillRect(o.x-3,o.y+2,6,3)}q.textAlign='center';q.fillText(line,o.x,o.y-2.5)});
// how somebody holds themselves: [arm swing, turn, sideways, what the hand holds tilts]
function poseOf(a,p,t,S){const k=p.k||0,s=Math.sin,e=Math.max(0,s(t*.9+k)),c=(t*.17+k)%1,up=c<.28?s(c/.28*PI):0;
  if(a==='drink')return{R:[.95+up*1.25,0,-.12-up*.34,-up*.75],L:[.9,0,.14],nod:-up*.28};if(a==='eat'){const b=Math.max(0,s(t*2.4+k));return{R:[.9+b*1.15,0,-.16-b*.34,.5],L:[.95,0,.2],nod:.18-b*.1}}
  if(a==='talk')return{R:[.9+e*.55,0,-.1+s(t*2.1+k)*.24],L:[.9+Math.max(0,s(t*1.3+k*2))*.7,0,.1+s(t*1.7+k)*.25],nod:s(t*2.6+k)*.06};if(a==='laugh')return{R:[.9,0,-.14],L:[.9,0,.14],lean:-.12+Math.abs(s(t*7+k))*.09,nod:-.25+Math.abs(s(t*7+k))*.14};
  if(a==='cheer')return{R:[2.5+s(t*3+k)*.25,0,-.05,-.2],L:[.9,0,.14],nod:-.15};if(a==='sleep')return{R:[1.25,0,-.5],L:[1.25,0,.5],lean:.72+s(t*1.1+k)*.03,nod:.5};if(a==='clap')return{R:[1.45,0,-.28-.2*Math.abs(s(t*9+k))],L:[1.45,0,.28+.2*Math.abs(s(t*9+k))]};
  if(a==='pray')return{R:[1.2,0,-.62],L:[1.2,0,.62],nod:.42+s(t*.7+k)*.04,lean:.1};if(a==='listen')return{R:[.85,0,-.3],L:[.85,0,.3],nod:s(t*.6+k)*.05};if(a==='bless')return{R:[1.1,0,-.1,.05],L:[2.2+s(t*.8+k)*.25,0,-.2],nod:-.08};if(a==='sing')return{R:[1.1,0,-.45],L:[1.1,0,.45],nod:-.16+s(t*3+k)*.1,lean:-.05,tw:s(t*1.6)*.1};
  if(a==='read')return{R:[1.05,0,-.35],L:[1.05,0,.35],nod:.3};if(a==='write')return{R:[.95,0,-.1+s(t*9+k)*.06],L:[.9,0,.25],nod:.3};if(a==='teach')return{R:[1.9+s(t*1.4+k)*.4,0,0],L:[.7,0,.2]};if(a==='cast')return{R:[1.5,0,-.05,.1],L:[1.6+s(t*1.3+k)*.3,0,.1],nod:.05};
  if(a==='pour')return{R:[1.1+s(t*1.2+k)*.4,0,-.25],L:[1.0+s(t*1.7+k)*.25,0,.2],tw:s(t*.6+k)*.35};if(a==='stir')return{R:[1.15,0,-.1+s(t*4)*.25,.2],L:[.8,0,.2],nod:.2};if(a==='chop')return{R:[1.2+Math.abs(s(t*7))*.5,0,-.1],L:[1.05,0,.3],nod:.28};if(a==='carry')return{R:[1.35,0,-.05,0]};
  if(a==='wave'||a==='shout')return e>.25?{R:[2.7,0,s(t*7+k)*.35],L:[2.2+s(t*3)*.3,0,-.2],nod:-.2}:{R:[.3,0,-.1],L:[.3,0,.1]};
  if(a==='lute')return{R:[.95,.3,-.45+s(t*13)*.12,.3],L:[1.25,0,-.2+s(t*3)*.12],nod:s(t*5.5)*.08,tw:s(t*2.75)*.12};if(a==='flute')return{R:[1.75,0,-.35],L:[1.75,0,.15],nod:s(t*5.5)*.06,lean:s(t*2.75)*.06};if(a==='fiddle')return{R:[1.3,.35,-.25,0],L:[1.55,0,.05],tw:s(t*5.5)*.16,nod:.1};if(a==='drum')return{R:[.85+Math.max(0,s(t*11))*.7,0,-.15],L:[.85+Math.max(0,-s(t*11))*.7,0,.15],nod:s(t*5.5)*.12};if(a==='song')return{R:[1.3+s(t*1.6)*.7,0,.15],L:[1.3-s(t*1.6)*.7,0,-.15],nod:-.1+s(t*2.7)*.08,tw:s(t*1.3)*.25};
  return null}
function indoorLife(t,dt,V,view,on,lamp,blob){if(floor)return;tavernTick(dt);tune(t);if(!inside)return;const S=showNow(t),pub=inside==='pub',beat=Math.floor(t/2.6);
  for(const p of INN){if(p.room!==inside||npcOpen==='waiter'&&talkK>.2&&talkAt&&talkAt.who!==p&&Math.hypot(p.x-talkAt.x,p.y-talkAt.y)<330&&p.y>talkAt.y-34)continue;let x=p.x,y=p.y,z=p.z||0,ry=p.ry,a=p.act,main=p.main||null,off=null,tag=p.tag,line=null;
    if(p.band&&(S.k!=='band'&&!(S.k==='shut'&&(S.end?S.t>2:S.t<1.6))))continue;if(p.play!==undefined){if(!(S.n===p.play&&(S.k==='play'||S.k==='bow'||S.k==='shut'&&!S.end&&S.t>1.5)||S.k==='shut'&&S.end&&(S.n+2)%3===p.play&&S.t<1.6))continue;const n=PLAYS[p.play].cast.length,sp=S.k==='play'&&S.line[0]===p.role,home=(p.role-(n-1)/2)*84;x=(ROOMS.pub.x+9+M)*T+home*(S.k==='bow'?.7:1)+Math.sin(t*.45+p.role*2)*16;y=(ROOMS.pub.y+3.5+M)*T+(sp?14:0);ry=S.k==='bow'?0:sp?Math.sin(t)*.3:home<0?.9:-.9;a=S.k==='bow'?'bowing':sp?'talk':'listen';if(sp&&S.lk<3.4)line=S.line[1];
      if(talkK<.2&&line)bubble({x,y},line,z+76);if(a==='bowing'){const q=Math.max(0,Math.sin(t*2));Act3.person(put,p,Chars3.body(p.race,p.cls,p.sex,p.tint),{x,y,z,ry,dt,t,gear:p.gear,pose:{R:[.6,0,-.6],L:[.2,0,.3],lean:q*.8,nod:q*.3}});blob({x,y},15);continue}}
    if(p.act==='dance'){const on_=S.k==='band',q=t*2.4+(p.pair%2)*PI+(p.pair>>1),cx=(ROOMS.pub.x+6.5+(p.pair>>1)*5+M)*T,cy=(ROOMS.pub.y+6.75+M)*T;if(on_){x=cx+Math.cos(q)*19;y=cy+Math.sin(q)*13;z=Math.abs(Math.sin(t*7))*4;ry=Math.atan2(cx-x,cy-y)}else{x=cx+(p.pair%2?17:-17);y=cy;ry=PI}a=on_?'cheer':'clap';if(!on_&&S.k!=='bow')a='listen'}
    if(!view({x,y},60))continue;if(p.serve===undefined&&!p.sit&&z<8)blob({x,y},15);
    if(pub&&S.k==='bow'&&['talk','drink','laugh','cheer','eat'].includes(a)&&hash(p.k*9|0,S.n)<.7)a='clap';else if(pub&&S.k==='band'&&a==='laugh'&&(t+p.k)%20<9)a='clap';
    if(!main&&(a==='drink'||a==='cheer')&&!p.pair&&p.pair!==0)main='mug';if(p.keep)main='mug';if(a==='fiddle'){main='bowstick';off='fiddle'}if(a==='drum')off='drumstick';
    if(tag&&Math.sin(t*.9+p.k)>.25)z+=Math.abs(Math.sin(t*6+p.k))*5;
    if(talkK>.1&&talkAt&&talkAt.who===p){ry=0;blob(p,15)}
    Act3.person(put,p,Chars3.body(p.race,p.cls,p.sex,p.tint),{x,y,z,ry,dt,t:t+p.k,main,off,offArg:0,sit:p.sit,gear:p.gear,pose:poseOf(a,p,t,S)});
    if(a==='cast'){dot(x+Math.sin(ry)*26,46+Math.sin(t*3+p.k)*5,y+Math.cos(ry)*26,13+Math.sin(t*5)*3,p.k%2<1?'#8fe8ff':'#c9a6ff',.6);for(let i=0;i<3;i++){const k=(t*.5+i/3+p.k)%1;dot(x+Math.sin(ry)*(26+k*30),44+k*26,y+Math.cos(ry)*(26+k*30),1.8,'#c8f6ff',1-k,2)}}
    if(talkK>.15)continue;if(a==='sleep'){const k=(t*.35+p.k)%1;bubble({x:x+8+k*10,y},'z',z+52+k*18)}
    if(tag&&Math.sin(t*.9+p.k)<=.25&&p.tag)bubble({x,y},tag,z+74,tag.startsWith('FOR')?'#ffd24a':'#8fe07a');
    if(p.lineT>0&&p.line)bubble({x,y},p.line,z+74);else if(p.say&&a!=='sleep'&&Math.hypot(x-V.x,y-V.y)<420){const L=CHAT[a==='clap'?'clap':p.say],h=hash(beat+(p.k*7|0),(p.k*31)|0);if(p.tag?Math.sin(t*.9+p.k)>.25:h<(a==='clap'?.05:p.say==='table'?.022:p.say==='queue'||p.say==='tower'?.09:.05))bubble({x,y},L[(beat+(p.k*13|0))%L.length],z+74)}}
  if(G.proved&&pub&&talkK<.15)for(const h of G.offers)if(roomOf(h)==='pub')bubble(h,'FOR HIRE',(G.offers.indexOf(h)%2?104:88),'#ffd24a');
  // your own plate or mug
  const q=seatOf(P),m=TAV&&TAV.meal;if(q&&m&&talkK<.1){const d=q.bar?21:25;prop('dish~'+MENU[m.id][3],q.x+Math.sin(q.ry)*d,q.bar?35:24,q.y+Math.cos(q.ry)*d,0,1.15);if(MENU[m.id][3]!=='water')for(let i=0;i<2;i++){const k=(t*.5+i/2)%1;dot(q.x+Math.sin(q.ry)*d+Math.sin(k*6+i)*3,38+k*16,q.y+Math.cos(q.ry)*d,2.4+k*3,'#e8e0d0',(1-k)*.14)}}
  if(P.sayT>0){P.sayT-=dt;if(q&&P.line)bubble({x:q.x,y:q.y},P.line,80)}}
// ---- the band's tunes, played note by note. Three jigs of our own, in six-eight time ----
let AC=null,bus=null,nextB=0,step_=0;const wakeAudio=()=>{if(AC||SETTINGS.music===false)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();bus=AC.createGain();bus.gain.value=0;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=5200;bus.connect(f);f.connect(AC.destination);bus.f=f}catch(e){}};addEventListener('pointerdown',wakeAudio);addEventListener('keydown',wakeAudio);
// notes are steps of the scale (0 = low home note), '.' holds, '-' rests; twelve to a bar pair
const TUNES=[{root:62,bpm:112,mode:[0,2,3,5,7,9,10],a:'0 . 2 4 . 2 3 . 1 0 . - 2 . 4 7 . 6 5 . 4 2 . - 4 . 4 5 4 2 3 . 1 -1 . - 0 2 4 3 1 -1 0 . . 0 . -',b:'7 . 7 8 7 5 6 . 4 2 . 4 5 . 5 6 5 3 4 . 2 0 . 2 7 . 9 8 . 7 6 5 4 5 . 6 4 2 0 1 . -1 0 . . 0 . -',ch:[0,3,0,4,0,6,3,0]},
  {root:57,bpm:126,mode:[0,2,4,5,7,9,11],a:'4 5 6 7 . 4 5 . 3 1 . - 4 5 6 7 . 9 8 7 6 7 . - 9 . 7 8 . 6 7 . 5 4 . 2 3 4 5 4 2 1 0 . . 0 . -',b:'0 . 4 2 . 4 1 . 3 5 . 3 0 . 4 2 . 4 6 5 4 5 . - 7 . 7 6 . 6 5 . 5 4 . 4 3 5 3 2 1 -1 0 . . 0 . -',ch:[0,4,0,3,4,0,3,4]},
  {root:55,bpm:96,mode:[0,2,3,5,7,8,10],a:'4 . . 2 . 0 1 . 2 3 . . 2 . . 0 . -2 -1 . . - . - 4 . . 5 . 4 7 . 6 5 . . 4 . 2 1 . -1 0 . . - . -',b:'7 . . 9 . 7 8 . . 6 . 4 5 . . 7 . 5 4 . . - . - 2 . 3 4 . 2 5 . 4 3 . 1 2 . 0 -1 . 1 0 . . - . -',ch:[0,3,4,0,0,5,3,0]}].map(q=>({...q,a:q.a.split(' '),b:q.b.split(' ')}));
const ton=(type,f,t0,len,v,o={})=>{const s=AC.createOscillator(),q=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t0);if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.4;lg.gain.value=f*.007;l.connect(lg);lg.connect(s.frequency);l.start(t0+.12);l.stop(t0+len+.1)}q.gain.setValueAtTime(0,t0);q.gain.linearRampToValueAtTime(v,t0+(o.at||.006));if(o.pluck)q.gain.exponentialRampToValueAtTime(.0008,t0+len);else{q.gain.setValueAtTime(v,t0+Math.max(.02,len-.05));q.gain.linearRampToValueAtTime(0,t0+len)}s.connect(q);q.connect(bus);s.start(t0);s.stop(t0+len+.05)};
let noise_=null;const hit_=(t0,v,f,len)=>{if(!noise_){noise_=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate);const d=noise_.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=AC.createBufferSource(),q=AC.createGain(),b=AC.createBiquadFilter();s.buffer=noise_;b.type='bandpass';b.frequency.value=f;q.gain.setValueAtTime(v,t0);q.gain.exponentialRampToValueAtTime(.0008,t0+len);s.connect(b);b.connect(q);q.connect(bus);s.start(t0);s.stop(t0+len)};
function tune(t){if(!AC)return;const S=showNow(t),X=(ROOMS.pub.x+9+M)*T,Y=(ROOMS.pub.y+4+M)*T,play=S.k==='band'&&SETTINGS.music!==false&&!document.hidden;let v=0;if(play&&mode==='play'){if(inside==='pub')v=mix(.34,.09,clamp(Math.hypot(P.x-X,P.y-Y)/1500,0,1));else if(!inside&&!floor)v=.07*clamp(1-Math.hypot(P.x-(66+M)*T,P.y-(75+M)*T)/620,0,1)}
  const now=AC.currentTime;bus.gain.setTargetAtTime(v,now,.25);bus.f.frequency.setTargetAtTime(inside==='pub'?5200:620,now,.2);if(!play||v<.002){nextB=0;return}if(AC.state==='suspended')AC.resume();if(nextB<now){nextB=now+.06;step_=0}
  const q=TUNES[S.n],d=60/q.bpm/3*1.0;while(nextB<now+.28){const n=step_%192,part=n<96?q.a:q.b,i=n%48,bar=i/6|0,t0=nextB,N=k=>440*2**((q.root+12*Math.floor(k/7)+q.mode[((k%7)+7)%7]-69)/12),c=part[i];
    if(c!=='.'&&c!=='-'){let len=1;while(part[i+len]==='.'&&i+len<48)len++;ton('triangle',N(+c+7),t0,d*len*.96,n%96<48?.16:.2,{vib:len>1,at:.03});ton('sine',N(+c+14),t0,d*len*.9,.045,{at:.04});ton('sawtooth',N(+c),t0,Math.min(.5,d*len+.1),.05,{pluck:1})}
    const ch=q.ch[bar];if(i%6===0){ton('triangle',N(ch-7)/2,t0,d*2.6,.3,{pluck:1});hit_(t0,.34,150,.14)}if(i%6===3){ton('triangle',N(ch-3)/2,t0,d*2.4,.2,{pluck:1});hit_(t0,.2,210,.1)}if(i%3===2)for(const k of[0,2,4])ton('triangle',N(ch+k),t0+k*.006,.22,.055,{pluck:1});if(i%3)hit_(t0,.035,6200,.04);
    step_++;nextB+=d}}
// a hero's face: the real 3D figure with all it wears, drawn once and kept until something changes
const faces=new Map();let fs_=null;
let doll_=null;function doll3(h,c,turn,t){const S_=360,W_=wpn(h),B=Chars3.body(h.c.race,h.c.id,h.c.sex,h.c.tint);
  if(!fs_)face3(h);if(!doll_)doll_={rt:new THREE.WebGLRenderTarget(S_,S_,{samples:4}),cam:new THREE.PerspectiveCamera(22,1,1,1200),px:new Uint8Array(S_*S_*4),raw:canvas(S_,S_),dark:canvas(S_,S_),e:{}};const D=doll_;
  const gear={hat:isPriest(h)?'halo':'',chest:h.mail?'leather':isPriest(h)?'vestment':'',veil:h.veil?1:0,hook:h.hook?1:0,boots:h.boots?1:0,picks:h.picks?1:0,tat:h.c.race==='barbarian'?h.tat||0:0,note:h.pin?1:0,quiver:h.geared&&(h.wp==='bow'||h.wp==='longbow')?1:0};
  const group=new THREE.Group(),add=(k,m)=>{const q=new THREE.Mesh(Kit3.get(k),fs_.mat);q.matrixAutoUpdate=false;q.matrix.copy(m);group.add(q)};Act3.person(add,{},B,{x:0,y:0,z:0,ry:turn,dt:.016,t,gear,main:h.geared?h.wp:null,off:h.geared&&W_.shield?'shield':null,offArg:W_.small?0:h.sh||0,iron:h.iron});
  const tall={elf:74,human:72,barbarian:84,dwarf:58,fox:62}[h.c.race]*1.12;D.cam.position.set(0,tall*.8,tall*2.5);D.cam.lookAt(0,tall*.47,0);D.cam.updateMatrixWorld();fs_.s.add(group);group.updateMatrixWorld(true);
  const was=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(D.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(fs_.s,D.cam);renderer.readRenderTargetPixels(D.rt,0,0,S_,S_,D.px);renderer.setRenderTarget(was);renderer.shadowMap.autoUpdate=au;fs_.s.remove(group);
  const q=D.raw.getContext('2d'),im=q.createImageData(S_,S_);for(let y=0;y<S_;y++)im.data.set(D.px.subarray((S_-1-y)*S_*4,(S_-y)*S_*4),y*S_*4);q.putImageData(im,0,0);
  const z=D.dark.getContext('2d');z.globalCompositeOperation='source-over';z.clearRect(0,0,S_,S_);z.drawImage(D.raw,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#1a120c';z.fillRect(0,0,S_,S_);
  if(c.width!==S_)c.width=c.height=S_;const o=c.getContext('2d');o.clearRect(0,0,S_,S_);for(let i=0;i<8;i++)o.drawImage(D.dark,Math.cos(i*.785)*2.4,Math.sin(i*.785)*2.4);o.drawImage(D.raw,0,0)}
function face3(h){const B=Chars3.body(h.c.race,h.c.id,h.c.sex,h.c.tint),gear={hat:isPriest(h)?'halo':'',chest:h.mail?'leather':isPriest(h)?'vestment':'',veil:h.veil?1:0,tat:h.c.race==='barbarian'?h.tat||0:0,note:h.pin?1:0,quiver:h.wp==='bow'||h.wp==='longbow'},key=[h.c.race,h.c.id,h.c.sex,h.c.tint,JSON.stringify(gear)].join();let c=faces.get(key);if(c)return c;
  const S_=384;if(!fs_){const s=new THREE.Scene(),k=new THREE.DirectionalLight(0xfff2dc,2.5),f=new THREE.DirectionalLight(0xa8c8ff,1.1),r=new THREE.DirectionalLight(0xffd9a0,1.5);k.position.set(-2,3,4);f.position.set(4,1,2);r.position.set(1,3,-4);s.add(k,f,r,new THREE.HemisphereLight(0xffffff,0x8a7a6a,1.25));fs_={s,cam:new THREE.PerspectiveCamera(24,1,1,900),rt:new THREE.WebGLRenderTarget(S_,S_,{samples:4}),mat:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})}}
  const group=new THREE.Group(),add=(k,m)=>{const q=new THREE.Mesh(Kit3.get(k),fs_.mat);q.matrixAutoUpdate=false;q.matrix.copy(m);group.add(q)};Act3.person(add,{},B,{x:0,y:0,z:0,ry:.42,dt:.016,t:0,gear});
  fs_.s.add(group);group.updateMatrixWorld(true);const box=new THREE.Box3();for(const q of group.children){q.geometry.computeBoundingBox();const b=q.geometry.boundingBox.clone().applyMatrix4(q.matrix);if(b.max.x-b.min.x<40)box.union(b)}
  const hgt=box.max.y,look_=hgt*.76;fs_.cam.position.set(0,look_+6,hgt*1.52);fs_.cam.lookAt(0,look_,0);fs_.cam.updateMatrixWorld();
  const was=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(fs_.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(fs_.s,fs_.cam);const px=new Uint8Array(S_*S_*4);renderer.readRenderTargetPixels(fs_.rt,0,0,S_,S_,px);renderer.setRenderTarget(was);renderer.shadowMap.autoUpdate=au;fs_.s.remove(group);
  const raw=canvas(S_,S_),q=raw.getContext('2d'),im=q.createImageData(S_,S_);for(let y=0;y<S_;y++)im.data.set(px.subarray((S_-1-y)*S_*4,(S_-y)*S_*4),y*S_*4);q.putImageData(im,0,0);
  // a dark outline all round, like everything else in the game
  c=canvas(S_,S_);const o=c.getContext('2d'),dark=canvas(S_,S_),z=dark.getContext('2d');z.drawImage(raw,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#1a120c';z.fillRect(0,0,S_,S_);for(let i=0;i<12;i++)o.drawImage(dark,Math.cos(i*.5236)*5.6,Math.sin(i*.5236)*5.6);o.drawImage(raw,0,0);if(faces.size>40)faces.clear();faces.set(key,c);return c}
// an essence lying in the dungeon: the same live picture as in the bag, standing in the world so walls and heroes can pass in front
const souls3=[];function soul3(i,t,n,lamp,blob){if(n>=6)return;const k=i.it.slice(4),e=ESSENCES[k];let m=souls3[n];
  if(!m){const u={uR:{value:new THREE.Vector2(160,160)},uT:{value:0},uPix:{value:0},uSeed:{value:0}};for(const q of['uDeep','uMid','uLite','uWisp','uInk'])u[q]={value:new THREE.Vector3()};for(const q of['uA','uB','uC'])u[q]={value:new THREE.Vector4()};
    m=new THREE.Mesh(new THREE.PlaneGeometry(74,74),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:ESS_GLSL,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);souls3.push(m)}
  if(m.kind!==k){m.kind=k;const L=essLook(k);for(const q in L)Array.isArray(L[q])?m.material.uniforms[q].value.fromArray(L[q]):m.material.uniforms[q].value=L[q]}
  m.material.uniforms.uT.value=t;m.visible=true;const y=34+Math.sin(t*1.6+i.x)*3;m.position.set(i.x,y,i.y);m.quaternion.copy(cam3.quaternion);
  blob(i,12,.35);mark(i.x,i.y,20+Math.sin(t*2)*2,e.col,.7,1,2);lamp(i.x,40,i.y+12,210,e.col,1);for(let q=0;q<7;q++){const a=(t*.35+q/7)%1;dot(i.x+Math.sin(q*9+t)*16,6+a*90,i.y+Math.cos(q*7+t)*8,2,e.col,(1-a)*.9,2)}}
const PLAIN3=new Set(['vbarrel','vbarrel2','vcrate','vhay','vhaycart','vcart','vwell','vboat','ipew','ialtar','iglass','ibar','ishelf','ibooks','itable','icarpet','iboard']);
function townProp(d,t,N,lamp,V,view,ease_){const X=d.x,Z=d.y,Y=d.z||0;if(d.type==='pond')return true;if(d.type==='field'){if(view(d,150))prop('crop~'+(d.k||0),X,0,Z);return true}
  if(d.type==='bed'||d.type==='flower'||d.type==='mstall'||d.type==='bench'){if(view(d,50)){prop(d.type==='bench'?'bench':d.type+'~'+(d.k||0),X,0,Z,d.type==='flower'?hash(X|0,Z|0)*6:d.ry||0);if(d.type==='mstall'){const a=d.ry||0;if(d.race)person(d.race==='human'?'elf':'fox',d.race,d.sex,X-Math.sin(a)*24,8,Z-Math.cos(a)*24,t,undefined,a)}if(d.type==='mstall')lamp(X,40,Z+16,120,'#ffc46a',.1+.6*N)}return true}
  if(d.type==='canal'){if(!inside){for(const q of curbs())if(view(q,40))prop('curb',q.x,0,q.y,q.ry);waterLife(t,view);skyLife(t,V,view,N)}return true}
  if(LIFE.has(d.type)){if(d.type==='ttable'&&npcOpen==='waiter'&&talkK>.2&&talkAt&&d.y>talkAt.y-20&&Math.abs(d.y-talkAt.y)<260)return true;if(view(d,d.room?260:/^(qstand|qtent|cstand|ctent|cforge)$/.test(d.type)?130:60)){if(d.type[0]==='c')campLight(d,X,Z,t,N,lamp);const key=d.type+(Kit3.has(d.type+'~'+(d.k||0))?'~'+(d.k||0):'');prop(key,X,Y,Z,d.ry||0,d.s||1,1,d.s||1);if(d.room)hallLight(d,X,Y,Z,t,lamp);if(d.type==='cstand')lamp(X,62,Z+26,190,LOOK_[d.k],.3+.5*N);if(d.type==='qstand'){lamp(X+40,50,Z+26,190,'#ffc46a',.35+.6*N);dot(X+66,34,Z+4,16,'#ffd28a',.5)}if(d.type==='bspit'){burn(X,5,Z,1.1,t);lamp(X,40,Z+20,230,'#ff8a32',.5+.5*N);for(let i=0;i<5;i++){const k=(t*.18+i/5)%1;dot(X+Math.sin(k*5+i)*8,46+k*70,Z,6+k*12,'#b8b2a6',(1-k)*.22)}}if(d.type==='bhut'){lamp(X,24,Z+78,170,'#ff9a3c',.2+.7*N);for(let i=0;i<5;i++){const k=(t*.1+i/5+hash(X|0,2))%1;dot(X+Math.sin(k*5+i)*7+k*16,84+k*64,Z,6+k*13,'#c4c1ba',Math.min(1,k*6)*(1-k)*.3)}}if(d.type==='bskull'){for(const x of[-15,15])dot(X+x,37,Z+19,8+Math.sin(t*3+x)*2,'#ff6a3a',.6);lamp(X,30,Z+40,180,'#ff7a3a',.2+.5*N)}if(d.type==='eshroom'){dot(X,24,Z+4,34+Math.sin(t*1.4+X)*4,'#7ff0e0',.14+.3*N);lamp(X,26,Z+14,140,'#7ff0e0',.15+.7*N);for(let i=0;i<4;i++){const k=(t*.15+i/4)%1;dot(X+Math.sin(i*3+t)*18,12+k*44,Z+Math.cos(i*2+t*.7)*12,1.6,'#d9fff6',(1-k)*.9,2)}}if(d.type==='elantern'){dot(X+20,41,Z,15,'#c9ffe6',.35+.35*N);lamp(X+20,40,Z+10,150,'#c9ffe6',.1+.7*N)}if(d.type==='earch'&&N>.2)lamp(X,50,Z+16,160,'#c9ffe6',.6*N);if(d.type==='dlamp'){dot(X,52,Z,15,'#ffb04a',.35+.35*N);lamp(X,50,Z+12,170,'#ffb04a',.15+.75*N)}if(d.type==='dgear'){for(let i=0;i<4;i++){const k=(t*.4+i/4)%1;dot(X-29+Math.sin(i*4)*3*k,54+k*34,Z,3+k*9,'#e8ecef',(1-k)*.35)}}if(d.type==='flantern'){for(const [x,c] of[[-28,'#ff8a3c'],[-14,'#ffd24a'],[0,'#ff6a5a'],[14,'#ff8a3c'],[28,'#ffd24a']])dot(X+x,37+Math.abs(x)*.16,Z+2,11,c,.2+.35*N);lamp(X,40,Z+14,180,'#ff9a4c',.1+.75*N)}if(d.type==='lfgfire'){burn(X,12,Z,.95,t);lamp(X,40,Z+20,230,'#ff9a3c',.4+.5*N)}if(d.type==='treering'){const [dx,dy]=seenBy(V.x-X,V.y-Z);d.fade3=mix(d.fade3??1,Math.abs(dx)<46&&dy<-6&&dy>-130?.35:1,ease_);prop('tr~pink',X,17,Z,.6,1.45,d.fade3>.97?1:d.fade3,1.5);for(let i=0;i<8;i++){const k=(t*.1+i/8)%1;dot(X+Math.sin(k*9+i*2)*44,112-k*108,Z+Math.cos(k*7+i)*36,2,'#ffc4de',(1-k)*.9,2)}for(let i=0;i<4;i++)dot(X+Math.cos(i*1.57+.6)*30,66+Math.sin(t+i)*2,Z+Math.sin(i*1.57+.6)*26,6,'#ffd66e',.25+.6*N);lamp(X,60,Z+20,190,'#ffc4de',.1+.5*N)}if(d.type==='swordring'){dot(X,52,Z+4,34+Math.sin(t*1.6)*4,'#8fe8ff',.28);for(let i=0;i<6;i++){const k=(t*.16+i/6)%1,a=i*2.4+t*.4;dot(X+Math.cos(a)*15,20+k*70,Z+Math.sin(a)*12,1.8,'#bff4ff',(1-k)*.9,2);dot(X+Math.cos(i*1.047)*17,26,Z+Math.sin(i*1.047)*17,4+Math.sin(t*9+i),'#ffcf6a',.75)}lamp(X,60,Z+20,190,'#8fe8ff',.15+.5*N)}if(d.type==='brazier'){burn(X,32,Z,.95,t);lamp(X,50,Z+20,210,'#ff9a3c',.35+.45*N)}if(d.type==='camppot'){for(let i=0;i<4;i++){const k=(t*.3+i/4)%1;dot(X+Math.sin(k*5+i)*5,36+k*40,Z,4+k*7,'#c9c4b8',(1-k)*.16)}}}return true}
  if(d.type==='bridge'){if(view(d,200)){prop('bridge~'+Math.min(10,d.l)+'~'+d.hw,X,0,Z,d.ry);for(const a of[-1,1])for(const b of[-1,1]){const u=a*(d.hw*T+5),v=b*d.l*16,x=X+Math.cos(d.ry)*u+Math.sin(d.ry)*v,z=Z-Math.sin(d.ry)*u+Math.cos(d.ry)*v;dot(x,66,z,20,'#ffd66e',.25+.4*N)}lamp(X,60,Z,210,'#ffc864',.1+.3*N)}return true}
  if(d.type==='gate'){if(view(d,260)){const [dx,dy]=seenBy(V.x-X,V.y-Z);d.fade3=mix(d.fade3??1,talkK<.1&&Math.abs(dx)<d.hw*T+70&&dy<-4&&dy>-230*cp/sp?.35:1,ease_);prop('gate~'+d.race+'~'+d.hw,X,0,Z,d.ry,1,d.fade3>.97?1:d.fade3);lamp(X,70,Z+20,210,'#ffc864',.1+.3*N)}return true}
  if(d.type==='wtower'){if(view(d,220)){const [dx,dy]=seenBy(V.x-X,V.y-Z);d.fade3=mix(d.fade3??1,talkK<.1&&Math.abs(dx)<60&&dy<-20&&dy>-250*cp/sp?.35:1,ease_);prop('wtower',X,0,Z,0,1,d.fade3>.97?1:d.fade3);if(N>.2)lamp(X,120,Z+40,160,'#ffc864',.6*N)}return true}
  if(d.type==='statue'){if(view(d,90))prop('statue',X,0,Z,d.ry,1.15);return true}
  if(d.type==='garland'){if(view(d,150)){prop('garland~'+d.l,X,0,Z,d.ry);if(N>.2)dot(X,84,Z,46,'#ffd66e',.22*N)}return true}
  if(d.type==='tbook'){const y=46+Math.sin(t*1.3+d.k)*7;prop('tbook~'+d.k,X+Math.sin(t*.4+d.k*2)*9,y,Z,t*.5+d.k,1,1,1,-.35,0);dot(X,y,Z,13,'#c9a6ff',.25);return true}
  if(PLAIN3.has(d.type)){if(view(d,90)){prop(d.type,X,Y,Z,d.type[0]==='v'&&d.type!=='vwell'?hash(X|0,Z|0)*1.2-.6:0);
      if(d.type==='iglass'){lamp(X,50,Z+30,130,'#ffe2a0',.2);dot(X,Y+32,Z+6,40,'#ffe2a0',.25)}if(d.type==='ialtar'){for(const s of[-30,30])dot(X+s,62,Z-28,9+Math.sin(t*8+s),'#ffe17a',.8);lamp(X,70,Z+10,240,'#ffe08a',.35)}
      if(d.type==='itable'){dot(X+4,31,Z+9,8+Math.sin(t*9+X),'#ffcf6a',.8);lamp(X,44,Z+12,110,'#ffb45a',.45)}if(d.type==='ibar')lamp(X,70,Z+30,190,'#ffc070',.7)}return true}
  if(d.type==='ttree'){if(view(d,110)){const [dx,dy]=seenBy(V.x-X,V.y-Z);d.fade3=mix(d.fade3??1,talkK<.1&&Math.abs(dx)<30&&dy<-6&&dy>-90?.35:1,ease_);prop('tr~'+d.k,X,0,Z,hash(X|0,Z|0)*6.28,.9+hash(Z|0,X|0)*.35,d.fade3>.97?1:d.fade3,.95+hash(Z|0,X|0)*.35,Math.sin(t*.8+X*.01)*.01,0);if(d.k==='pink')for(let i=0;i<3;i++){const k=(t*.11+i/3+hash(X|0,i))%1;dot(X+Math.sin(k*9+i*2)*34,74-k*74,Z+Math.cos(k*7+i)*24,1.9,'#ffc4de',(1-k)*.9,2)}}return true}
  if(d.type==='vtower'){if(view(d,300)){prop('vtower',X,0,Z,0,1.25);for(let i=0;i<5;i++){const a=t*.5+i*1.2566,y=300+Math.sin(t*1.3+i)*9;prop('ball',X+Math.cos(a)*84,y-60,Z-72+Math.sin(a)*84,a,.55)}dot(X,372,Z-72,46+Math.sin(t*2)*5,'#8fe8ff',.5);lamp(X,60,Z+20,220,'#8fe8ff',.3+.7*N)}return true}
  if(d.type==='vmill'){if(view(d,220)){prop('vmill',X,0,Z);prop('vsails',X,98,Z+14,0,1,1,1,0,t*.45);lamp(X,50,Z+26,130,'#ffc46a',.1+.7*N)}return true}
  if(d.type==='vwheel'){if(view(d,90)){prop('vwheel',X,42,Z,0,1,1,1,t*.7);for(let i=0;i<8;i++){const k=(t*1.3+i/8)%1;dot(X-10+Math.sin(i*5)*12,62-k*60,Z+40+Math.cos(i*3)*6,2.4,'#bfe9ff',.8-k*.5,2)}}return true}
  if(d.type==='isun'){if(view(d,160)){prop('isun',X,Y+20,Z+4,0,1,1,1,0,t*.08);dot(X,Y+20,Z+12,60+Math.sin(t*1.5)*5,'#ffe98a',.28);for(let i=0;i<14;i++){const k=(t*.07+i/14)%1;dot(X+Math.sin(i*4.1)*190,120-k*110,Z+40+(i*53%260),1.8,'#fff0a0',Math.sin(k*3.14)*.7)}}return true}
  if(d.type==='ihearth'){prop('ihearth',X,0,Z);burn(X,6,Z+14,1,t);lamp(X,34,Z+34,240+Math.sin(t*11)*10,'#ff8a32',1.1);return true}
  if(d.type==='ichandelier'){prop('ichandelier',X,Y,Z,t*.05);for(let i=1;i<10;i+=2){const a=i*.6283+t*.05;dot(X+Math.cos(a)*34,Y+12,Z-Math.sin(a)*34,8,'#ffd27a',.8)}lamp(X,Y-20,Z+10,330,'#ffcf80',.9);return true}
  if(d.type==='icandle'){prop('v~candle',X,0,Z,0);for(const a of[-4,0,4])dot(X+a,37,Z-5,5+Math.sin(t*9+X+a),'#ffb050',.9);lamp(X,40,Z+10,150,'#ffb45a',.5);return true}
  if(d.type==='irune'){prop('irune',X,0,Z,t*.12);dot(X,10,Z,90,'#6fd6ff',.16);lamp(X,30,Z,200,'#7fd8ff',.7);return true}
  if(d.type==='iorb'){prop('iorb',X,Math.sin(t*1.7+X)*1.5,Z,t*.6);dot(X,38,Z,30,'#8fe8ff',.45);lamp(X,44,Z+14,150,'#8fe8ff',.7);return true}
  return false}
// one piece of castle furniture, with its light
function castleProp(d,t,N,lamp,V){const X=d.x,Z=d.y+(d.z3||0)*T,s=d.s||1;
  if(d.k==='pillar'){prop('v~pillar',X,0,Z-16);return}
  if(d.ry)prop('v~'+d.k,X+18,0,d.y-45,PI/2);else prop('v~'+d.k,X,0,Z,0,s);
  if(d.k==='candle'){for(const a of[-4,0,4])dot(X+a,37,Z-5,5+Math.sin(t*9+X+a),'#ffb050',.9);dot(X,38,Z-5,26,'#ff9632',.35);lamp(X,40,Z+10,120,'#ff9a46',.34)}
  else if(d.k==='niche'){dot(X,30,Z-8,7+Math.sin(t*7+X),'#9fdcff',.9);dot(X,30,Z-8,24,'#4aa0ff',.4);lamp(X,32,Z+8,110,'#5aaaff',.35)}
  else if(d.k==='stairs'){for(const [x,z,y] of STAIR_FIRE)burn(X+x,y-4,Z+z,.45,t);lamp(X-10,60,Z+10,170,'#ff9632',.42)}
  else if(d.k==='mirror'){dot(X,30,Z-4,26+Math.sin(t*2)*3,'#8fd0ff',.35);lamp(X,34,Z+14,140,'#8fd0ff',.35)}
  else if(d.k==='window')lamp(X,36,Z+16,90,'#7fb0ff',.22)
  else if(d.k==='cage')for(let i=0;i<7;i++){const a=i*2.4+t*.5;dot(X+Math.cos(a)*26,24+Math.sin(t+i)*14,Z-22+Math.sin(a)*22,2,'#d6ff8a',.5+.5*Math.sin(t*2+i*3))}}
const bigBody=new Map(),bossBody=(type,S)=>{let B=bigBody.get(type);if(!B)bigBody.set(type,B={...(type==='king'?Chars3.body('zombie'):Chars3.body('human','human','f',type==='echo'?0:0)),S:2*S});return B};
function boss3(f,k,t,dt,blob,lamp){const st=f.st||0,king=f.type==='king',sleep=st===9,ry=Math.atan2(f.lx||0,f.ly??1);
  for(const [x,y,r,q] of bossMarks(f)){mark(x,y,r,'#ff3a20',.35+.3*q,1,2.2);mark(x,y,r,'#ff3a20',.22,0,2);mark(x,y,r*q,'#ff5030',.35,0,2.1)}
  blob(f,king?34:22,.34);const v=mem3(f);if(v.st!==st){v.was=v.st;v.st=st;v.at=t}const since=t-v.at;
  const B_=BOSS,W_=st===1?[king?'cleave':'orb',king?B_.sweep.wind:B_.fan.wind]:st===3?[king?'hammer':'orb',king?B_.slam.wind:B_.nova.wind]:st===5&&king?['thrust',B_.charge.wind]:null;let atk=null;
  if(W_)atk={kind:W_[0],t:Math.min(W_[1]*.99,Math.max(0,W_[1]-f.t)),rel:W_[1],dur:W_[1]+.4};else if((st===8||st===6)&&since<(st===6?9:.4)&&(v.was===1||v.was===3||v.was===5&&king))atk={kind:v.was===5?'thrust':v.was===1?king?'cleave':'orb':king?'hammer':'orb',t:.3+Math.min(since,st===6?.05:.4),rel:.3,dur:.8};
  const fade=f.flash>0?2:f.frozen>0?3:f.type==='echo'?.55:st===5&&!king?.3:1,z=sleep&&king?17:!king?3+Math.sin(t*2+f.id)*2:0;
  const tip=Act3.person(put,f,bossBody(f.type,k.size),{x:f.x,y:sleep&&king?f.home?f.y-26:f.y-26:f.y,z,ry,dt,t,fade,sit:sleep&&king,atk,main:king?'greatsword':'staff',gear:king?{hat:'crown',chest:'royal'}:{hat:'tiara',chest:'gown'}});
  dot(f.x,king?40:30,f.y,king?60:40,king?'#ff5a30':'#8fd0ff',f.hp<f.max*.5&&!sleep?.3:.12);lamp(f.x,50,f.y+14,king?170:140,king?'#ff6a3a':'#8fd0ff',sleep?.25:.45);if(tip)dot(tip.x,tip.y,tip.z,st===1||st===3?24:12,'#9fe8ff',.7);
  if(st===6)for(let i=1;i<5;i++)dot(f.x-f.lx*i*22,26,f.y-f.ly*i*22,26-i*4,'#ff5a30',.4-i*.07)}
// ---- one frame ----
function frame(t){
  const dt=clamp(t-lastT,0,.05);if(t>lastT&&t-lastT<.5&&!fixed_&&fancy){slow=slow*.98+(t-lastT)*.02;if(slow>.03){fancy=false;console.info('3D: reflections and light beams off to keep the game smooth')}}lastT=t;if(built!==ground){buildWorld();slow=0}
  const L=LOOKS[look],ease_=1-Math.exp(-dt*9);yaw+=(yawTo-yaw)*ease_;if(Math.abs(yawTo-yaw)<.0005)yaw=yawTo;pitch=mix(pitch,L.pitch*PI/180,ease_);zoom=mix(zoom,L.zoom,ease_);
  if(Math.abs(zoom-L.zoom)<.002)zoom=L.zoom;if(Math.abs(pitch-L.pitch*PI/180)<.0005)pitch=L.pitch*PI/180;
  const focus=talkFocus();if(focus)talkAt={x:focus.x,y:focus.y,z:focus.z||0,who:focus};talkK=focus?Math.min(1,talkK+dt*2.6):Math.max(0,talkK-dt*3.4);const e_=talkK*talkK*(3-2*talkK);
  const indoor=roomOf(anchor()),q_=indoor&&ROOMS[indoor];roomK=q_?Math.min(1,roomK+dt*3):0;if(q_){pitch=mix(pitch,Math.min(pitch,41*PI/180),roomK);zoom=L.zoom*mix(1,VH/((q_.view||q_.h)*T*.98+40)/L.zoom,roomK)}
  if(talkK>0){yaw=mix(yaw,talkAt&&talkAt.who&&talkAt.who.turn?Math.round((yaw-PI)/(2*PI))*2*PI+PI:Math.round(yaw/(2*PI))*2*PI,e_);pitch=mix(q_?41*PI/180:L.pitch*PI/180,TALK.pitch,e_);zoom=mix(q_?zoom:L.zoom,VH/TALK.tall,e_)}LIFT=mix(LIFT0,TALK.lift+(talkAt?talkAt.z:0),e_);
  size();rx=Math.cos(yaw);rz=-Math.sin(yaw);sp=Math.sin(pitch);cp=Math.cos(pitch);dir=[Math.sin(yaw)*cp,sp,Math.cos(yaw)*cp];uR.value.set(rx,0,rz);
  const A0_=anchor(),A_=q_&&roomOf(A0_)?q_.view?{x:mix(A0_.x,clamp(A0_.x,(q_.x+M)*T+Math.min(VW/zoom/2-30,q_.w*T/2),(q_.x+q_.w+M)*T-Math.min(VW/zoom/2-30,q_.w*T/2)),roomK),y:mix(A0_.y,(()=>{const f=VH/zoom/2/sp,a=(q_.y+M)*T+f-150*cp/sp-14,b=(q_.y+q_.h+M)*T-f+26;return a>b?(a+b)/2:clamp(A0_.y,a,b)})(),roomK)}:{x:mix(A0_.x,(q_.x+q_.w/2+M)*T,.8*roomK),y:mix(A0_.y,(q_.y+q_.h/2+M)*T-26,.85*roomK)}:A0_,slim=VW<VH,V=talkK>0&&talkAt?{x:mix(A_.x,talkAt.x+(slim?0:VW/zoom*(.5-TALK.side))*(talkAt.who&&talkAt.who.turn?-1:1),e_),y:mix(A_.y,talkAt.y,e_)}:A_,sky0=env();inside=roomOf(A0_);const sky=inside?{...sky0,dark:.5,w:'clear',power:0,snow:0,wet:0,flash:0,ta:0}:sky0,texel=VH/zoom/(rh-2);if(slim&&talkK>0)LIFT-=14*e_;
  for(const k in rooms3)rooms3[k].visible=k===inside;world3.visible=!inside;
  // sky and sun
  const dark=Math.max(forest?.42:0,sky.dark),day=1-dark,grey=sky.w==='clear'?0:sky.power,az=-2.25+(forest?0:(Math.round(sky.hour*4)/4-13)*.09),el=forest?.95:.92;
  sunDir=[Math.cos(az)*Math.cos(el),Math.sin(el),-Math.sin(az)*Math.cos(el)];lr=(a=>[sunDir[2]/a,-sunDir[0]/a])(Math.hypot(sunDir[0],sunDir[2]));if(lr[0]*rx+lr[1]*rz<0)lr=[-lr[0],-lr[1]];
  const warm=sky.ta&&dark<.7?clamp(sky.ta*2,0,.5):.12,N=clamp((dark-.35)/.5,0,1);
  sun.color.setRGB(mix(mix(1,.9,grey*.3),.45,N),mix(mix(.95-warm*.35,.94,grey*.5),.58,N),mix(mix(.82-warm*.9,1,grey*.5),1,N));sun.intensity=PI*mix((floor?.95:.8)*(1-grey*.45),.24,N)*(inside?.4:1);
  hemi.color.setRGB(mix(.62,.17,N),mix(.70,.22,N),mix(.80,.42,N));hemi.groundColor.setRGB(mix(.34,.07,N),mix(.36,.09,N),mix(.40,.19,N));hemi.intensity=PI*(forest?.78:floor?.9:.8);if(inside){hemi.color.setRGB(.62,.52,.40);hemi.groundColor.setRGB(.30,.22,.16);hemi.intensity=PI*.62}if(forest)sun.intensity*=.62;
  U.uT.value=t;U.uDay.value=mix(1,.3,N);U.uSnow.value=sky.snow;if(castle)U.uRoof.value.set((castle.x+2)*T,(castle.y+2)*T,(castle.x+74)*T,(castle.y+36)*T);else U.uRoof.value.set(0,0,0,0);   // no snow on the floors indoors
  U.uWet.value=sky.wet;U.uNight.value=mix(U.uNight.value,clamp(Math.max((sky.dark-.18)/.3,({snow:.85,blizzard:1,storm:.9,rain:.6,fog:.7}[sky.w]||0)*sky.power,sky.snow*.8),0,1),Math.min(1,dt*1.5));U.uGloss.value=mix(U.uGloss.value,sky.w==='storm'||sky.w==='rain'&&sky.wet>.5?sky.power:sky.wet*.3,Math.min(1,dt*.6));U.uCloud.value=forest?.25:.42*(1-N);
  // camera, snapped to whole pixels; the leftover is given back when the picture is put on screen
  const shk=shake>0?shake:0;shake=Math.max(0,shake-dt);const tx=V.x+Math.sin(t*90)*shk*14,tz=V.y+Math.cos(t*77)*shk*10,ux=rz*sp,uz=-rx*sp;
  const a=(tx*rx+tz*rz)/texel,b=(tx*ux+LIFT*cp+tz*uz)/texel,ea=a-Math.round(a),eb=b-Math.round(b),sx=tx-(rx*ea+ux*eb)*texel,sy=LIFT-cp*eb*texel,sz=tz-(rz*ea+uz*eb)*texel;
  post.uniforms.off.value.set(ea,eb);
  const hw=rw*texel/2,hh=rh*texel/2;Object.assign(cam3,{left:-hw,right:hw,top:hh,bottom:-hh});cam3.updateProjectionMatrix();const far_=mix(2600,92,Math.min(1,e_*1.6));cam3.position.set(sx+dir[0]*far_,sy+dir[1]*far_,sz+dir[2]*far_);cam3.up.set(0,1,0);cam3.lookAt(sx,sy,sz);
  {const g_=SHADOW*2/2048,s=sunDir,ax=[lr[0],0,lr[1]],bx=[s[1]*ax[2],s[2]*ax[0]-s[0]*ax[2],-s[1]*ax[0]],p=ax[0]*V.x+ax[2]*V.y,q=bx[0]*V.x+bx[2]*V.y,dp=Math.round(p/g_/32)*g_*32-p,dq=Math.round(q/g_/32)*g_*32-q;
    sun.target.position.set(V.x+ax[0]*dp+bx[0]*dq,bx[1]*dq,V.y+ax[2]*dp+bx[2]*dq);sun.position.copy(sun.target.position).add(new THREE.Vector3(...s).multiplyScalar(1800));sun.target.updateMatrixWorld()}
  // things in the world
  liveS.reset();fxS.reset();liveG.clearRect(0,0,2048,2048);fxG.clearRect(0,0,1024,1024);
  swirl.visible=beamM.visible=false;
  const lights=[],lamp=(x,y,z,r,col,a=1)=>lights.push([x,y,z,r,col,a]),blob=(o,r,a=.3)=>mark(o.x,o.y,r*.92,'#020a08',Math.min(1,a*1.5),0,1.2);
  const vw=VW/zoom/2+70,vt=VH/zoom/2/sp+40,vb=VH/zoom/2/sp+90/sp,view=(o,m=0)=>{const [a_,b_]=seenBy(o.x-V.x,o.y-V.y);return Math.abs(a_)<vw+m&&b_>-vt-m&&b_<vb+m},on=o=>view(o);
  for(const c of critters)if(on(c)){const w=seenBy(c.vx,c.vy),k=c.vx;c.vx=w[0];act(c,40,24,20,16,()=>drawCritter(c),{feet:4,cast:false});c.vx=k}
  if(!floor&&!inside){if(ebrOf!==buildings){ebrOf=buildings;ebr=[];const E=buildings.filter(b=>b.folk==='elf'&&!b.kind).map(b=>{const th=b.rot*PI/2,cx=b.mw%2?0:16,cz=-Math.min(b.md*16,70);return{b,x:b.fx+Math.cos(th)*cx+Math.sin(th)*cz,y:b.fy-Math.sin(th)*cx+Math.cos(th)*cz,n:0}}),L=[];E.forEach((p,i)=>E.slice(i+1).forEach(q=>L.push([Math.hypot(p.x-q.x,p.y-q.y),p,q])));L.sort((a,c)=>a[0]-c[0]);for(const [l,p,q] of L){const n=Math.round((l-148)/32);if(n<3||n>9||p.n>1||q.n>1)continue;if(ebr.some(o=>Math.hypot(o.x-(p.x+q.x)/2,o.y-(p.y+q.y)/2)<80))continue;p.n++;q.n++;ebr.push({x:(p.x+q.x)/2,y:(p.y+q.y)/2,ry:Math.atan2(q.x-p.x,q.y-p.y),n,s:(l-146)/(n*32),p:p.b,q:q.b})}}
    for(const o of ebr)if(view(o,260)){const f=Math.min(o.p.fade3??1,o.q.fade3??1),[dx,dy]=seenBy(V.x-o.x,V.y-o.y);prop('ebridge~'+o.n,o.x,127,o.y,o.ry,1,f>.97&&!(Math.abs(dx)<o.n*18&&dy<-60&&dy>-230)?1:.35)}}
  if(!floor&&!inside)for(const b of buildings){if(!view(b,b.w*16+(b.folk==='elf'?330:150)))continue;const [dx,dy]=seenBy(V.x-b.x,V.y-(b.y-b.d*16)),hide=talkK<.1&&Math.abs(dx)<b.w*18&&dy<-b.d*8&&dy>-b.d*16-(b.folk==='elf'&&!b.kind?430:b.f*64+70)*cp/sp;b.fade3=mix(b.fade3??1,hide?.3:1,ease_);const fd=b.fade3>.97?1:b.fade3;
    if(b.kind==='ghall'){prop('ghall',b.x,0,b.y,0,1,fd);for(const z of[30,-286])for(const x of[-50,50])lamp(b.x+x,84,b.y+z,190,'#ffc864',.15+.22*N);continue}
    if(b.kind==='vtower'){prop('vtower',b.x,0,b.y,0,1,fd);for(let i=0;i<6;i++){const a=t*.35+i*1.0472,y=470+Math.sin(t*1.1+i)*14;prop('ball',b.x+Math.cos(a)*150,y,b.y-128+Math.sin(a)*150,a,.8);dot(b.x+Math.cos(a)*150,y,b.y-128+Math.sin(a)*150,20,'#8fe8ff',.35)}dot(b.x,694,b.y-128,80+Math.sin(t*2)*8,'#8fe8ff',.55);for(const x of[-34,34]){dot(b.x+x,113,b.y+4,22,'#8fe8ff',.5);lamp(b.x+x,100,b.y+20,240,'#8fe8ff',.4+.7*N)}for(let i=0;i<12;i++){const k=(t*.1+i/12)%1;dot(b.x+Math.sin(i*3+t*.3)*130,20+k*420,b.y-128+Math.cos(i*3+t*.3)*130,2.2,'#a8f0ff',Math.sin(k*3.14)*.8)}continue}
    prop('hs~'+[b.folk,b.mw,b.md,b.f,b.v].join('~'),b.fx,0,b.fy,b.rot*PI/2,1,fd);{const a=b.rot*PI/2,X=b.dx+Math.cos(a)*26+Math.sin(a)*20,Z=b.dy-Math.sin(a)*26+Math.cos(a)*20;lamp(X,38,Z,130,'#ffc46a',.15+.75*N);if(N>.25)dot(X,38,Z,15,'#ffd28a',.4*N)}if(b.folk==='elf'){const a=b.rot*PI/2,cz=-Math.min(b.md*16,70),X=b.fx+Math.sin(a)*cz,Z=b.fy+Math.cos(a)*cz;lamp(X+Math.sin(a)*84,126,Z+Math.cos(a)*84,230,'#d6ffb0',.1+.8*N);for(let i=0;i<7;i++){const k=(t*.09+i/7+hash(X|0,i))%1,q=70+i*11;if(N>.25)dot(X+Math.sin(i*2.4+t*.3)*q,14+k*150,Z+Math.cos(i*2.4+t*.23)*q,2.4,i%2?'#e8ff9a':'#a8ffd0',Math.sin(k*PI)*N,2);else if(i<4)dot(X+Math.sin(i*2.4+k*4)*q,(1-k)*250,Z+Math.cos(i*2.4+k*3)*q,2.2,['#8ac45e','#a0d884','#c0dc62','#ffc4e0'][b.v%4],Math.sin(k*PI)*.8,2)}}}
  for(const I of grass3)I.visible=sky.snow<.8&&Math.hypot(I.mid[0]-V.x,I.mid[1]-V.y)<720+Math.hypot(vw,vb);
  for(const d of decor){if(!floor&&(d.room||null)!==inside)continue;if(!floor&&townProp(d,t,N,lamp,V,view,ease_))continue;if(d.type==='tower')continue;if(d.type==='guild'){if(view(d,200)){prop('guild',d.x,0,d.y);for(const x of[-34,34]){dot(d.x+x,40,d.y+10,22,'#ffc864',.35);lamp(d.x+x,44,d.y+26,190,'#ffc864',.25+.7*N)}for(let i=0;i<4;i++){const k=(t*.16+i/4)%1;dot(d.x+62+Math.sin(k*6+i)*8,190+k*50,d.y-84,6+k*12,'#9aa09c',(1-k)*.2)}}continue}if(d.type==='temple'){if(view(d,420)){const [dx,dy]=seenBy(d.x-V.x,d.y-128-V.y);const S_=1.32;d.fade3=mix(d.fade3??1,talkK<.1&&Math.abs(dx)<300&&dy>150?.3:1,ease_);prop('temple',d.x,0,d.y,0,S_,d.fade3>.97?1:d.fade3);for(const x of[-60,0,60])lamp(d.x+x*2,60,d.y+10,230,'#ffe08a',.12+.7*N);dot(d.x,394,d.y-168,120+Math.sin(t*1.5)*8,'#ffe98a',.35);dot(d.x,50,d.y-36,80,'#ffe98a',.3);for(let i=0;i<10;i++){const k=(t*.12+i/10)%1;dot(d.x+Math.sin(i*4)*190,20+k*150,d.y+20+Math.cos(i*3)*14,2,'#fff0a0',1-k)}}continue}if(d.type==='vox'){if(view(d,130))castleProp(d,t,N,lamp,V);continue}if(!(on(d)||d.type==='tree'&&view(d,170)))continue;
    const spin=hash(d.x|0,d.y|0)*6.283;
    if(d.type==='tree'){const [dx,dy]=seenBy(d.x-V.x,d.y-V.y),hides=dy>4&&dy<(d.img.height-60)/sp&&Math.abs(dx)<d.img.width*.3;d.fade3=mix(d.fade3??1,hides?.3:1,ease_);const dd=treeArt.dead.indexOf(d.img);
      prop(dd>=0?'dead'+dd:'oak'+pal2(d.img,treeArt.oak),d.x,0,d.y,spin,1,d.fade3>.97?1:d.fade3,1.12,Math.sin(t*.8+d.x*.01)*.008,Math.sin(t*.6+d.y*.01)*.008);continue}
    if(d.type==='bush2'){prop('bush2'+pal2(d.img,treeArt.bush),d.x+(d.shake>0?Math.sin(d.shake*55)*d.shake*7:0),0,d.y,spin,1);continue}
    if(d.type==='shroom'){const i=Math.max(0,treeArt.shroom.findIndex(m=>m.img===d.img));prop('shroom'+i,d.x,0,d.y,spin,1);dot(d.x,14,d.y,44,d.col,.24);lamp(d.x,16,d.y+6,125,d.col,.65);continue}
    if(d.type==='prop'){const fence=d.k[0]==='G';prop(d.k,d.x,0,d.y-12);if(d.k==='P0'||d.k==='P3'){const q=1+Math.sin(t*9+d.x)*.06,y=d.k==='P0'?50:40;for(const [a_,b_] of[[0,1],[1,0],[0,-1],[-1,0]])dot(d.x+a_*15,y,d.y-12+b_*15,17*q,'#ff963c',.34);lamp(d.x,46,d.y+8,210*q,'#ff9a3c',1)}continue}
    const X=d.x,Z=d.y;
    if(d.type==='shop'){const o=d.shop;prop('shop|'+o.col+'|'+o.v,X,0,Z-(d.ry?-14:14),d.ry||0);person(o.cls,o.race,o.sex,X,8,Z-(d.ry?-16:16),t,undefined,d.ry||0)}
    else if(d.type==='stall')prop('stall|'+d.col,X,0,Z-10);
    else if(d.type==='banner')prop('banner|'+d.col,X,0,Z);
    else if(d.type==='lamp'){prop('lamp',X,0,Z);if(d.basket)prop('basket~'+(d.basket-1),X,0,Z,spin);dot(X,48,Z,46,'#ffd66e',.2+.35*N);lamp(X,46,Z+12,230,'#ffc864',.35+.75*N)}
    else if(d.type==='fire'){prop('fire',X,0,Z);burn(X,3,Z,1,t);lamp(X,26,Z+8,190+Math.sin(t*11)*10,'#ff9632',1);for(let i=0;i<3;i++){const k=(t*.3+i/3)%1;mark(X,Z,0,'#000000',0);dot(X+Math.sin(k*6+i)*6,44+k*40,Z,5+k*9,'#8a948c',(1-k)*.16)}}
    else if(d.type==='fountain'){prop('fountain',X,0,Z-4);for(let i=0;i<22;i++){const k=(t*1.1+i/22*3)%1,a_=i*2.399,q=k*17;dot(X+Math.cos(a_)*q,42+k*16-k*k*40,Z-4+Math.sin(a_)*q,1.8,i%3?'#8fe6f0':'#ffffff',.9,2)}for(let i=0;i<2;i++){const k=(t*.6+i*.5)%1;mark(X,Z-4,12+k*12,'#c8fbff',(1-k)*.7,1,18)}}
    else if(['barrel','stakes','tent','rack','log','fern','bush'].includes(d.type))prop(d.type,X,0,Z-2,['fern','bush'].includes(d.type)?spin:0);
    else act(d,90,84,45,64,()=>drawDecor(d,t),{feet:9})}
  for(const m of souls3)m.visible=false;let soul_=0;
  for(const i of items)if(on(i)){if(i.type==='drop'&&i.it.startsWith('ess:')){soul3(i,t,soul_++,lamp,blob);continue}if(i.type==='chest'){prop('chest',i.x,0,i.y);continue}if(i.type==='drop'){const q=dropArt(i);blob(i,11,.3);picture(q,i.x,2+Math.sin(t*3+i.x)*2,i.y,q.height,{});dot(i.x,11,i.y,15,'#ffe9a8',.22);continue}const p_=i.type==='chest'?CHEST:i.type==='food'?FOOD:i.type==='key'?KEY:i.type==='veil'?VEIL:i.type==='hook'?HOOK_ICON:GEM;blob(i,13);picture(p_,i.x,i.type==='food'||i.type==='chest'?0:4+Math.sin(t*3+i.x)*3,i.y,p_.height,{})}
  {const standing=new Set(nests);for(const n of allNests){if(!on(n))continue;const key=(n.size??2)>1?'H0':'H1',[dx,dy]=seenBy(V.x-n.x,V.y-n.y+14);n.fade3=mix(n.fade3??1,Math.abs(dx)<40&&dy<22&&dy>-70/sp?.4:1,ease_);
    if(standing.has(n)){prop(key,n.x,0,n.y-14,0,1,n.fade3>.97?1:n.fade3);if(n.size)lamp(n.x,30,n.y+20,130,'#ffbe50',.5);if(n.hp<10)act(n,40,10,20,6,()=>{Rplain('#000',n.x-18,n.y-3,36,5);Rplain('#e0503f',n.x-17,n.y-2,34*Math.max(0,n.hp)/10,3)},{z:92,feet:2,dz:0,bias:60,cast:false})}
    else{if(n.gone===undefined)n.gone=t;const k=Math.min(1,(t-n.gone)/FALL);if(k<1){if(n.size)prop(key,n.x+Math.sin(t*60)*3*(1-k),0,n.y-14,0,1+k*.25,1-k*.7,Math.max(.05,1-k*k));for(let i=0;i<12;i++){const a_=i*.524,q=40*(.4+k);dot(n.x+Math.cos(a_)*q,10+k*20,n.y-8+Math.sin(a_)*q,10+k*16,'#beb496',.3*(1-k))}}prop('rub'+(n.size??2),n.x,(1-k*k)*-14,n.y-6,n.id||0,1)}}}
  for(const n of npcs)if((n.room||null)===inside&&on(n)){blob(n,15);if(NPCS[n.i].race!=='barbarian'&&!NPCS[n.i].calling){const o_=NPCS[n.i].orb,X=n.x+(o_?o_[0]:-30),Z=n.y+(o_?o_[1]:4),y=32+Math.sin(t*2+X)*2;prop('orb',X,0,Z);prop('ball',X,y,Z,t,1);dot(X,y,Z,24,'#6fe6ff',.3);lamp(X,y,Z+8,110,'#6fe6ff',.5)}const d=NPCS[n.i],q=npcMark(n.i);person(d.cls,d.race,d.sex,n.x,0,n.y,t,d.calling==='priest'?{hat:'halo',chest:'vestment'}:d.guild?{chest:'leather'}:d.calling?{hat:'hat',chest:'robe'}:undefined);
    if(talkK<.2){const z=d.camp?136:86;if(!d.camp)nameTag(d.name,n.x,n.y,z);if(q)nameTag(q,n.x,n.y,z+16+Math.sin(t*4)*3,'#f6c945',22)}}
  indoorLife(t,dt,V,view,on,lamp,blob);
  // adventurers and the watch: armour sets, weapons in hand, and something to say when you are close
  if(!floor&&!inside&&talkK<.6)for(const a of ADV)if(on(a)){const set=a.set;blob(a,17);const near=Math.hypot(a.x-P.x,a.y-P.y),look_=a.help&&a.help!=='stand'?a.ry:!a.watch&&near<70?Math.atan2(P.x-a.x,P.y-a.y):a.ry+Math.sin(t*.5+a.k*3)*.22,cheer=!a.watch&&(t+a.k*3)%11<.55;
    Act3.person(put,a,Chars3.body(a.race,a.cls,a.sex,a.i%3||0),{x:a.x,y:a.y,z:0,ry:look_,dt,t:t+a.k,main:a.main,off:a.off||null,offArg:a.watch?1:set==='knight'?2:1,iron:set==='sun',atk:cheer?{kind:'orb',t:((t+a.k*3)%11),rel:.3,dur:.55}:null,...(a.help?{sit:a.help==='sit',pose:a.help==='sit'?poseOf(a.k%3<1?'eat':'talk',a,t):a.help==='smith'?{R:[1.1+Math.max(0,Math.cos(t*6.9))*1.5,0,-.05,.2],L:[.9,0,.2],nod:.2}:a.help==='train'?{R:[1.2+Math.abs(Math.sin(t*3.4))*1.2,0,-.05,-.4],L:[.6,0,.1]}:a.help==='drum'?poseOf('drum',a,t*.6):a.help==='cast'?poseOf('cast',a,t):null,z:a.help==='sit'?9:0,offArg:0}:{}),gear:set==='-'?{}:set==='leather'||set==='apron'||set==='robe'?{chest:set,hat:set==='robe'?'hat':''}:set==='iron'?{hat:'iron',chest:'iron'}:set==='watch'?{hat:'iron',chest:'iron'}:set==='vest'?{hat:'halo',chest:'vestment'}:set?{hat:set,chest:set}:{note:1}});
    if(set==='arcane')dot(a.x,70,a.y,26,'#6fe6ff',.22);if(set==='sun'||set==='vest')dot(a.x,66,a.y,26,'#ffe98a',.2);if(set==='dragon'&&Math.random()<.3)dot(a.x+Math.random()*16-8,40+Math.random()*30,a.y,1.8,'#ffb03a',.9,2)}
  if(!floor&&!inside&&talkK<.1)for(const c of CAMPS){const X=(c.at[0]+M)*T,Y=(c.at[1]+M)*T;if(Math.hypot(P.x-X,P.y-Y)>190)continue;const n=Math.floor(t/4.2),a=ADV.find(a=>a.c===c&&a.i===n%c.who.length),line=c.say[(n*3+1)%c.say.length],k=t%4.2;if(!a||k>3.6)continue;
    bubble(a,line,90)}
  if(!floor&&!inside&&talkK<.6){for(const f of folkTown)if(on(f)){blob(f,15);const j=f.job,ry_=Math.atan2(f.dx,f.dy||.001),br=j?0:brolly(f,f.c.race,f.um??(f.um=Math.random()),sky,t,ry_);Act3.person(put,f,Chars3.body(f.c.race,f.c.id,f.c.sex,f.c.tint),{x:f.x,y:f.y,z:0,ry:Math.atan2(f.dx,f.dy||.001),dt,t,...(j?{main:j[6],gear:{hat:j[4],chest:j[5]},pose:j[6]==='bell'&&f.callShow>0?{R:[2.6,0,Math.sin(t*16)*.4]}:f.wait>0&&j[0]==='post'?{R:[1.5,0,0]}:j[6].endsWith('basket')?{R:[.75,0,.25],L:f.callShow>0?[2.3,0,-.2]:[.2,0,.1]}:null}:f.free&&f.there&&f.goal&&f.goal.kind==='mana'?{pose:{R:[1.5,0,-.1,.1],L:[1.5,0,.1],nod:.1}}:f.free&&f.there&&f.goal&&f.goal.kind==='shop'&&f.k<.5?{pose:{R:[1.1+Math.sin(t*2+f.k*9)*.3,0,0],L:[.2,0,.1]}}:br?{pose:{R:[1.25,0,-.12,.3]}}:{})});if(f.lit>envT){dot(f.x,40,f.y-22,60+Math.sin(t*14)*10,'#8fe8ff',.7);for(let i=0;i<8;i++){const k=(t*.9+i/8)%1;dot(f.x+Math.sin(i*2.4+t*3)*22*k,20+k*70,f.y-10+Math.cos(i*2.4+t*3)*16*k,3,'#bff4ff',1-k,2)}}if((j&&f.callShow>0||f.callTill>envT)&&talkK<.1)bubble(f,f.call,84)}
    for(const b of beasts)if(on(b)){if(b.wild){const big=/deer|stag|fawn/.test(b.kind),v=b.run>0?1.7:1,q=b.go?Math.abs(Math.sin(t*(big?7:9)*v+b.hx)):0,eat=!b.go&&Math.sin(t*.5+b.hx)>-.2;blob(b,big?13:6,.28);prop(b.kind,b.x,q*(big?b.run>0?9:3:b.run>0?8:5),b.y,Math.atan2(b.dx,b.dy),1,1,1,b.go?(.5-q)*(big?.16:.4):eat?(big?.2+Math.sin(t*3+b.hx)*.03:.12+Math.sin(t*9+b.hx)*.05):0,0);continue}blob(b,b.kind==='hen'?7:10,.28);const hop=b.go?Math.abs(Math.sin(t*13+b.hx))*2.4:0,peck=b.kind==='hen'&&!b.go?Math.max(0,Math.sin(t*5+b.hx))*.5:0;prop(b.kind,b.x,hop,b.y,Math.atan2(b.dx,b.dy),b.kind==='hen'?.95:1.15,1,b.kind==='hen'?.95:1.15,peck,0)}}
  // members resting in town go about in whatever they wear
  if(G.on&&!floor)for(const h of G.bench.concat(G.proved?G.offers:[]))if(roomOf(h)===inside&&on(h)){blob(h,16);if(talkK>.1&&talkAt&&talkAt.who===h){h.dx=0;h.dy=1}Act3.person(put,h,Chars3.body(h.c.race,h.c.id,h.c.sex,h.c.tint),{x:h.x,y:h.y,z:0,ry:Math.atan2(h.dx,h.dy||.001),dt,t,gear:{hat:isPriest(h)?'halo':'',chest:h.mail?'leather':isPriest(h)?'vestment':'',veil:h.veil?1:0,note:h.pin?1:0}});
    if(talkK<.2)act(h,120,20,60,14,()=>text(nick(h),h.x,h.y,9,'#cfe9d8','center'),{z:50*Math.min(1.5,1/cp)+5,feet:4,bias:140,cast:false})}
  // the portal: glowing broken rings turning inside each other above a stone step
  for(const I of grass3)I.scale.y=Math.max(.02,1-1.15*sky.snow);
  splash(t,V,sky);
  if(!floor){homeSign(t,dt);if(!inside&&sky.snow>.25){if(snowAt!==ground){snowAt=ground;heaps=[];buildings.forEach((b,i)=>{if(b.kind)return;const th=b.rot*PI/2,S=(a,z,k)=>{const x=b.fx+Math.cos(th)*a+Math.sin(th)*z,y=b.fy-Math.sin(th)*a+Math.cos(th)*z;heaps.push([x,y,k,i*2.3+a])},h=b.mw*T/2;S(-h+4,9,'heap');S(h-6,8,'heap');if(i%4===1&&streetNear(b.fx/T-M+Math.sin(th)*1.2+Math.cos(th)*(b.mw/2+.9),b.fy/T-M+Math.cos(th)*1.2-Math.sin(th)*(b.mw/2+.9),true)>1.5)S(h+30,34,'snowman')})}
    const k=clamp((sky.snow-.25)/.6,0,1);for(const [x,z,q,r_] of heaps)if(view({x,y:z},40))prop(q,x,q==='heap'?-3:0,z,r_%6.28,q==='heap'?.6+.5*k:Math.min(1,k*1.2),1,k)}if(!inside)grandPortal(t,N,lamp,V,view,dt)}else{
  if(on(portal)){prop('dais',portal.x,0,portal.y);prop('spikes',portal.x,1,portal.y,t*.25);for(let i=0;i<4;i++){const R_=29-i*6,sp_=t*(.9+i*.45)*(i%2?-1:1),c=i%2?'#6fe6ff':'#c9a6ff',n=34-i*5,tl=.25+i*.22;for(let j=0;j<n;j++){const a_=t*(1.6+i*.5)+j/n*4.9,cx=Math.cos(a_)*R_,cy=Math.sin(a_)*R_,X=cx*Math.cos(sp_)+cy*Math.sin(tl)*Math.sin(sp_),Z=-cx*Math.sin(sp_)+cy*Math.sin(tl)*Math.cos(sp_);dot(portal.x+X,38+cy*Math.cos(tl),portal.y+Z,2.4*(.5+j/n),c,.55,2)}}
    dot(portal.x,38,portal.y,9+Math.sin(t*6)*2,'#d8c8ff',.6);if(!floor)act(portal,150,20,75,14,()=>text('DUNGEON PORTAL',portal.x,portal.y,11,'#c9a6ff','center'),{z:84,feet:4,dz:0,bias:60,cast:false})}
  dot(portal.x,30,portal.y,52,'#7850ff',.25);lamp(portal.x,34,portal.y+14,230,'#9a7bff',.7);mark(portal.x,portal.y+4,34,'#7850ff',.35,0,1.4,.8);}
  if(HOMES[inside]&&G[inside]){const X0=roomPx(inside).x,Y0=roomPx(inside).y,F_=(t_,x,y,r_,z=0)=>{const key=FURN[t_][0];prop(key,x,z,y,r_,key==='statue'?.6:key==='treering'?.62:1,1,key==='statue'?.6:key==='treering'?.62:1);if(key==='standlamp'){lamp(x,54,y+8,190,'#ffdf9a',.9);dot(x,56+z,y,16,'#ffe9a0',.5)}if(key==='icandle')dot(x,46+z,y,10+Math.sin(t*9),'#ffcf6a',.8);if(key==='brazier'){burn(x,32+z,y,.9,t);lamp(x,50,y+12,190,'#ff9a3c',.8)}if(key==='treering')prop('tr~pink',x,11+z,y,.6,.8,1,.8);if(key==='fishtank')dot(x,34+z,y+8,26,'#8fe8ff',.3)};for(const f of G[inside].put||[])F_(f.t,X0+f.x,Y0+f.y,f.r);if(CARRY){const q=furnSpot(P);F_(CARRY.t,q.x,q.y,CARRY.r,5+Math.sin(t*5)*2);mark(q.x,q.y,24,'#9dffb0',.8,1,1.4)}}
  for(const c of soulList)if(on(c)){prop('soul',c.x,2+Math.sin(t*4+c.id)*2,c.y,t*2+c.id,1.25);dot(c.x,9,c.y,14,'#e8283c',.35)}
  for(const h of party){if(h.gone||talkK>.35)continue;if(h.pet&&on(h.pet))act(h.pet,80,70,40,50,()=>drawPet(h.pet,t),{});
    const q=pose(h),o={x:q.x,y:q.y};blob(o,18,q.z?0:.32);
    const B=Chars3.body(h.c.race,h.c.id,h.c.sex,h.c.tint),gear={hat:isPriest(h)?'halo':'',chest:h.mail?'leather':isPriest(h)?'vestment':'',veil:h.veil?1:0,hook:h.hook&&!(h.act&&h.act.tool==='hook')?1:0,boots:h.boots?1:0,picks:h.picks&&!(h.act&&h.act.tool==='picks')?1:0,tat:h.c.race==='barbarian'?h.tat||0:0,note:h.pin?1:0,quiver:floor&&(h.wp==='bow'||h.wp==='longbow')?1:0};
    if(h.hp<=0){Act3.person(put,h,B,{x:h.x,y:h.y,ry:.6,dt,t,dead:true,gear,fade:.999});continue}
    {const st=seatOf(h);if(st){const m=h===P?TAV.meal:null,b=m?Math.max(0,Math.sin(Math.min(1,(1.1-m.bite)/1.1)*PI))*(m.bite>0?1:0):0;Act3.person(put,h,B,{x:st.x,y:st.y,z:st.z,ry:st.ry,dt,t,sit:1,gear,main:m&&(MENU[m.id][4]||!m.id)?'mug':h!==P&&inside==='pub'?'mug':null,pose:m?{R:[.95+b*1.25,0,-.12-b*.34,m&&MENU[m.id][4]?-b*.75:.4],L:[.9,0,.14],nod:b?-b*.2:.05}:h===P||inside!=='pub'?{R:[.9,0,-.14],L:[.9,0,.14],nod:Math.sin(t*.8)*.05}:poseOf('drink',{k:party.indexOf(h)*3},t)});continue}}
    mark(q.x,q.y,17,roleCol(h),h===P?.95:.4,1,q.z+1.8);
    const dt_=clamp(t-(h.poseT??t),0,.05);h.poseT=t;h.crv=clamp01((h.crv||0)+(h.duck&&!h.up?dt_:-dt_)/.13);h.gdv=clamp01((h.gdv||0)+(guarding(h)?dt_:-dt_)/.09);
    const W_=wpn(h),armed=floor&&!h.act,m=armed&&h.atk,ry=m?Math.atan2(Math.cos(m.a),Math.sin(m.a)):h.act?Math.atan2(h.act.tx-h.act.fx,h.act.ty-h.act.fy):Math.atan2(h.dx,h.dy||.001),picks=h.act&&h.act.tool==='picks';
    const tip=Act3.person(put,h,B,{x:q.x,y:q.y,z:q.z,ry,dt,t,gear,cr:h.crv,gd:h.gdv,climb:h.act&&h.act.k==='up',fade:h.hurt>0&&(t*20|0)%2?2:1,main:armed?h.wp:picks?'pick':null,off:armed&&W_.shield?'shield':picks?'pick':null,offArg:W_.small?0:h.sh||0,iron:h.iron,
      atk:m?{kind:W_.kind,t:m.t,rel:W_.rel||REL[W_.kind],dur:W_.dur||DUR[W_.kind]}:h.chan>0?{kind:'orb',t:.23,rel:.24,dur:.55}:null});
    if(h.poison>0)for(let i=0;i<5;i++){const k=(t*.8+i/5)%1;dot(q.x+Math.sin(i*2.4)*11,q.z+12+k*40,q.y+Math.cos(i*2.4)*8,2.4,'#8cff5a',1-k,2)}
    if(h.ess&&h.hp>0)h.ess.forEach((k,i)=>{const e=ESSENCES[k],a=t*1.1+i*6.283/h.ess.length,y0=pose(h).z+30+Math.sin(t*1.9+i*2)*5;for(let q=5;q>=0;q--)dot(h.x+Math.cos(a-q*.17)*20,y0-q*.8,h.y+Math.sin(a-q*.17)*14,3.6-q*.5,q?e.col:'#ffffff',q?.8-q*.13:.95,2);dot(h.x+Math.cos(a)*20,y0,h.y+Math.sin(a)*14,9,e.col,.28)})
    if(h.chan>0){mark(h.x,h.y,24+Math.sin(t*5)*2,'#ffe14d',.9,1,2);mark(h.x,h.y,24,'#ffe98a',.3,0,1.9);lamp(h.x,40,h.y+10,170,'#ffe98a',.9);const o=party[h.healTo];if(o){mark(o.x,o.y,22,'#ffe98a',.5,0,1.9);for(let i=0;i<16;i++){const k=(t*1.3+i/16)%1;dot(mix(h.x,o.x,k)+Math.sin(i*2+t*5)*4,mix(56,30,k)+Math.sin(k*PI)*22,mix(h.y,o.y,k),3.4,'#ffec7a',.9-.5*k)}for(let i=0;i<6;i++){const k=(t*.9+i/6)%1;dot(o.x+Math.cos(i*1.05)*14,k*52,o.y+Math.sin(i*1.05)*10,2.6,'#fff6b0',1-k)}}}
    if(h.act&&h.act.tool==='hook')for(let i=0;i<14;i++){const k=i/13,up=h.act.k==='up',ax=up?h.act.tx:h.act.fx,ay=up?h.act.ty:h.act.fy,fly=up?clamp01(h.act.t/.35):1;dot(mix(q.x,mix(q.x,ax,fly),k),mix(q.z+34,mix(q.z+34,H,fly),k),mix(q.y,mix(q.y,ay,fly),k),2,'#d9b57a',1,2)}
    if(h.act&&h.act.tool==='boots')for(let i=0;i<5;i++){const k=(t*3+i*.2)%1;dot(q.x-8+i*4,q.z+2-k*12,q.y,3+k*3,'#e1dcb9',.5-k*.5)}
    if(h.soak)for(let i=0;i<Math.min(5,h.soak)+1;i++){const k=(t*1.2+i*.27)%1;dot(q.x+Math.sin(i*2.4)*10,q.z+42-k*40,q.y+Math.cos(i*2.4)*8,1.8,'#7cc4ff',1-k*.6,2)}
    if(m&&!m.done&&W_.kind==='orb')act(o,30,10,15,6,()=>{Rplain('#111b17',Math.round(o.x)-12,Math.round(o.y)-3,24,4);Rplain('#c9a6ff',Math.round(o.x)-11,Math.round(o.y)-2,22*Math.min(1,m.t/W_.rel),2)},{z:q.z+70,feet:0,bias:60,cast:false});
    lamp(q.x,q.z+46,q.y+22,h===P?210:140,'#ffe6be',(h===P?.55:.35)*N);if(tip){const c='#'+(isPriest(h)?'255,225,90':isMage(h)?MAGE_ELEMS[elemOf(h)].rgb:'111,230,255').split(',').map(v=>(+v|0).toString(16).padStart(2,'0')).join('');dot(tip.x,tip.y,tip.z,m&&!m.done?10+14*Math.min(1,m.t/W_.rel):10,c,.55);lamp(tip.x,tip.y,tip.z+8,120,c,.5)}}
  for(const f of foes){if(!on(f))continue;const k=FOES[f.type],w=seenBy(f.fx||f.face,f.fy||0),face=f.face,vf=Math.abs(w[0])<.15?(f.vf||1):w[0]<0?-1:1;f.vf=vf;
    const fade=f.flash>0?2:f.frozen>0||f.slow>0?3:1,ry=Math.atan2(f.fx||f.face*.01,f.fy??1),o={x:f.x,y:f.y,ry,dt,t,fade};
    if(f.burn>0)burn(f.x,k.wolf?22:12,f.y,.55,t+f.id);if(f.soak)for(let i=0;i<Math.min(5,f.soak)+1;i++){const q=(t*1.2+i*.27)%1;dot(f.x+Math.sin(i*2.4)*9,30-q*28,f.y+Math.cos(i*2.4)*7,1.8,'#7cc4ff',1-q*.6,2)}
    if(k.boss){boss3(f,k,t,dt,blob,lamp);continue}
    if(k.fly){blob(f,13,.28);const v=mem3(f);if(v.x!==undefined&&Math.hypot(f.x-v.x,f.y-v.y)>.1)v.ry=Math.atan2(f.x-v.x,f.y-v.y);v.x=f.x;v.y=f.y;Act3.bat(put,f,{...o,ry:v.ry||0,z:(solid(f.x/T|0,f.y/T|0)?H+12:30)+Math.sin(t*5+f.id)*3});continue}
    if(k.wolf){const stalk=f.type==='stalker',st=f.st||0,solidNow=st>0||fade>1||f.burn>0||f.soak>0,want=!stalk||solidNow?1:WOLF.faded+.07+Math.sin(t*2.3+f.id)*.06;f.vis=(f.vis??want)+(want-(f.vis??want))*(want>(f.vis??want)?.4:.1);
      const wry=st&&f.lx!==undefined?Math.atan2(f.lx,f.ly):ry;Act3.wolf(put,f,{...o,ry:wry,fade:fade>1?fade:f.vis>.96?1:f.vis});blob(f,26,.3*f.vis);
      if(stalk&&st===2)for(let i=1;i<5;i++)dot(f.x-f.lx*i*16,20,f.y-f.ly*i*16,17-i*2.5,'#39456b',.34-i*.06);
      const ex=f.x+Math.sin(wry)*26,ez=f.y+Math.cos(wry)*26;if(stalk)dot(ex,30,ez,9,'#a0f4ff',st===1?.8:.45);else{dot(f.x,24,f.y,st?46:24,'#54ffd8',st?.5:.2);lamp(f.x,26,f.y+6,st?150:80,'#54ffd8',st?1:.5);if(st===1){const q=1-Math.max(0,f.t)/WOLF.charge;dot(ex,30,ez,6+q*16,'#bafff0',.8*q);for(let i=0;i<6;i++)dot(f.x+(Math.random()-.5)*50,8+Math.random()*34,f.y+(Math.random()-.5)*40,2.2,'#a8ffe8',.9,2)}}
      continue}
    blob(f,15);const sh=f.type==='shaman',shot=f.type==='archer'||sh,v=mem3(f);if(sh){mark(f.x,f.y,19,'#c882ff',.7,1,1.6)}
    // they have no swing timer of their own: a jump in their cooldown means they just struck
    if(f.cd>(v.cd??f.cd)+.15)v.hit=0;v.cd=f.cd;if(v.hit!==undefined&&(v.hit+=dt)>.34)v.hit=undefined;
    const [main,off,kind]=({dagger:['dagger',0,'slash'],club:['club',0,'slash'],shield:['sword','shield','slash'],archer:['bow',0,'arrow'],shaman:['hexstaff',0,'orb'],ghoul:[null,0,'claw'],zombie:[null,0,'claw']})[f.type],
      atk=f.aim>0?{kind,t:.45-f.aim,rel:.45,dur:.75}:v.hit!==undefined?{kind,t:(shot?.45:.1)+v.hit,rel:shot?.45:.1,dur:shot?.79:.44}:null,
      tip=Act3.person(put,f,Chars3.body(f.type==='ghoul'||f.type==='zombie'?f.type:'goblin'),{...o,main,off,offArg:0,atk,sit:f.sit&&!(f.frozen>0),gear:{hat:f.type==='shield'||castleGuard(f)?'iron':f.type==='archer'?'hood':sh?'hat':'',chest:f.type==='archer'?'scout':sh?'robe':'',quiver:f.type==='archer'}});
    if(tip){dot(tip.x,tip.y,tip.z,f.aim>0?18:10,'#c86eff',.6);lamp(f.x,24,f.y+6,110,'#c86eff',.8)}
    if(f.aim>0){dot(f.x,62,f.y,3,'#f6c945',1,2,60);dot(f.x,70,f.y,3,'#f6c945',1,2,60);dot(f.x,75,f.y,3,'#f6c945',1,2,60)}
    f.face=face}
  for(const a of fallen)if(on(a)){const ang=Math.atan2(...seenBy(Math.cos(a.a),Math.sin(a.a)).reverse()),k=a.a;a.a=ang;act(a,50,44,25,34,()=>drawFallen(a),{feet:5,cast:false});a.a=k}
  if(forest&&floor===2){spookEnts([],t,on,V.x-VW/2,V.y-VH/2);
    for(const c of crows){if(c.z&&!c.gone&&!c.at3){const d=decor.find(d=>d.type==='tree'&&d.y===c.y-1&&Math.abs(d.x-c.x)<19);c.at3=d?[d.x,c.x-d.x]:[c.x,0]}
      if(c.gone>2.4||!on(c))continue;const hx=c.at3&&!c.gone?c.at3[0]+rx*c.at3[1]:c.x,hy=c.at3&&!c.gone?c.y+rz*c.at3[1]:c.y;const peck=!c.gone&&Math.sin(t*1.3+c.seed*3)>.86?3:0,fc=!c.gone&&Math.sin(t*.37+c.seed)>.6?-c.face:c.face;act({x:hx,y:hy},70,60,35,40,()=>drawCrow(hx,hy,fc,c.gone?(Math.sin(t*22+c.seed)>0?1:-1):0,peck,1),{z:c.z/cp*.98,feet:0,dz:2,bias:22,cast:!!c.gone});if(!c.gone)dot(hx+fc*12*rx,c.z/cp+16,hy+fc*12*rz,5,'#ff4632',.5,0,40)}
    for(const f of flyers)act(f,70,60,35,40,()=>drawCrow(f.x,f.y,seenBy(f.vx,f.vy)[0]<0?-1:1,Math.sin(t*14+f.seed)>0?1:-1,0,1),{z:150,feet:0});
    for(const d of decor)if(d.type==='bush2'&&d.eyes>0&&on(d)&&Math.sin(d.eyes*9)>-.93)for(const s of[-7,7])dot(d.x+rx*s,24,d.y+8+rz*s,3,'#ffd66e',Math.min(1,d.eyes*3,(1.6-d.eyes)*4),2,24);
    for(let i=0;i<14;i++){const X=V.x+((hash(i,31)*1700+t*(6+i%4*3)-V.x)%1600+1600)%1600-800,Z=V.y+((hash(i,32)*1300-V.y)%1300+1300)%1300-650;dot(X,14,Z,150,'#96b4be',.055,0,30)}}
  for(const p of pings){const age=t-p.t;if(age<4)for(let i=0;i<2;i++){const k=(age*.9+i*.5)%1;mark(p.x,p.y,8+k*34,p.c.col,(1-k)*Math.min(1,4-age),1,2.4)}if(age<4)lamp(p.x,30,p.y,120,p.c.col,.6)}
  // shots and spells
  const now=new Set();for(const r of rings){const k=(r.x|0)+','+(r.y|0)+','+r.fire;now.add(k);if(!rings3.has(k))newRing(r)}rings3=now;
  const along=s=>{const [x,y]=seenBy(s.vx,s.vy);return[x,y*sp]},streak=(s,y,len,r,col,a)=>{const l=Math.hypot(s.vx,s.vy)||1;for(let i=0;i<7;i++)dot(s.x-s.vx/l*len*i/7,y,s.y-s.vy/l*len*i/7,r*(1-i/8),col,a*(1-i/7))};
  const arrow=(s,y,...cols)=>{const [x,y_]=along(s);blob(s,9,.3);act(s,40,40,20,20,()=>bigArrow(s.x,s.y,Math.atan2(y_,x),...cols),{z:y,feet:0,dz:0,bias:20})};
  const emit=Math.random()<dt*60;
  for(const s of shots){if(!on(s))continue;const y=16+(s.high?H:0);
    if(s.type==='arrow'){streak(s,y,34,4,'#96ffaa',.5);arrow(s,y,'#f0d9a0','#f4f8ff','#6fe06a')}
    else if(s.spell){const [vx,vy]=along(s),c=MAGE_ELEMS[s.el];spell(s.x,y,s.y,170,170,85,85,()=>spellArt({...s,vx,vy},s.x,s.y,t,emit));lamp(s.x,24,s.y,220,'#'+c.rgb.split(',').map(v=>(+v|0).toString(16).padStart(2,'0')).join(''),1.5)}
    else if(s.type==='missile'){streak(s,y,18,6,'#be8cff',.7);dot(s.x,y,s.y,3,'#ffffff',1)}
    else if(s.type==='hammer'){dot(s.x,y,s.y,24,'#ffbe46',.5);const im=shotArt('hammer',s.t*22);act(s,70,70,35,35,()=>g.drawImage(im,Math.round(s.x)-im.width*.6,Math.round(s.y)-im.height*.6,im.width*1.2,im.height*1.2),{z:y,feet:0,dz:0,bias:20})}
    else{const hot=s.type==='fireball',c=s.el>0?MAGE_ELEMS[s.el].rgb:hot?'255,110,30':'110,190,255';streak(s,y,70,hot?26:16,c,.5);dot(s.x,y,s.y,hot?46:32,c,.8);dot(s.x,y,s.y,12,'#ffffff',1);lamp(s.x,26,s.y,hot?240:150,hot?'#ff8c32':'#6fd6ff',1.3)}}
  for(const b_ of bolts){if(!on(b_))continue;const y=16+(b_.high?H:0);if(b_.magic){const c=b_.magic===2?'#3cffc8':'#ff3296';streak(b_,y,46,15,c,.6);dot(b_.x,y,b_.y,28,c,.8);dot(b_.x,y,b_.y,7,'#ffffff',1);lamp(b_.x,24,b_.y,150,c,1.1)}else{streak(b_,y,30,5,'#ff3220',.7);arrow(b_,y,'#b5522f','#ff5a46','#c2231c')}}
  for(const r of rings){if(!on(r))continue;const k=1-Math.max(0,r.t)/RING_TIME[r.fire],out=1-(1-k)**3,fade=1-k,cols=['#82dcff','#ff8c28','#a0e6ff','#dcc8ff','#fff5d2','#ffeb78','#9dffd6','#6ab4ff','#ff8c28'],c=cols[r.fire]||'#ffffff',rad=[124,100,54,38,20,46,64,46,46][r.fire]||50;
    mark(r.x,r.y,rad*out+6,c,fade*.9,1,2.2);mark(r.x,r.y,rad*out+6,c,fade*.3,0,2);lamp(r.x,40,r.y,rad*3,c,2*fade);
    if(r.fire>=5)spell(r.x,4,r.y+8,230,250,115,190,()=>spellHitArt(r,k,out,fade,()=>{}));else{dot(r.x,16,r.y,rad*(.5+out*.5),c,fade*.8);dot(r.x,16,r.y,rad*.4,'#ffffff',fade*fade)}}
  for(const p of sparks){p.t+=dt;const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vy=p.vy*d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.up=(p.up??14)+((p.rise??(p.rise=40+Math.random()*90))-p.drop*p.t)*dt;if(p.up<1)p.up=1;const k=1-p.t/p.life;if(k>0)dot(p.x,p.up,p.y,p.size*(.6+k),p.rgb,k)}sparks=sparks.filter(p=>p.t<p.life);
  for(const p of bits)dot(p.x,14,p.y,2.5,p.col,.95,2);
  for(const d of decals){d.t+=dt;const a_=Math.max(0,1-d.t/d.life);mark(d.x,d.y+6,d.kind?58:100,d.kind?'#0f0804':'#bee6ff',a_*(d.kind?.75:.4),0,1.1)}decals=decals.filter(d=>d.t<d.life);
  // the nearest, brightest lights win
  const score_=l=>Math.hypot(l[0]-V.x,l[2]-V.y)/(.4+l[5])-l[3];lights.sort((p,q)=>score_(p)-score_(q));
  const many=lights.slice(0,LAMPS),dim=many.map(a=>{let n=1;for(const b of many)if(b!==a){const d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d<260)n+=(1-d/260)*b[5]*.9}return 1/n});
  lamps.forEach((l,i)=>{const s=lights[i];if(!s){l.intensity=0;return}l.position.set(s[0],Math.max(s[1],58)+22,s[2]);l.distance=s[3]*1.25;l.color.setRGB(...rgb(s[4]));l.intensity=PI*s[5]*dim[i]*(.28+.72*Math.max(N,forest?.8:inside?.75:0))});
  flushProps();for(const k in cards){cards[k].flush();casts[k].flush()}flats.flush();glows.flush();spells.flush();liveT.needsUpdate=true;fxT_.needsUpdate=true;
  // draw it
  post.uniforms.res.value.set(rw,rh);post.uniforms.texel.value=texel;post.uniforms.flash.value=sky.flash;const rn=RAIN[sky.w],wetT=rn?rn.tint*sky.power*.5:0;post.uniforms.tint.value.set(1-wetT,1-wetT*.75,1-wetT*.35);
  {const u=post.uniforms,k=(forest?.1:.085)*(1-grey*.8)*(floor||forest?1:.7)*(forest?1:1-N*.75);u.beam.value.set(sun.color.r*k,sun.color.g*k,sun.color.b*k);if(forest)u.beam.value.set(.018,.05,.07);
    u.cO.value.copy(cam3.position);u.cR.value.set(rx,0,rz);u.cU.value.set(ux,cp,uz);u.cD.value.set(...dir)}
  // mirror picture first: the same view from under the floor, for the pools to show
  renderer.shadowMap.autoUpdate=true;
  if(!fancy)post.uniforms.beam.value.set(0,0,0);
  if(inside)post.uniforms.beam.value.set(0,0,0);
  if(floorMesh&&!forest&&!inside&&fancy&&talkK<.05){floorMesh.visible=false;flats.mesh.visible=false;Object.assign(camM,{left:-hw,right:hw,top:hh,bottom:-hh});camM.updateProjectionMatrix();camM.position.set(sx+dir[0]*2600,-sy-dir[1]*2600,sz+dir[2]*2600);camM.up.set(-ux,cp,-uz);camM.lookAt(sx,-sy,sz);
    renderer.setRenderTarget(mirror);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,camM);floorMesh.visible=flats.mesh.visible=true;renderer.shadowMap.autoUpdate=false}
  renderer.setRenderTarget(rt);renderer.setClearColor(inside?0x0a0705:forest?0x0b141c:0x0a1a18,1);renderer.clear();renderer.render(scene,cam3);post.uniforms.tS.value=sun.shadow.map.texture;post.uniforms.mS.value.copy(sun.shadow.matrix);renderer.setRenderTarget(null);renderer.render(postScene,postCam);
  g.clearRect(0,0,VW,VH);weather(sky,t,V);hudPen();drawLabels();{const k=1-(performance.now()-doorFade)/500;if(k>0)Rplain('rgba(0,0,0,'+Math.min(1,k*1.4)+')',0,0,VW,VH)}
  if(t<noteT&&talkK<.1&&!inside){text(typeof note==='function'?note():note,VW/2,VH-20,16,'#f6c945','center')}
}
// falling rain, snow, fog and whiteout, drawn on the front canvas
function weather(e,t,V){const p_=e.power,rn=RAIN[e.w];
  if(rn){g.strokeStyle='rgba(190,214,240,.34)';g.lineWidth=rn.w;g.beginPath();for(let i=0;i<rn.n*p_;i++){const v=rn.v*(.85+hash(i,2)*.3),y=(hash(i,3)*3000+t*v-V.y*.7)%(VH+60),x=(hash(i,1)*4000+t*v*rn.slant-V.x)%(VW+60),Y=(y+VH+60)%(VH+60)-30,X=(x+VW+60)%(VW+60)-30,l=rn.len*(.6+hash(i,5)*.8);g.moveTo(X,Y);g.lineTo(X+rn.slant*l,Y+l)}g.stroke()}
  if(e.w==='fog'||e.w==='blizzard'){const day=1-e.dark*.8,near=e.w==='fog'?.1:.05,far=e.w==='fog'?.55:.97,gr=g.createRadialGradient(VW/2,VH/2,70,VW/2,VH/2,e.w==='fog'?VW*.6:380),c=a=>'rgba('+(215*day|0)+','+(225*day|0)+','+(232*day+10|0)+','+a*p_+')';gr.addColorStop(0,c(near));gr.addColorStop(.45,c(mix(near,far,.45)));gr.addColorStop(1,c(far));Rplain(gr,0,0,VW,VH)}
  if(e.w==='fog')for(let i=0;i<7;i++){const w=VW*(.5+hash(i,8)*.5),h=w*.3,x=((hash(i,1)*3000+t*(7+hash(i,2)*9)-V.x*.8)%(VW+w)+VW+w)%(VW+w)-w/2,y=((hash(i,3)*2400-V.y*.8)%(VH+h)+VH+h)%(VH+h)-h/2,q=g.createRadialGradient(0,0,0,0,0,w/2),d=1-e.dark*.75;q.addColorStop(0,'rgba('+(226*d|0)+','+(233*d|0)+','+(240*d|0)+','+.34*p_+')');q.addColorStop(1,'rgba('+(226*d|0)+','+(233*d|0)+','+(240*d|0)+',0)');g.save();g.translate(x,y);g.scale(1,.34);Rplain(q,-w/2,-w/2,w,w);g.restore()}
  if(e.w==='snow'||e.w==='blizzard'){const hard=e.w==='blizzard',n=(hard?650:240)*p_|0;for(let i=0;i<n;i++){const v=(38+hash(i,2)*55)*(hard?3:1),dr=hard?520:14,y=((hash(i,3)*2000+t*v-V.y)%VH+VH)%VH,x=((hash(i,1)*3000+Math.sin(t*1.3+i)*18+t*dr-V.x)%VW+VW)%VW,d=hash(i,4)<.2?4:2;Rplain('rgba(248,252,255,.9)',x,y,hard?d*3:d,d)}}}

let note='',noteT=0;const tell=s=>{note=s;noteT=performance.now()/1000+3.5};
function setLook(i,quiet){look=(i+LOOKS.length)%LOOKS.length;yawTo=LOOKS[look].yaw*PI/180;pxSize=LOOKS[look].px;try{localStorage.setItem('ruin-runner-look',look)}catch(e){}if(!quiet)tell(()=>'Look '+LOOKS[look].name+'    '+hint())}
function stick_(show){glc.style.display=show?'block':'none'}
// the CRT's lines also run over the icons and words, which sit on a canvas of their own
const crtLines=document.createElement('div');crtLines.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;display:none;background:repeating-linear-gradient(rgba(0,0,0,.16) 0 1px,rgba(0,0,0,0) 1px 3px),radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(0,0,0,.55) 100%)';cv.after(crtLines);
const FILTERS=['None','Sunny shaders','Toy diorama','Storybook','Chunky blocks','Old CRT TV','NES','Fuzzy VHS tape','Game Boy'];let filt=0;
const power_=[1,1,1,1,1,1,.55,1,1];   // how strong each filter is, 0 to 1 (players change it in Settings)
try{JSON.parse(localStorage.getItem('ruin-runner-filter-power')).forEach((v,i)=>{if(i<power_.length&&v>=.1&&v<=1)power_[i]=v})}catch(e){}
function setFilter(n,quiet){filt=n;post.uniforms.filt.value=n;chunky=n===6?2:n===4||n===8?3:0;post.uniforms.amt.value=power_[n];crtLines.style.display=n===5?'block':'none';try{localStorage.setItem('ruin-runner-filter',n)}catch(e){}if(!quiet)tell(()=>'Filter: '+FILTERS[filt]+'    '+tag('filter')+' next filter')}
try{setFilter(clamp(+localStorage.getItem('ruin-runner-filter')||0,0,FILTERS.length-1)|0,true)}catch(e){}
const hint=()=>tag('look')+' next look    '+tag('turnL')+' '+tag('turnR')+' turn camera    '+tag('filter')+' filters';
let crash=[];
// while the title is up, build the town and run one picture of it, so that Play starts at once
function warmUp(){if(!menuOpen||mode!=='menu'||townW||net.on)return;const keep=[roster,lead,mode,seed,doorFade];try{party=null;floor=0;roster=defaultRoster();lead=0;build();for(const k in ROOMS){for(const q of decor)if(q.room===k&&q.type!=='tstage')Kit3.has(q.type+'~'+(q.k||0))&&Kit3.get(q.type+'~'+(q.k||0))}frame(performance.now()/1000);scene.visible=true}catch(e){console.warn('warm up',e)}finally{[roster,lead,mode,seed,doorFade]=keep;msgT=0;labels=[];stick_(false)}}
setTimeout(warmUp,700);
V3={warmUp,on:true,why:'',doll(h,c,a,t){try{doll3(h,c,a,t)}catch(e){if(!V3.dollBad){V3.dollBad=true;console.warn('doll',e)}}},face(h){try{return face3(h)}catch(e){if(!V3.faceBad){V3.faceBad=true;console.warn('portrait',e)}return null}},retry(){crash=[];built=null;V3.on=true},
  key(a){if(!bagBox.hidden)return;if(a==='look')setLook(look+1);else if(a==='filter')setFilter((filt+1)%FILTERS.length);else if(V3.on)yawTo+=a==='turnL'?-PI/4:PI/4},
  tris:()=>{let n=0,d=0;for(const b of props.values())if(b.mesh.count){n+=b.mesh.count*b.mesh.geometry.attributes.position.count/3;d++}return[Math.round(n),d]},fancy:v=>{fancy=v;fixed_=true},filter:n=>setFilter(n,true),FILTERS,get filt(){return filt},get strength(){return power_[filt]},set strength(v){power_[filt]=clamp(v,.1,1);setFilter(filt,true);try{localStorage.setItem('ruin-runner-filter-power',JSON.stringify(power_))}catch(e){}},LOOKS,setLook,toWorld,info:()=>renderer.info.render,
  turn:d=>{yawTo=yaw=d*PI/180},jump:()=>{yaw=yawTo;pitch=LOOKS[look].pitch*PI/180;zoom=LOOKS[look].zoom},
  // screen position (in game pixels) of a floor spot, and the floor spot under the mouse
  screen(x,y,z){const [vx,vy]=seenBy(x-anchor().x,y-anchor().y);return[VW/2+vx*zoom,VH/2+(vy*sp-(z-LIFT)*cp)*zoom]},
  ground(mx,my){const k=VW/innerWidth/zoom,[x,y]=toWorld((mx-innerWidth/2)*k,((my-innerHeight/2)*k-LIFT*cp)/sp);return{x:anchor().x+x,y:anchor().y+y}},
  aim(h){const k=VW/innerWidth/zoom,[vx,vy]=seenBy(h.x-anchor().x,h.y-anchor().y),z=h.up?H:0,sx=(mouse.x-innerWidth/2)*k-vx,sy=((mouse.y-innerHeight/2)*k+(z+14-LIFT)*cp)/sp-vy,[x,y]=toWorld(sx,sy),l=Math.hypot(x,y)||1;return[x/l,y/l]},
  frame(t){try{if(glc.style.display!=='block')stick_(true);frame(t)}catch(e){console.error(e);errorLog.push('3D: '+e.message);V3.why=e.message;   // build the world afresh and go on; only after three failures in a row of 20 seconds show the plain view
    crash=crash.filter(a=>performance.now()-a<20000);crash.push(performance.now());built=null;if(crash.length>2){V3.on=false;stick_(false);say('3D stopped. Settings has a button to start it again')}}}};
setLook(look,true);V3.jump();tell(hint);noteT+=20;
// the title screen is still the 2D painting
const drawWas=draw;draw=function(t){if(menuOpen&&glc.style.display==='block')stick_(false);drawWas(t)};
}
}
