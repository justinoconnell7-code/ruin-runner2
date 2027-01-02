import struct,sys,glob
def load(p):
    d=open(p,'rb').read();assert d[:4]==b'VOX ';o=[];pos=8
    sizes=[];mods=[];pal=None;nodes={};
    def rd(f,c,a):
        v=struct.unpack_from('<'+f,c,a);return v
    def s_(c,a):
        n,=rd('i',c,a);return c[a+4:a+4+n].decode('latin1'),a+4+n
    def dict_(c,a):
        n,=rd('i',c,a);a+=4;r={}
        for _ in range(n):
            k,a=s_(c,a);v,a=s_(c,a);r[k]=v
        return r,a
    n,m=struct.unpack_from('<ii',d,pos+4);pos+=12+n;end=pos+m
    while pos<end:
        k=d[pos:pos+4];n,m=struct.unpack_from('<ii',d,pos+4);c=d[pos+12:pos+12+n];pos+=12+n
        if k==b'SIZE':sizes.append(struct.unpack('<iii',c[:12]))
        elif k==b'XYZI':
            q,=struct.unpack_from('<i',c);mods.append([tuple(c[4+i*4:8+i*4]) for i in range(q)])
        elif k==b'RGBA':pal=[tuple(c[i*4:i*4+4]) for i in range(256)]
        elif k==b'nTRN':
            i,=rd('i',c,0);at,a=dict_(c,4);ch,_,ly,nf=rd('iiii',c,a);a+=16;fr,a=dict_(c,a);nodes[i]=('T',ch,at,fr)
        elif k==b'nGRP':
            i,=rd('i',c,0);at,a=dict_(c,4);q,=rd('i',c,a);nodes[i]=('G',rd('%di'%q,c,a+4))
        elif k==b'nSHP':
            i,=rd('i',c,0);at,a=dict_(c,4);nodes[i]=('S',rd('i',c,a+4)[0])
    return sizes,mods,pal,nodes
def world(p):
    sizes,mods,pal,nodes=load(p);V={};parts=[]
    def walk(i,t,nm):
        n=nodes[i]
        if n[0]=='T':
            tr=[int(v) for v in n[3].get('_t','0 0 0').split()];r=int(n[3].get('_r','4'))
            if r!=4:print('ROT',r)
            walk(n[1],[t[j]+tr[j] for j in range(3)],n[2].get('_name',nm))
        elif n[0]=='G':
            for c in n[1]:walk(c,t,nm)
        else:
            s=sizes[n[1]];o=[t[j]-s[j]//2 for j in range(3)];parts.append((nm,s,o,len(mods[n[1]])))
            for x,y,z,c in mods[n[1]]:V[(x+o[0],y+o[1],z+o[2])]=pal[c-1][:3]
    if nodes:walk(0,[0,0,0],'')
    else:
        for s,m in zip(sizes,mods):
            parts.append(('',s,[0,0,0],len(m)))
            for x,y,z,c in m:V[(x,y,z)]=pal[c-1][:3]
    mn=[min(k[j] for k in V) for j in range(3)]
    return {(k[0]-mn[0],k[1]-mn[1],k[2]-mn[2]):c for k,c in V.items()},parts
if __name__=='__main__':
    for f in sorted(glob.glob('/home/claude/packs/*/Package/*.vox')):
        V,p=world(f);print(f[21:],len(V),[max(k[j] for k in V)+1 for j in range(3)]);print(p)
