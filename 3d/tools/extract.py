# Lifts the single objects out of the four voxel rooms and writes them as short strings for the game
import sys,json;sys.path.insert(0,'/home/claude')
from vox import world
import glob
R={k:world(glob.glob(f'/home/claude/packs/*{n}/Package/*.vox')[0])[0] for k,n in dict(p='Princess_Chamber',c='Thirsty_Corridor',s='914803d6-Stairs',k='King_Throne',g='Garden').items()}
def box(r,x,y,z,keep=lambda p,c:True):return {p:c for p,c in R[r].items() if x[0]<=p[0]<=x[1] and y[0]<=p[1]<=y[1] and z[0]<=p[2]<=z[1] and keep(p,c)}
red=lambda p,c:c[0]>c[2]+40 and c[1]<c[0]*.62 or (c[0]>190 and c[2]<20)
turn=lambda V:{(y,49-x,z):c for (x,y,z),c in V.items()}   # a piece from the right-hand wall, turned to face front
def stretch(V,ax,at,n):return {**{tuple(v+(n if i==ax and p[ax]>=at else 0) for i,v in enumerate(p)):c for p,c in V.items()},**{tuple(at+j if i==ax else v for i,v in enumerate(p)):c for p,c in V.items() if p[ax]==at for j in range(n)}}
M={}
M['throne']=box('k',(10,39),(22,46),(10,46))
M['rugK']=box('k',(18,31),(2,31),(9,10),red)
M['candle']=turn(box('k',(40,47),(33,46),(10,32),lambda p,c:c[2]>c[0] or c[0]>200 and c[1]<110))
M['mirror']=box('p',(19,30),(39,47),(10,42))
M['seat']=box('p',(20,29),(26,37),(10,28))
M['planter']=box('p',(0,11),(0,10),(10,21))
M['rugP']=box('p',(17,32),(15,47),(9,10),red)
M['window']=turn(box('p',(43,47),(14,34),(12,45),lambda p,c:c[1]>c[0]-5 or p[2]<24))
M['niche']=box('c',(4,16),(41,48),(10,31))
arch=box('c',(14,35),(46,49),(10,40));arch={p:c for p,c in arch.items()}
M['arch']=arch
M['stairs']=box('s',(0,49),(0,49),(10,49))
if __name__=='__main__':
    for k,V in M.items():print(k,len(V),[(min(p[j] for p in V),max(p[j] for p in V)) for j in range(3)])
    import numpy as np
    from PIL import Image
    o=Image.new('RGB',(6*300,2*300+1),'#456')
    for i,(k,V) in enumerate(M.items()):
        im=np.zeros((50,50,3),np.uint8)+70;d={}
        for (x,y,z),c in V.items():
            f=(y if 'rug' not in k else -z);u,v=(x,49-z) if 'rug' not in k else (x,49-y)
            if (u,v) not in d or f<d[u,v]:d[u,v]=f;im[v,u]=c
        o.paste(Image.fromarray(im).resize((300,300),0),((i%6)*300,(i//6)*300))
    o.save('/tmp/parts.png')
    # wall faces, front layers only
    o=Image.new('RGB',(4*330,2*330),'#456')
    for i,(r,ax) in enumerate((('p',1),('c',1),('k',1),('s',0),('p',0),('c',0),('k',0),('s',1))):
        im=np.zeros((50,50,3),np.uint8);d={}
        for p,c in R[r].items():
            if p[ax]<47:continue
            u=p[0] if ax==1 else 49-p[1];v=49-p[2]
            if (u,v) not in d or p[ax]<d[u,v]:d[u,v]=p[ax];im[v,u]=c
        o.paste(Image.fromarray(im).resize((300,300),0),((i%4)*330,(i//4)*330))
    o.save('/tmp/walls.png')
    # ---- write the game data ----
    G=lambda c:c[1]>c[0] and c[1]>c[2]
    M['mirror']={p:c for p,c in M['mirror'].items() if p[0]>=20 and not G(c)}
    C={}
    for p,c in box('k',(41,47),(37,43),(9,27),lambda p,c:c[2]>c[0]+20 or c[0]>200 and c[1]<110).items():
        for q in ((p[0],p[1]),(88-p[0],p[1])):C[(q[0],q[1],max(p[2],10))]=c
    for x in (43,45):
        for y in (38,41):C[(x,y,26)]=C[(x,y,25)]=(236,226,196)
    for p in [p for p,c in C.items() if c[0]>200 and c[1]<110]:del C[p]
    for dx in range(-2,3):
        for dy in range(-2,3):
            if abs(dx)+abs(dy)<4:C[(44+dx,39+dy,10)]=(33,67,94)
    M['candle']=C
    W=turn(box('p',(46,48),(15,33),(12,43),lambda p,c:c!=(193,161,76) or p[2]<20));y1=max(p[1] for p in W)
    for x in range(20,32):
        for z in range(14,42):W.setdefault((x-2+0,y1+1,z),(24,30,58))
    M['window']=W
    def door(w):   # the corridor's archway, widened and heightened for the game, as thick as a wall
        V={}
        for (x,y,z),c in box('c',(14,35),(47,49),(10,35)).items():
            if (x,z) not in V or y<V[x,z][0]:V[x,z]=(y,c)
        V={k:c for k,(y,c) in V.items() if not G(c)};O={}
        n=w*16-10
        for (x,z),c in V.items():
            X=x if x<25 else x+n;
            for xx in ([X] if x!=24 else range(24,25+n)):
                cc=c if x!=24 else V.get((20+(xx*7)%10 if z>=32 else 24,z),c)
                for zz in ([z] if z<20 else [z+12] if z>20 else range(20,33)):O[xx,zz]=cc if z!=20 else V.get((x,11+(zz%9)),c)
        return {(x,y,z):(c if y in(0,17) else (226,192,99) if z==max(b for a,b in O) and y in(1,16) else (193,161,76) if z==max(b for a,b in O) and (x*5+y*3)%11 else (150,123,70)) for (x,z),c in O.items() for y in range(18)}
    M['cage']=box('g',(13,36),(13,36),(13,49),lambda p,c:not G(c) and (p[2]>15 or (c[0]>120)))
    M['arch2']=door(2);M['arch4']=door(4);del M['arch']
    def pack(get,X,Y,Z,pal):
        s='';last=None;n=0
        for y in range(Y):
            for z in range(Z):
                for x in range(X):
                    c=get(x,y,z);k='.' if c is None else 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'[pal.setdefault(c,len(pal))]
                    if k==last:n+=1
                    else:
                        if last:s+=last+(str(n) if n>1 else '')
                        last,n=k,1
        return s+last+(str(n) if n>1 else '')
    hx=lambda pal:' '.join('%02x%02x%02x'%c for c in pal)
    out={}
    for k,V in M.items():
        mn=[min(p[j] for p in V) for j in range(3)];d=[max(p[j] for p in V)+1-mn[j] for j in range(3)];pal={}
        if k=='stairs':   # only what shows
            V={p:c for p,c in V.items()}
        s=pack(lambda x,y,z:V.get((x+mn[0],y+mn[1],z+mn[2])),*d,pal);out[k]=[*d,hx(pal),s]
    def face(r,ax,z0,us=(1,49),h=27):
        F={}
        for p,c in R[r].items():
            if p[ax]<47:continue
            u=p[0] if ax==1 else 49-p[1]
            if (u,p[2]) not in F or p[ax]<F[u,p[2]][0]:F[u,p[2]]=(p[ax],c)
        pal={};return [us[1]-us[0],1,h,None,pack(lambda x,y,z:F.get((x+us[0],z+z0),(0,(68,69,49)))[1],us[1]-us[0],1,h,pal)],pal
    for k,a in dict(wallA=('p',1,22),wallB=('s',0,11),wallC=('s',1,22),wallK=('k',1,10)).items():
        f,pal=face(*a);f[3]=hx(pal);out[k]=f
    F={}
    for p,c in R['g'].items():
        if p[1]>=40 and (((p[0],p[2]) not in F) or p[1]<F[p[0],p[2]][0]):F[p[0],p[2]]=(p[1],c)
    pal={};out['wallG']=[48,1,27,None,pack(lambda x,y,z:F.get((x+1,z+18),(0,(68,69,49)))[1],48,1,27,pal)];out['wallG'][3]=hx(pal)
    F={}
    for p,c in R['g'].items():
        if p[0]<17 and p[1]<17 and (((p[0],p[1]) not in F) or p[2]>F[p[0],p[1]][0]):F[p[0],p[1]]=(p[2],c)
    pal={};out['grass']=[16,16,1,None,pack(lambda x,y,z:F[x+1,y+1][1],16,16,1,pal)];out['grass'][3]=hx(pal)
    pal={};T={p:c for p,c in R['c'].items() if p[2]==9}
    D=(193,161,76);out['floor']=[48,48,1,None,pack(lambda x,y,z:T.get((x,y,9),D),48,48,1,pal)];out['floor'][3]=hx(pal)
    for k in out:print(k,out[k][:3],len(out[k][4]))
    open('/home/claude/castle_data.json','w').write(json.dumps(out,separators=(',',':')));print(sum(len(v[4]) for v in out.values()))
