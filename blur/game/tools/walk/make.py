# ============================================================
# MAKES THE 3D WALKING FIGURES.
#   python3 tools/walk/make.py kichu zip         make these two again
#   python3 tools/walk/make.py                   make everybody again
#   python3 tools/walk/make.py --look kichu      only take a picture: look.png
# Needs:  pip install numpy scipy opencv-python-headless pillow     and gcc
#
# Every figure gets one picture with all its steps in it: 5 directions
# (the game mirrors them for the other side), 1 standing, 8 walking, 8 running.
# It goes to assets/walk, and js/walkdata.js remembers where each step is.
#
# A new drawing? Add a function for it in figures.py: where are its head,
# arms and legs, and where do they bend? Cube critters live in vox.py.
# ============================================================
import sys, os, json, math, shutil, numpy as np, figures
from PIL import Image
N=8; OUT=figures.HERE+'/out'; GAME=figures.HERE+'/../..'; os.makedirs(OUT,exist_ok=True)
BEAT=dict(glider=1.7,batling=3.2,buzzlet=6.5,flarewing=2.3,gloomling=0.9)      # wing beats in one second
def trim(f):
    a=f[...,3]>8; ys=np.nonzero(a.any(1))[0]; xs=np.nonzero(a.any(0))[0]; return xs[0],ys[0],xs[-1]+1,ys[-1]+1
def pack(rects,W):
    order=sorted(range(len(rects)),key=lambda i:-rects[i][1]); x=y=row=0; pos=[None]*len(rects)
    for i in order:
        w,h=rects[i]
        if x+w+2>W: x=0; y+=row+2; row=0
        pos[i]=(x,y); x+=w+2; row=max(row,h)
    return pos,y+row
def sheet(i,dots=2.5):
    f=figures.make(i); h=f.showh*dots/2.54; sc=h/f.tall; size=(int(h*2.3),int(h*1.75)); an=(size[0]//2,int(h*1.4)); fr=[]; ks=[('stand',1),('walk',N),('run',N)]
    for kind,n in ks:
        for d in range(5):
            for t in range(n): p=f.frame(kind,t/n,d,sc,size,an); b=trim(p); fr.append((p[b[1]:b[3],b[0]:b[2]],an[0]-b[0],an[1]-b[1]))
    best=None
    for W in(768,1024,1280,1536,2048):
        pos,H=pack([(q[0].shape[1],q[0].shape[0]) for q in fr],W)
        if H<=2048 and(best is None or W*H<best[0]): best=(W*H,W,pos,H)
    _,W,pos,H=best; o=np.zeros((H,W,4),np.uint8); L=[]
    for (p,ax,ay),(x,y) in zip(fr,pos): o[y:y+p.shape[0],x:x+p.shape[1]]=p; L+= [int(x),int(y),int(p.shape[1]),int(p.shape[0]),int(ax),int(ay)]
    # how tall the figure really stands, and how long one step is
    s0=fr[0]; tall=s0[2]; J=f.J; leg=0
    if 'hipL' in J: leg=float(J['hipL'][1])*sc
    Image.fromarray(o).save(OUT+'/'+i+'.webp',quality=82,method=6,alpha_quality=90); fp=os.path.getsize(OUT+'/'+i+'.webp')
    json.dump(dict(id=i,hi=1,tall=int(tall),leg=round(leg/tall,3),A=f.gait['walk']['A'],hop=1 if f.opt.get('hop') else 0,fly=1 if f.opt.get('fly') else 0,n=N,f=L),open(OUT+'/'+i+'.json','w'),separators=(',',':')); print(i,'%dx%d'%(W,H),fp//1024,'KB tall',tall,'leg',round(leg/tall,3),flush=True)
CUBE=2.8            # how many world steps one little cube is
def sticker(img,edge):
    import cv2
    a=img[...,3]; p=int(edge+3); im=np.pad(img,((p,p),(p,p),(0,0))); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(edge)+1,)*2); big=cv2.GaussianBlur(cv2.dilate(im[...,3],k).astype(np.float32),(0,0),0.7)/255
    a=im[...,3:].astype(np.float32)/255; rgb=im[...,:3]*a+np.array((255,253,246),np.float32)*(1-a); A=np.maximum(big,a[...,0]); o=np.dstack([rgb,A*255]).clip(0,255).astype(np.uint8); x0,y0,x1,y1=trim(o); return o[y0:y1,x0:x1]
def cubes(i):
    f=figures.make(i); n=f.tall/f.K; npc=i.startswith('npc-'); cube=3.5 if npc else CUBE; dots=cube*2.5; sc=dots/f.K; h=int(n*dots); size=(int(h*3.2),int(h*2.0)); an=(size[0]//2,int(h*1.5)); fr=[]
    for kind,m in ([('stand',1)] if npc else [('stand',1),('walk',N),('run',N)]):
        for d in range(5):
            for t in range(m): p=f.frame(kind,t/m,d,sc,size,an); b=trim(p); fr.append((p[b[1]:b[3],b[0]:b[2]],an[0]-b[0],an[1]-b[1]))
    best=None
    for W in(256,384,512,640,768,1024,1280,1536,2048):
        pos,H=pack([(q[0].shape[1],q[0].shape[0]) for q in fr],W)
        if H<=2048 and(best is None or W*H<best[0]): best=(W*H,W,pos,H)
    _,W,pos,H=best; o=np.zeros((H,W,4),np.uint8); L=[]
    for (p,ax,ay),(x,y) in zip(fr,pos): o[y:y+p.shape[0],x:x+p.shape[1]]=p; L+= [int(x),int(y),int(p.shape[1]),int(p.shape[0]),int(ax),int(ay)]
    Image.fromarray(o).save(OUT+'/'+i+'.webp',quality=66,method=6,alpha_quality=80)
    json.dump(dict(id=i,hi=round(fr[0][2]/(n*dots),3),tall=int(round(n*dots)),world=round(n*cube),leg=0.1,A=50,hop=0,fly=1 if f.opt.get('fly') else 0,n=N,f=L),open(OUT+'/'+i+'.json','w'),separators=(',',':'))
    # the big picture for battles and the small one for the menus
    os.makedirs(OUT+'/cut',exist_ok=True); H2=430; sc=H2/f.tall; size=(int(H2*3.2),int(H2*2)); fl=f.opt.get('fly'); p=f.frame('walk' if fl else 'stand',0.06 if fl else 0,1 if not npc else 0,sc,size,(size[0]//2,int(H2*1.5)),ss=2)
    x0,y0,x1,y1=trim(p); q=Image.fromarray(p[y0:y1,x0:x1]); k=min(1.0,470/q.height); q=q.resize((round(q.width*k),round(q.height*k)),Image.LANCZOS); st=sticker(np.array(q),13); im=Image.fromarray(st)
    if not npc: im.save(OUT+'/cut/'+i+'.webp',quality=86,method=6)
    im.resize((round(im.width*144/im.height),144),Image.LANCZOS).save(OUT+'/cut/'+i+'-s.webp',quality=88,method=6); print(i,'%dx%d'%(W,H),os.path.getsize(OUT+'/'+i+'.webp')//1024,'KB world',round(n*cube),im.size,flush=True)
def look(ids):         # rows = characters, columns = standing, walking and running from different sides
    pose=[('stand',0,0),('stand',0,1),('walk',0,1),('walk',0.25,2),('walk',0.5,2),('run',0.25,2),('walk',0,3),('walk',0,4)]; h=150; w=230; o=Image.new('RGB',(w*len(pose),w*len(ids)),(120,160,120))
    for y,i in enumerate(ids):
        f=figures.make(i)
        for x,(k,t,d) in enumerate(pose): p=Image.fromarray(f.frame(k,t,d,h/f.tall,(w,w),(w//2,int(w*0.86)))); o.paste(p,(x*w,y*w),p)
    o.save(figures.HERE+'/look.png'); print('look at',os.path.normpath(figures.HERE+'/look.png'))
def tell(ids):         # put the new figures in the game. Everybody else stays as they are
    js=GAME+'/js/walkdata.js'; was=open(js).read(); top=was[:was.index('const WALKS = {')]; L={}
    for l in was.split('const WALKS = {')[1].split('\n'):
        if l.startswith('  "'): i,d=l.strip().rstrip(',').split(': ',1); L[json.loads(i)]=d
    for i in ids:
        d=json.load(open(f'{OUT}/{i}.json')); shutil.copy(f'{OUT}/{i}.webp',f'{GAME}/assets/walk/{i}.webp')
        for c in(i+'.webp',i+'-s.webp'): os.path.exists(f'{OUT}/cut/{c}') and shutil.copy(f'{OUT}/cut/{c}',f'{GAME}/assets/cut/{c}')
        k=dict(tall=d['tall'],hi=d['hi'],leg=d['leg'],A=d['A'])
        if d.get('world'): k['world']=d['world']
        if d['hop']: k['hop']=1
        if d['fly']: k['fly']=BEAT[i]
        k['f']=d['f']; L[i]=json.dumps(k,separators=(',',':'))
    open(js,'w').write(top+'const WALKS = {\n'+'\n'.join(f'  {json.dumps(i)}: {L[i]},' for i in sorted(L))+'\n};\n'); print(len(ids),'new,',len(L),'walkers in the game')
if __name__=='__main__':
    ids=[a for a in sys.argv[1:] if a[0]!='-'] or [*figures.MAKE,*figures.vox.PAL,*('npc-'+r for r in figures.vox.ROBE)]
    if '--look' in sys.argv: look(ids)
    else:
        for i in ids: (sheet if i in figures.MAKE else cubes)(i)
        tell(ids)
