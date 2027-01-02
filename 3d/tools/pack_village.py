# turns the chosen .obj pieces into small quantised data
import glob,os,base64,struct,json,sys
D='/home/claude/packs/village/Modular Village/'
mats={};cur=None
for l in open(D+'Materials_Modular_Village.mtl'):
    if l.startswith('newmtl'):cur=l.split()[1]
    if l.startswith('Kd'):mats[cur]=[float(x) for x in l.split()[1:4]]
names=list(mats)
def load(n):
    V=[];F=[];m=0
    for l in open(D+n+'.obj',errors='ignore'):
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(x) for x in p[1:4]])
        elif p[0]=='usemtl':m=names.index(p[1])
        elif p[0]=='f':
            i=[int(x.split('/')[0]) for x in p[1:]];i=[x-1 if x>0 else len(V)+x for x in i]
            for k in range(1,len(i)-1):F.append((m,i[0],i[k],i[k+1]))
    return V,F
def enc(n):
    V,F=load(n);q=[tuple(round(c*200) for c in v) for v in V];u={};ix=[]
    out=b''
    def id(v):
        if v not in u:u[v]=len(u)
        return u[v]
    T=[]
    for m,a,b,c in F:
        a,b,c=q[a],q[b],q[c]
        if a==b or b==c or a==c:continue
        T.append((m,id(a),id(b),id(c)))
    vs=b''.join(struct.pack('<hhh',*v) for v in u);ts=b''.join(struct.pack('<BHHH',*t) for t in T)
    return [len(u),len(T),base64.b64encode(vs+ts).decode()]
if __name__=='__main__':
    want=sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(D+'*.obj'))
    o={'mats':{k:'#%02x%02x%02x'%tuple(round(c*255) for c in v) for k,v in mats.items()},'p':{n:enc(n) for n in want}}
    json.dump(o,open('/home/claude/vil/pieces.json','w'),separators=(',',':'));print(o['mats'],{k:len(v[2]) for k,v in o['p'].items()} if len(want)<90 else '',sum(len(v[2]) for v in o['p'].values()))
