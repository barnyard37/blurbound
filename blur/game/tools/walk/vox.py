# the little critters, built out of cubes to match their names. x: left/right (0 is the middle), y: up from the ground, z: to the front
import numpy as np, math
from maker import *
from rig import *
hx=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5)); W_=(252,252,248); K_=(26,24,34)
mixc=lambda a,b,t:tuple(a[i]*(1-t)+b[i]*t for i in range(3))
def ell(v,c,x0,y0,z0,rx,ry,rz):
    for x in range(int(x0-rx)-1,int(x0+rx)+2):
        for y in range(int(y0-ry)-1,int(y0+ry)+2):
            for z in range(int(z0-rz)-1,int(z0+rz)+2):
                if ((x+.5-x0)/rx)**2+((y+.5-y0)/ry)**2+((z+.5-z0)/rz)**2<=1.0 and y>=0:
                    q=c(x,y,z) if callable(c) else c
                    if q is not None: v[(x,y,z)]=q
def box(v,c,x0,x1,y0,y1,z0,z1):
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            for z in range(z0,z1+1): v[(x,y,z)]=c(x,y,z) if callable(c) else c
def both(v): v.update({(-1-x,y,z):c for (x,y,z),c in list(v.items())}); return v
def flipx(v): return {(-1-x,y,z):c for (x,y,z),c in v.items()}
def front(v,x,y): zs=[z for (a,b,z) in v if a==x and b==y]; return max(zs) if zs else None
def eyes(v,ex,ey,w=2,h=2,c=K_,shine=W_,pop=0,flat=True):
    cs=[(x,y) for x in range(ex,ex+w) for y in range(ey,ey+h)]; z0=z=max(front(v,x,y) or 0 for x,y in cs)+pop
    for s in(1,-1):
        for x,y in cs:
            q=x if s>0 else -1-x
            if not flat: z=max(front(v,a,y) or 0 for a in range(ex,ex+w))
            v[(q,y,z)]=c
            for k in range(1,3):
                if (q,y,z-k) not in v: v[(q,y,z-k)]=c
        if shine: v[((ex if s>0 else -1-(ex+w-1)),ey+h-1,z)]=shine
def paint(v,c,test):          # colour only what you can see from the front
    for (x,y) in {(a,b) for (a,b,_) in v}:
        if test(x,y): z=front(v,x,y); v[(x,y,z)]=c
def two(c0,c1,c2,cut,seed=1,p=0.05):
    rs=np.random.RandomState(seed); return lambda x,y,z:(c2 if rs.rand()<p else (c0 if y>=cut else c1))
class Critter(Figure):
    pass
class Vox(Part):
    def __init__(s,name,v,wf,K=24,jit=0.05,glow=()):
        s.name=name; s.line=True; V=[];T=[];C=[];X=[];Y=[];Z=[]; rs=np.random.RandomState(2)
        side=[((1,0,0),[(1,0,1),(1,0,0),(1,1,0),(1,1,1)]),((-1,0,0),[(0,0,0),(0,0,1),(0,1,1),(0,1,0)]),((0,1,0),[(0,1,1),(1,1,1),(1,1,0),(0,1,0)]),((0,-1,0),[(0,0,0),(1,0,0),(1,0,1),(0,0,1)]),((0,0,1),[(0,0,1),(1,0,1),(1,1,1),(0,1,1)]),((0,0,-1),[(1,0,0),(0,0,0),(0,1,0),(1,1,0)])]
        for (x,y,z),c in v.items():
            q=1+jit*(rs.rand()-0.5)*2
            for (dx,dy,dz),cs in side:
                if (x+dx,y+dy,z+dz) in v: continue
                n=len(V)
                for (a,b,e) in cs: V.append(((x+a)*K,(y+b)*K,(z+e)*K)); C.append(np.clip(np.array(c,float)*q/255,0,1)); X.append(x+.5); Y.append(y+.5); Z.append(z+.5)
                T+=[(n,n+1,n+2),(n,n+2,n+3)]
        s.V=np.array(V,float); s.C=np.array(C,np.float32); s.T=np.ascontiguousarray(np.array(T,np.int32)); s.w=wf(np.array(X),np.array(Y),np.array(Z))
def build(i,pal):
    c0,c1,c2=[hx(p) for p in pal]; K=24; B={}; L={}; o=dict(foot=0.5,pelvis=1.2,headback=0.9,flap=10,sweep=(0,6,14,6,0)); fly=0; legs=(2,1.35,None); neck=None; ears=None; tail=None; wing=None; top=None; dk=mixc(c1,(10,10,20),0.45)
    b=B
    if i=='pip':            # a sour little lime with a sprout
        ell(b,two(c0,c1,(214,244,90),5),0,7,0,6.2,5.8,5.4); eyes(b,1,7,2,3); paint(b,dk,lambda x,y:y==5 and -2<=x<=1 or y==4 and x in(-3,2)); top={}; box(top,(92,140,40),-1,0,13,14,-1,0); ell(top,c2,3,15.6,0,2.8,1.3,1.8); ell(top,mixc(c2,(0,0,0),0.12),-3,15.6,0,2.8,1.3,1.8)
    elif i=='leaflet':
        ell(b,two(c0,c1,c2,4),0,6.5,0,5.6,5.4,5.0); paint(b,c2,lambda x,y:(x+.5)**2/9+(y-3.4)**2/7<1); eyes(b,1,7); top={}; box(top,(96,72,48),-1,0,12,12,-1,0); ell(top,lambda x,y,z:(60,130,58) if x in(-1,0) else (118,186,84),0,16.6,-0.4,3.6,4.4,1.1); ears=(both((lambda v:(ell(v,(104,172,78),6.6,8.6,-0.5,3.0,1.6,1.8),v)[1])({})),(4.6,8.4,0))
    elif i=='pebblit':
        rk=lambda s:two(c0,c1,c2,3,s,0.10); ell(b,rk(3),0,4.6,0,6.6,4.4,5.4); ell(b,rk(4),0.6,9.0,-0.2,5.0,3.6,4.4); ell(b,rk(5),4.6,4.6,1.5,3.0,2.8,3.0); ell(b,rk(6),-5.0,3.8,-1,2.8,2.6,3.0); eyes(b,1,8); paint(b,dk,lambda x,y:(x,y) in((-1,5),(0,5),(-4,11),(-3,10),(-3,9),(4,3),(4,4))); top={}; ell(top,rk(7),-0.6,13.6,0,2.4,1.8,2.2)
    elif i=='dewdrop':
        rad=[4.4,5.5,6.1,6.3,6.2,5.8,5.1,4.3,3.5,2.7,2.0,1.4,0.9]
        for y,r in enumerate(rad): ell(b,(lambda x,yy,z,y=y:c0 if y>3 else c1),0.4*max(0,y-9),y+1.5,0,r,0.6,r*0.92)
        paint(b,(236,248,255),lambda x,y:(x,y) in((-4,9),(-4,8),(-5,7),(-3,10))); eyes(b,1,4,2,3,flat=False); paint(b,dk,lambda x,y:y==2 and x in(-1,0)); legs=(2,1.2,mixc(c1,(20,40,120),0.3))
    elif i=='buzzlet':
        ell(b,lambda x,y,z:(60,44,30) if (z in(-3,-2,-6,-7)) else (c0 if y>3 else c1),0,6,-1,5.0,4.8,6.2); eyes(b,1,6); paint(b,(60,44,30),lambda x,y:y==4 and x in(-1,0)); top={}; box(top,(60,44,30),2,2,10,12,3,3); box(top,(255,240,140),2,3,13,14,3,4); both(top); box(b,(40,30,26),-1,0,5,6,-9,-8); w={}; ell(w,(236,244,255),7.0,11,-2,4.6,2.6,1.0); wing=(w,(3.2,9.6,-2),(7,11,-2)); fly=1; o.update(flap=42)
    elif i=='mossling':
        ell(b,two(c0,c1,c2,5,2,0.07),0,6,0,6.2,5.6,5.6); ell(b,lambda x,y,z:(44,92,54) if (x*7+z*5+y*3)%5 else (90,160,90),0,9.4,-0.8,6.6,4.0,6.0); 
        for x in range(-5,5): box(b,(44,92,54),x,x,8+(x*5%2),10,5,5)
        eyes(b,1,5,2,3,pop=0)
        top={}; box(top,(236,228,206),1,2,13,14,-1,0); ell(top,lambda x,y,z:W_ if (x+z)%4==0 and y>15 else (52,110,196),2,16,-0.0,3.2,1.9,3.2)
    elif i=='boneling':
        ell(b,c0,0,9.6,0,5.6,5.0,5.2); box(b,c0,-3,2,3,5,-2,3); box(b,(70,64,74),-2,1,3,3,2,3); box(b,c0,-3,2,1,2,-1,1); 
        for y in(1,): paint(b,(84,78,88),lambda x,yy:yy==y)
        paint(b,(84,78,88),lambda x,y:y==4 and -3<=x<=2 and x%2==0); eyes(b,1,8,3,3,(34,28,44),None); 
        for s in(2,-3): z=front(b,s,9); b[(s,9,z)]=(120,220,255)
        paint(b,(34,28,44),lambda x,y:(x,y) in((-1,7),(0,7))); paint(b,(150,144,140),lambda x,y:y==5 and x%2==0 and -4<x<4); ears=(both((lambda v:(box(v,c0,4,4,2,5,0,1),box(v,W_,4,5,1,2,0,1),v)[2])({})),(4,5.5,0)); legs=(1,1.2,(214,208,196))
    elif i=='gloomling':
        f_=two(c0,c1,c2,4,5,0.03); ell(b,f_,0,8.6,0,6.0,6.6,5.4); 
        for x in range(-6,6):
            for z in range(-5,5):
                if (x+.5)**2/36+(z+.5)**2/27<1: box(b,c1,x,x,3-(2 if (x//2+z//2)%2 else 0),6,z,z)
        paint(b,mixc(c1,(0,0,0),0.55),lambda x,y:(x+.5)**2/14+(y-9)**2/9<1); eyes(b,1,8,1,3,(196,240,255),None); ears=(both((lambda v:(ell(v,c0,7,6.4,2.4,1.7,1.7,1.7),v)[1])({})),(5.5,7,1)); fly=1; o.update(flap=0,ghost=1)
    elif i=='batling':
        ell(b,two(c0,c1,c2,5),0,7,0,5.0,4.8,4.6); paint(b,mixc(c0,W_,0.45),lambda x,y:(x+.5)**2/7+(y-4.4)**2/5<1); eyes(b,1,7); paint(b,W_,lambda x,y:(x,y) in((-2,5),(1,5))); e={}
        for y in range(11,16): box(e,c0 if y<15 else c1,2 if y<14 else 3,4,y,y,-1,0); 
        box(e,(226,150,160),3,3,11,13,0,0); ears=(both(e),(3,11,0)); w={}
        for x in range(4,13): t=(x-4)/8; hi=9+int(3*math.sin(t*2.4)); lo=int(4+2.6*abs(math.sin((x-4)*0.95))); box(w,c1 if x%3 else mixc(c1,(0,0,0),0.25),x,x,lo,hi,-1,-1)
        wing=(w,(4,8,-1),(8,8,-1)); fly=1; o.update(flap=40)
    elif i=='emberling':
        ell(b,two(c0,c1,c2,4),0,6,0,5.8,5.2,5.2); paint(b,(255,214,120),lambda x,y:(x+.5)**2/9+(y-3.4)**2/6<1); eyes(b,1,6); paint(b,dk,lambda x,y:y==4 and x in(-1,0)); top={}; ell(top,(232,84,34),0,12.4,-0.4,4.0,3.2,3.4); ell(top,(255,150,40),0.4,14.2,0.2,2.8,3.4,2.4); ell(top,(255,226,110),0,13.2,1.4,1.8,2.6,1.6); box(top,(255,150,40),0,0,17,18,0,0); box(top,(232,84,34),-4,-4,14,15,-1,-1); box(top,(232,84,34),3,3,14,16,-1,-1)
    elif i=='dustnip':
        ell(b,two(c0,c1,c2,3),0,4.4,-1,4.6,3.8,5.0); ell(b,c0,0,8.6,1.4,5.0,4.2,4.4); ell(b,W_,0,7.2,5.2,2.0,1.6,1.8); box(b,K_,-1,0,8,8,6,6); eyes(b,2,8); e={}
        for y in range(12,18): box(e,c0,2+(y-12)//3,5-(1 if y>15 else 0),y,y,0,1); box(e,(206,140,110),3+(y-12)//3,4+(y-12)//4 if y<16 else 4,y,y,1,1)
        ears=(both(e),(3.5,12,0)); tail=[]; t={}; 
        for k in range(8): ell(t,c0 if k<5 else (96,70,46),0,3.6+k*0.8,-6.4-k*0.75,1.5+0.12*k,1.5+0.12*k,1.4)
        tail=(t,[(0,3.6,-5.6),(0,5.6,-8.6),(0,9.6,-12)])
    elif i=='scarabling':
        ell(b,lambda x,y,z:dk if x in(-1,0) and y>4 else (c2 if (abs(x+.5)>2.5 and (z+20)%4==0 and y>6) else c0),0,4.2,-1.4,6.6,6.8,6.6); ell(b,mixc(c1,(0,0,0),0.3),0,4.6,4.8,4.2,3.6,3.0); eyes(b,1,5,2,2,(255,196,64),None); h={}; box(b,(66,60,48),-1,0,8,8,6,7); box(b,(66,60,48),-1,0,9,10,7,8); box(b,(66,60,48),-1,0,11,11,6,7)
        for s in(5,6): box(b,(58,52,42),s,s,1,1,-5,-4); box(b,(58,52,42),s,s,1,1,-1,0); 
        for s in(-6,-7): box(b,(58,52,42),s,s,1,1,-5,-4); box(b,(58,52,42),s,s,1,1,-1,0)
        legs=(3,1.2,(58,52,42))
    elif i=='pricklet':
        ell(b,lambda x,y,z:c0 if x%3 else c1,0,7,0,5.6,6.4,5.2); 
        for (x,y,z) in list(b):
            if (x*3+y*5+z*7)%11==0 and z<3 and y>2 and ((x+.5)/5.6)**2+((y+.5-7)/6.4)**2+((z+.5)/5.2)**2>0.72:
                n=max(abs(x+.5)/5.6,abs(y+.5-7)/6.4,abs(z+.5)/5.2); d=(int(np.sign(x+.5)),0,0) if n==abs(x+.5)/5.6 else ((0,1 if y>7 else 0,0) if n==abs(y+.5-7)/6.4 else (0,0,-1)); b[(x+d[0],y+d[1],z+d[2])]=(232,244,206)
        eyes(b,1,7); paint(b,dk,lambda x,y:y==5 and x in(-1,0)); ears=(both((lambda v:(box(v,c0,5,7,6,7,0,1),box(v,c0,7,8,8,10,0,1),v)[2])({})),(5.5,7,0)); top={}; ell(top,(246,150,44),0,14.2,0,2.6,1.2,2.6); box(top,(255,226,120),-1,0,15,15,-1,0)
    elif i=='flarewing':
        ell(b,two(c0,c1,c2,5),0,7,0,4.8,5.6,4.6); ell(b,c0,0,12.6,1.0,3.6,3.2,3.4); paint(b,(255,222,140),lambda x,y:(x+.5)**2/7+(y-6)**2/12<1); box(b,(255,206,70),-1,0,11,12,4,6); box(b,(214,150,40),-1,0,11,11,4,5); eyes(b,1,12,1,2); top={}; box(top,(255,120,40),-1,0,15,18,0,1); box(top,(255,206,70),-1,0,16,17,1,2); box(top,(232,84,34),-1,0,15,17,-3,-1); w={}
        for x in range(4,15): t=(x-4)/10; hi=int(10+4*math.sin(t*2.2)); lo=int(7-4*math.sin(t*2.8)); box(w,lambda a,y,z,lo=lo,hi=hi:(255,214,90) if y<=lo+1 else ((255,140,44) if y<hi-2 else (206,66,30)),x,x,lo,hi,-1,0)
        wing=(w,(4,10,0),(9,10,0)); t={}
        for q,cc in((-2,(255,140,44)),(0,(206,66,30)),(1,(255,140,44))): box(t,cc,q,q,3,5,-9,-5); box(t,(255,214,90),q,q,2,3,-12,-9)
        tail=(t,[(0,5,-4.5),(0,4,-8),(0,3,-12)]); fly=1; o.update(flap=44)
    elif i=='miragepup':
        ell(b,two(c0,c1,c2,3,4,0.05),0,4.4,-1,4.8,4.0,5.2); ell(b,c0,0,9.4,1,5.4,4.6,4.8); ell(b,W_,0,7.6,5.0,2.6,1.9,2.2); box(b,(52,70,110),-1,0,8,8,6,7); eyes(b,2,9,2,2,(40,60,120)); ears=(both((lambda v:(ell(v,c1,6.2,9.4,0.4,1.6,4.0,2.0),v)[1])({})),(5,12.5,0)); t={}; 
        for k in range(6): ell(t,c0 if k<4 else W_,0,5+k*0.95,-6-k*0.5,1.4,1.4,1.3)
        tail=(t,[(0,4.6,-5.6),(0,7,-7.4),(0,10.6,-9)])
    elif i=='impling':
        ell(b,two(c0,c1,c2,5,3,0.03),0,6.6,0,5.4,5.2,4.8); eyes(b,1,7,2,2,(255,70,70),(255,200,160)); paint(b,W_,lambda x,y:(x,y) in((-3,4),(2,4))); paint(b,mixc(c1,(0,0,0),0.4),lambda x,y:y==5 and -3<=x<=2); e={}; box(e,(150,130,190),3,4,11,12,-1,0); box(e,(150,130,190),4,5,13,14,-1,0); box(e,(214,200,236),5,5,15,15,-1,0); ears=(both(e),(3.5,11,0)); t={}
        for k in range(7): box(t,c0,-1,0,3+k//2,3+k//2,-6-k,-5-k)
        box(t,c2,-2,1,6,8,-13,-12); box(t,c2,-1,0,9,9,-13,-12); tail=(t,[(0,3.6,-5),(0,5,-9),(0,7,-13)]); w={}; 
        for x in range(5,9): box(w,c2 if x%2 else mixc(c2,(0,0,0),0.3),x,x,6+(x-5)//2,9+(x-5)//2,-2,-2)
        wing=(w,(5,8,-2),(7,8,-2)); o.update(flap=22)
    elif i=='hornling':
        ell(b,two(c0,c1,c2,5,3,0.04),0,6.8,0,6.2,5.6,5.2); ell(b,mixc(c0,W_,0.35),0,4.8,4.6,3.2,2.0,1.6); box(b,K_,-3,-3,5,5,6,6); box(b,K_,2,2,5,5,6,6); eyes(b,1,7,2,2,(255,208,64),W_); paint(b,mixc(c1,(0,0,0),0.35),lambda x,y:y==9 and 1<=abs(x+.5)<=3.6); e={}; box(e,(232,222,200),5,8,10,11,-1,1); box(e,(232,222,200),8,9,11,14,-1,1); box(e,(206,190,160),8,9,15,16,0,0); ears=(both(e),(6,10.5,0)); o.update(ear=3); t={}
        for k in range(5): box(t,c1,-1,0,4+k//2,4+k//2,-6-k,-6-k)
        ell(t,(60,20,20),0,7,-11.6,1.6,1.8,1.6); tail=(t,[(0,4.5,-5),(0,6,-8),(0,7,-12)])
    elif i=='gargoylit':
        ell(b,two(c0,c1,c2,5,8,0.09),0,6.8,0,5.4,5.4,4.8); eyes(b,1,8,2,2,(255,132,58),(255,220,160)); paint(b,W_,lambda x,y:(x,y) in((-3,5),(2,5))); paint(b,mixc(c1,(0,0,0),0.45),lambda x,y:y==6 and -3<=x<=2); e={}; box(e,c2,2,3,11,12,0,1); box(e,c2,3,4,13,14,0,1); both(e); box(e,c0,5,6,8,10,-1,0); box(e,c0,-7,-6,8,10,-1,0); ears=(e,(3.5,11,0)); w={}
        for x in range(5,13): t=(x-5)/7; hi=10+int(3.4*math.sin(t*2.3)); lo=int(5+2.6*abs(math.sin((x-5)*0.9))); box(w,c1 if x%3 else mixc(c1,(0,0,0),0.3),x,x,lo,hi,-2,-2)
        wing=(w,(5,9,-2),(9,9,-2)); o.update(flap=26); t={}
        for k in range(5): box(t,c1,-1,0,2+k//2,2+k//2,-6-k,-5-k)
        box(t,c2,-2,1,4,6,-11,-10); tail=(t,[(0,2.6,-5),(0,4,-8),(0,5,-11)])
    f=Figure(400,400,0,0); f.opt=o; f.critter=True; f.pitch=20; f.K=K; chibi(f,A=50,lean=4,roll=8,tw=10,jump=0.03,off=0); f.gait['run'].update(A=62,lean=12,jump=0.10)
    top_=max(y for _,y,_ in b)+1; low=min(y for _,y,_ in b); lift=legs[1] if not fly else 0; hgt=top_+lift; v3=lambda p:np.array([p[0]*K,(p[1]+lift)*K,p[2]*K],float); up=lambda v:v
    f.G=(hgt)*K; J=f.J; J['pelvis']=v3((0,low+0.6,0)); J['waist']=v3((0,low+1.6,0)); ny=low+(top_-low)*0.42; J['neck']=v3((0,ny,0))
    def shift(p): p.V[:,1]+=lift*K; return p
    def bodyw(x,y,z): u=smooth(ny-2.4,ny+2.4,y); return {'head':u,'chest':1-u}
    if not fly:
        fw,_,fc=legs; fc=fc or dk
        for sd,k in(('L',-1),('R',1)):
            x0=1 if k>0 else -1-fw; q={}; box(q,fc,x0,x0+fw-1,0,1,-1,1+(fw>1)); cx=x0+fw/2; f.parts.append(Vox('leg'+sd,q,lambda x,y,z,sd=sd:{'foot'+sd:np.ones(len(x))},K)); J['hip'+sd]=np.array([cx*K,(low+lift+0.8)*K,0]); J['knee'+sd]=np.array([cx*K,(lift*0.9+0.3)*K,0]); J['ankle'+sd]=np.array([cx*K,0.7*K,0])
    f.parts.append(shift(Vox('body',b,bodyw,K)))
    if ears:
        E,bp=ears; ln=max(1.5,max(np.hypot(x+.5-math.copysign(bp[0],x+.5),y+.5-bp[1]) for (x,y,z) in E)); J['earL']=v3((-bp[0],bp[1],bp[2])); J['earR']=v3(bp); o.setdefault('ear',9); o.setdefault('earlay',16)
        for sd,sg in(('L',-1),('R',1)): f.parts.append(shift(Vox('ears'+sd,{q:c for q,c in E.items() if (q[0]+.5)*sg>0},lambda x,y,z,sd=sd,sg=sg:(lambda u:{'ear'+sd:u,'head':1-u})(smooth(0,0.7,np.hypot(x-sg*bp[0],y-bp[1])/ln)),K)))
    if top:
        ty=min(y for _,y,_ in top); J['earL' if not ears else 'topL']=v3((0,ty,0)); nm='earL' if not ears else 'topL'; o.setdefault('ear',9); o.setdefault('earlay',14); f.parts.append(shift(Vox('top',top,lambda x,y,z:(lambda u:{nm:u,'head':1-u})(smooth(ty,ty+5,y)),K)))
    if wing:
        w,a,t=wing; 
        for sd,sg in(('L',-1),('R',1)):
            q=w if sg>0 else flipx(w); J['wing'+sd]=v3((sg*a[0],a[1],a[2])); J['tip'+sd]=v3((sg*t[0],t[1],t[2])); f.parts.append(shift(Vox('wing'+sd,q,lambda x,y,z,sd=sd:(lambda u:{'tip'+sd:u,'wing'+sd:1-u})(smooth(t[0]-1.2,t[0]+1.6,np.abs(x))),K)))
    if tail:
        t,l=tail; J['tail']=[v3(p) for p in l]; o.update(tailyaw=(28,20,0,-16,0),wag=22); f.parts.append(shift(Vox('tail',t,lambda x,y,z:(lambda u:{'tail1':u,'tail0':1-u})(smooth(-l[1][2]-1.5,-l[1][2]+1.5,-z)),K)))
    if fly: o['fly']=1
    f.tall=hgt*K; f.showh=100; f.top=top_; return f
def person(i,robe):
    r=hx(robe); K=24; b={}; h={}; dark=mixc(r,(10,10,20),0.35); lite=mixc(r,W_,0.25); skin={'rowan':(214,164,124),'mae':(236,190,150),'tiller':(196,140,98),'lily':(240,200,164),'kai':(172,116,80)}[i]; hair={'rowan':(228,226,222),'mae':(110,66,40),'tiller':(84,56,36),'lily':(222,164,74),'kai':(40,34,40)}[i]
    box(b,lambda x,y,z:dark if y<2 else r,-3,2,1,7,-2,1); box(b,lite,-3,2,5,5,-2,1) if i in('kai','lily') else None; box(b,(92,64,42),-3,2,4,4,-2,1)
    ell(h,skin,0,11,0,4.1,3.7,3.7); box(h,skin,-4,3,9,13,-3,3)
    for (x,y,z) in list(h):
        if y>=13 or z<-1 or (y>=12 and z<3 and abs(x+.5)>3): h[(x,y,z)]=hair
    box(h,hair,-4,3,14,14,-3,2); box(h,hair,-4,3,9,13,-4,-4); eyes(h,1,10,1,2,(40,30,34),None,pop=0); paint(h,(150,84,70),lambda x,y:y==9 and x in(-1,0)); box(h,mixc(skin,(120,50,30),0.25),-1,0,10,10,4,4)
    if i=='rowan': box(h,hair,-3,2,7,9,3,4); box(h,hair,-2,1,5,6,3,4); box(h,hair,-3,-2,12,12,3,4); box(h,hair,1,2,12,12,3,4)
    if i=='tiller': box(h,(214,176,96),-7,6,14,14,-6,5); box(h,(226,190,112),-4,3,15,16,-3,2); box(h,(150,64,44),-4,3,15,15,-4,3)
    if i=='mae': ell(h,hair,0,15.2,-1.6,2.6,2.2,2.6); box(b,(240,236,226),-2,1,1,6,2,2)
    if i=='lily': box(h,hair,-5,-5,7,13,-3,0); box(h,hair,4,4,7,13,-3,0); box(h,(80,150,220),2,3,14,15,1,2)
    if i=='kai': box(h,(52,96,170),-5,4,13,13,-4,3); box(h,(52,96,170),4,6,12,13,-4,-3)
    f=Figure(400,400,0,0); f.critter=True; f.pitch=18; f.K=K; f.opt=dict(ear=0,foot=0.6,flap=0); L=2.4; J=f.J; v3=lambda x,y,z:np.array([x*K,(y+L)*K,z*K],float)
    for g in f.gait.values(): g.update(roll=2)
    J['pelvis']=v3(0,1.5,0); J['waist']=v3(0,3,0); J['neck']=v3(0,8,0)
    def sh(p): p.V[:,1]+=L*K; return p
    for sd,k in(('L',-1),('R',1)):
        x0=0 if k>0 else -3; q={}; box(q,(70,52,38),x0,x0+2,0,1,-2,2); box(q,(74,64,70),x0,x0+2,2,3,-2,0); f.parts.append(Vox('leg'+sd,q,lambda x,y,z,sd=sd:(lambda u:{'thigh'+sd:u,'foot'+sd:1-u})(smooth(1.6,2.6,y)),K)); J['hip'+sd]=np.array([(x0+1.5)*K,3.6*K,0]); J['knee'+sd]=np.array([(x0+1.5)*K,2.6*K,0]); J['ankle'+sd]=np.array([(x0+1.5)*K,1.4*K,0])
        a={}; ax=3 if k>0 else -5; box(a,r,ax,ax+1,3,7,-1,0); box(a,skin,ax,ax+1,1,2,-1,0); J['sho'+sd]=v3(ax+1,7.5,-.0); J['elb'+sd]=v3(ax+1,4.6,0); J['hand'+sd]=v3(ax+1,1.5,0); f.parts.append(sh(Vox('arm'+sd,a,lambda x,y,z,sd=sd:(lambda u:{'arm'+sd:u,'fore'+sd:1-u})(smooth(3.8,5.4,y)),K)))
    f.opt.update(hang=(6,2)); f.parts.append(sh(Vox('body',b,lambda x,y,z:{'chest':np.ones(len(x))},K))); f.parts.append(sh(Vox('head',h,lambda x,y,z:{'head':np.ones(len(x))},K,0.04))); f.top=max(y for _,y,_ in h)+1; f.tall=(f.top+L)*K; f.showh=100; return f
ROBE={'rowan': '#b48a5c', 'mae': '#3f9b58', 'tiller': '#8a6642', 'lily': '#2f4c8f', 'kai': '#d98a3c'}
PAL=dict(pip=['#c4ea2a','#7fae10','#6a4bff'],leaflet=['#8cc26f','#5e9c50','#d6f0c2'],pebblit=['#aab1b7','#7d848a','#d5dadd'],dewdrop=['#86c5ff','#4a90d9','#d6ecff'],buzzlet=['#ffe27a','#d9a82f','#fff7d6'],mossling=['#67a577','#3f7a4e','#b8e0c3'],boneling=['#e8e4d8','#a8a294','#ffffff'],gloomling=['#7a62cf','#48358f','#bfaeff'],batling=['#6d80c4','#3d4d8a','#c3d0ff'],emberling=['#ef8a64','#bb4f2e','#ffd2a8'],dustnip=['#e6c98f','#c2a063','#f3dcab'],scarabling=['#8a9a52','#5e6a35','#c0cf86'],pricklet=['#5fae4e','#3f7a3a','#a8e08a'],flarewing=['#f0954a','#c25a22','#ffd09a'],miragepup=['#bfe6f0','#7ab4c8','#e6f7fc'],impling=['#40346e','#231b45','#7a5cff'],hornling=['#a83a2a','#6e2018','#e0705a'],gargoylit=['#8a8f95','#5d6166','#c0c5ca'])
