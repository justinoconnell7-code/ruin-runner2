precision highp float;
uniform vec2 uR;uniform float uT,uSeed,uPix;
uniform vec3 uDeep,uMid,uLite,uWisp,uInk;      // the five tones everything is painted with
uniform vec4 uA;   // rings, ring width, twirl speed, raggedness
uniform vec4 uB;   // top flame, bottom tail, core kind, wisp kind
uniform vec4 uC;   // corona, sparkles, rainbow, glow
float h1(float p){return fract(sin(p*127.1+uSeed*3.7)*43758.5453);}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3)+uSeed*.017);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.07+3.1)*.28+n3(p*4.3+7.7)*.17;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}
vec3 tint(vec3 c,vec2 p,float k){if(uC.z<.5)return c;float l=dot(c,vec3(.3,.59,.11));vec3 r=hue(fract(atan(p.y,p.x)/6.2832+uT*.05+length(p)*.25));return mix(vec3(l),r*(.55+l*.75)+l*.25,k);}
// one ribbon: a tilted circle round the orb seen from the front. side +1 = the half in front of the orb, -1 = behind. Returns how deep inside the ribbon we are (<0 outside)
float ribbon(vec2 p,float i,float side,out float life,out float dep){dep=0.;float a=h1(i+1.),b=h1(i+11.),c=h1(i+23.),dirn=mod(i,2.)<.5?1.:-1.;
  float R=.43+.20*fract(a+i*.37)+.02*sin(uT*.9+i),tilt=mix(.20,.58,fract(b+i*.41))*(1.+.14*sin(uT*.37+i*2.)),roll=(fract(c+i*.29)-.5)*2.0+sin(uT*.23+i*1.7)*.28;dep=0.;
  vec2 q=rot(roll)*(p-vec2(0.,.02*sin(uT*.8+i)));vec2 e=q/vec2(R,R*tilt);float r=length(e),ph=atan(e.y,e.x);
  float head=uT*uA.z*(.75+.5*a)*dirn+i*2.399,along=mod((head-ph)*dirn,6.2832)/6.2832;   // 0 at the head, 1 at the end of the tail
  float len=mix(.50,.78,c);dep=smoothstep(.0,.55,abs(e.y));life=1.-along/len;if(life<=0.)return -1.;
  float g=length(e/vec2(R,R*tilt))/max(r,.001),d=(r-1.)/g;                               // real distance from the ribbon's middle line
  float tail=1.-life,sd=i*7.3;vec3 np=vec3(cos(ph)*1.6,sin(ph)*1.6,sd)+vec3(0,0,uT*.55);
  d+=(fb(np*1.3)-.5)*(.035+.13*tail)*uA.w;                                                // the tail flutters more than the head
  float w=uA.y*(.006+.030*pow(max(life,0.),.8))*smoothstep(-.005,.09,along)*smoothstep(0.,.16,life)*(1.+.45*sin(along*11.-uT*2.+i));
  if(uB.w>.5&&uB.w<1.5){float j=abs(fract(along*9.+h1(i+floor(uT*9.)*.01))-.5)*2.;d+=(j-.5)*.07;w*=.6;}             // lightning: a zigzag
  if(uB.w>1.5&&uB.w<2.5)w*=.45+1.15*pow(abs(sin(along*13.+i)),.7);                       // leaves: swells and pinches
  if(uB.w>2.5){float k=fract(along*6.5);w*=mix(.55,1.5,smoothstep(.0,.35,k)*(1.-smoothstep(.6,1.,k)));}                 // drops on a thread
  float torn=(fb(vec3(ph*2.6*dirn+uT*1.3*dirn,d*16.,sd+uT*.4))-.5)*.034*(.35+tail)*uA.w;       // ragged, wispy edge
  float front=e.y<0.?1.:-1.;float seam=smoothstep(.0,.05,abs(e.y));if(front*side<0.)return -1.;
  return min(w+torn,w*1.7)-abs(d)-step(w,.0035)*.02;}
// a flame that stands up (s=1) or hangs down (s=-1)
float flame(vec2 p,float s,float size,float i){float y=(p.y*s-.27)/max(size,.01);if(y<-.12||y>1.35||size<.01)return -1.;float x=p.x-(i-.5)*.17*(1.-y*.3);
  float sway=(fb(vec3(y*2.1-uT*1.15,i*5.,uT*.25))-.5)*.62*y+sin(y*5.-uT*2.1+i*2.)*.055*y;x+=sway*s;
  float w=.10*pow(max(1.-y,0.),1.15)*(1.+.5*sin(y*7.-uT*3.+i*3.)*y)+.01;w*=smoothstep(-.12,.12,y);
  float cut=(fb(vec3(x*9.,y*4.-uT*1.9,i*3.+uT*.3))-.46)*.17*y*uA.w;return y>1.02?-1.:w-abs(x)-max(cut,0.)*1.1;}
// paint a shape the way the reference does: dark ink edge, coloured body, white heart
vec4 cel(float d,float k,vec3 body,vec3 heart,vec3 ink){float aa=1.6/uR.y;float a=smoothstep(-aa,aa,d+.0085);if(a<=0.)return vec4(0);vec3 c=mix(ink,body,smoothstep(-aa,aa,d-.002));c=mix(c,heart,smoothstep(-aa,aa*2.,d-k));return vec4(c,a);}
void over(inout vec4 o,vec4 c){o.rgb=mix(o.rgb,c.rgb,c.a);o.a=o.a+c.a*(1.-o.a);}
void main(){vec2 f=gl_FragCoord.xy;if(uPix>0.)f=(floor(f/uPix)+.5)*uPix;vec2 p=(f-.5*uR)/uR.y*1.86;p.y+=.05;float bob=sin(uT*.9)*.018;p.y-=bob;float r=length(p),aa=1.6/uR.y;
  vec4 o=vec4(0);vec3 glow=vec3(0);vec3 mid=tint(uMid,p,1.),lite=tint(uLite,p,.85),deep=tint(uDeep,p,1.),wis=tint(uWisp,p,.35),ink=tint(uInk,p,.8);
  glow+=mid*(.30*exp(-r*r*4.2)+.16*exp(-r*2.6))*uC.w*(1.+.10*sin(uT*1.7));
  // corona: thin rays that breathe
  if(uC.x>0.){float a=atan(p.y,p.x),ray=pow(.5+.5*sin(a*18.+sin(uT*.5)*2.+fb(vec3(cos(a)*3.,sin(a)*3.,uT*.3))*6.),5.);glow+=lite*ray*uC.x*smoothstep(.95,.36,r)*smoothstep(.30,.38,r)*.55;}
  // behind the orb: flame, tail and the far half of every ribbon
  float back=-1.,hb=0.;for(float i=0.;i<3.;i++){back=max(back,flame(p,1.,uB.x*(1.-.24*abs(i-1.)),i));}for(float i=0.;i<2.;i++){back=max(back,flame(p,-1.,uB.y*(1.-.35*i),i+.3));}
  over(o,cel(back,.026,mix(mid,lite,.85),wis,ink));
  float life,lf=0.,bd=-1.,dp=0.,dd=0.;for(float i=0.;i<7.;i++){if(i>=uA.x)break;float d=ribbon(p,i,-1.,life,dp);if(d>bd){bd=d;lf=life;dd=dp;}}over(o,cel(bd,.011,mix(mix(mid,lite,.75),mid,dd),mix(wis,lite,dd*.7),ink)*vec4(1,1,1,mix(.95,.72,dd)));
  // the orb
  float R=.315*(1.+.012*sin(uT*1.9)),wob=(fb(vec3(p*3.,uT*.5))-.5)*.022,dr=R+wob-r;
  if(dr>-.02){vec2 s=p/R;float z=sqrt(max(0.,1.-dot(s,s)));vec3 N=vec3(s,z);float sp=uT*.34*sign(uA.z);vec3 Q=N;Q.xz=rot(sp)*Q.xz;Q.xy=rot(.35)*Q.xy;
    float c1=fb(Q*2.0+vec3(0.,uT*.16,0.)),c2=fb(Q*3.4+c1*2.2+vec3(uT*.12,0.,uT*.1)),v=c1*.5+c2*.5;vec3 c;
    float lit=smoothstep(.98,.1,length(s-vec2(.10,-.22)));                                        // the bright heart sits low, like in the picture
    if(uB.z<.5){c=mix(deep,mid,smoothstep(.28,.52,v+lit*.18));c=mix(c,lite,smoothstep(.47,.60,v+lit*.24));c=mix(c,vec3(1),smoothstep(.56,.74,v*.72+lit*.42));}
    else if(uB.z<1.5){float vein=abs(c2-.5)*2.;c=mix(deep,mid,smoothstep(.3,.7,c1+lit*.2));c=mix(c,lite,smoothstep(.16,.05,vein));c=mix(c,vec3(1),smoothstep(.07,.015,vein)*(.75+.25*sin(uT*9.+v*30.)));c=mix(c,vec3(1),smoothstep(.72,1.,lit)*.65);}
    else if(uB.z<2.5){float a=atan(s.y,s.x),l=length(s),sw=fb(vec3(cos(a+l*4.5-uT*.8)*l*2.2,sin(a+l*4.5-uT*.8)*l*2.2,uT*.1));c=mix(vec3(.015,.0,.03),deep,smoothstep(.42,.66,sw)*smoothstep(.1,.55,l));c=mix(c,mid,smoothstep(.55,.72,sw)*smoothstep(.35,.9,l));c=mix(c,lite,pow(smoothstep(.72,1.,l),2.5));c=mix(c,vec3(1),smoothstep(.10,.03,l)*.9);}
    else if(uB.z<3.5){vec3 g=Q*3.1;vec3 b=vec3(0);float m1=9.,m2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec3 k=floor(g)+vec3(x,y,w),q=k+vec3(h3(k),h3(k+5.1),h3(k+9.7))-g;float d=dot(q,q);if(d<m1){m2=m1;m1=d;b=k;}else if(d<m2)m2=d;}float id=h3(b+2.3);c=mix(deep,mid,smoothstep(.1,.6,id+lit*.25));c=mix(c,lite,smoothstep(.55,.95,id+lit*.35));c=mix(c,vec3(1),smoothstep(.16,.02,sqrt(m2)-sqrt(m1))*.85);c+=.25*smoothstep(.85,1.,sin(id*40.+uT*1.2));}
    else {c=mix(deep*.75,mid,smoothstep(.2,.9,length(s)));c=mix(c,lite,smoothstep(.45,.62,v)*.8);c=mix(c,vec3(1),pow(length(s),7.)*.75);}
    float rim=pow(1.-z,2.6);c=mix(c,lite,rim*.55);c+=mid*rim*.3;
    vec2 hl=s-vec2(-.36,.44);if(uB.z<1.9||uB.z>2.9)c=mix(c,vec3(1),smoothstep(.15,.09,length(hl*vec2(1.,1.5)*rot(.6)))*.85);   // one clean highlight
    float al=uB.z>3.9?mix(.35,1.,pow(length(s),2.5))+smoothstep(.45,.6,v)*.3:1.;
    vec3 e=mix(ink,c,smoothstep(.0,.012+aa,dr));over(o,vec4(e,smoothstep(-aa,aa,dr+.004)*clamp(al,0.,1.)));}
  // in front of the orb: the near half of every ribbon
  bd=-1.;dd=0.;for(float i=0.;i<7.;i++){if(i>=uA.x)break;float d=ribbon(p,i,1.,life,dp);if(d>bd){bd=d;lf=life;dd=dp;}}
  over(o,cel(bd,.0085,mix(mix(mid,lite,.75),mix(lite,wis,.35),dd),mix(wis,vec3(1),.6),ink)*vec4(1,1,1,.96));
  // loose wisps torn off the flames, and four-pointed stars
  for(float i=0.;i<10.;i++){float k=fract(uT*(.10+.05*h1(i+40.))+h1(i+50.)),a=h1(i+60.)*6.283+k*1.6,d=.30+k*.44;vec2 c=vec2(cos(a)*d,sin(a)*d*.75+k*.20);float s=.014*sin(k*3.1416)*(1.-.4*h1(i+70.));vec2 q=(p-c);q.y*=.62;float m=s-length(q+vec2(sin(p.y*40.+uT*3.+i)*.006,0.));if(s>.003){float q2=smoothstep(-aa,aa,m);over(o,vec4(mix(lite,wis,.6),q2*.9));}}
  for(float i=0.;i<9.;i++){float k=fract(uT*(.16+.1*h1(i+80.))+h1(i+90.)),a=h1(i+100.+floor(uT*(.16+.1*h1(i+80.))+h1(i+90.)))*6.283,d=.40+.38*h1(i+110.);vec2 q=p-vec2(cos(a),sin(a))*d;float s=sin(k*3.1416)*uC.y;q=abs(q);float st=s*.0016/(q.x*q.y*38.+.0016*.4+dot(q,q)*1.3);glow+=mix(lite,vec3(1),.6)*clamp(st,0.,1.)*smoothstep(.11,.0,length(q));}
  vec3 col=o.rgb*o.a+glow*(1.-o.a*.72);float al=clamp(o.a+max(glow.r,max(glow.g,glow.b)),0.,1.);gl_FragColor=vec4(col,al);}
