# joints and walking. A figure = parts + where its joints are.
import numpy as np, math
from maker import *
KEY=lambda t,ks: float(np.interp(t%1,[k[0] for k in ks],[k[1] for k in ks]))
def bump(t,a,b): t=t%1; return math.sin(math.pi*(t-a)/(b-a))**2 if a<t<b else 0.0
DIRS=[(0,0,0.85),(40,-12,0.7),(74,-24,0.5),(140,-8,0.25),(180,0,0.1)]     # body turn, head looks back a bit, how much the face tips up to you

HTH=[(0,24),(0.12,-4),(0.22,-40),(0.4,-22),(0.6,24),(0.8,42),(0.9,36),(1,24)]
HKN=[(0,62),(0.12,32),(0.22,8),(0.4,66),(0.6,64),(0.8,22),(0.9,36),(1,62)]
HFP=[(0,0),(0.1,-10),(0.22,-58),(0.4,-42),(0.6,-6),(0.8,14),(0.9,0),(1,0)]
class Figure:
    def __init__(s,W,H,cx,G,step=2):
        s.shape=(H,W); s.cx=cx; s.G=G; s.parts=[]; s.J={}; s.step=step; s.opt={}
        s.gait=dict(walk=dict(A=31,off=2,K=52,k0=6,B=26,e0=16,e1=20,lean=3,roll=2.5,tw=6,sway=0.012,nod=1.5,jump=0,tilt=2),
                    run=dict(A=43,off=8,K=92,k0=12,B=44,e0=72,e1=22,lean=13,roll=3,tw=9,sway=0.008,nod=2.5,jump=0.045,tilt=2),
                    stand=dict(A=0,off=0,K=0,k0=0,B=0,e0=10,e1=0,lean=0,roll=0,tw=0,sway=0,nod=0,jump=0,tilt=0))
    def P(s,x,y,z=0): return np.array([x-s.cx,s.G-y,z],float)
    def joint(s,**k):
        for n,v in k.items(): s.J[n]=s.P(*v) if not isinstance(v,list) else [s.P(*q) for q in v]
    def add(s,name,mask,tex,back=None,w=None,**k):
        p=Part(name,mask,tex,tex if back is None else back,cx=s.cx,G=s.G,step=s.step,**k); p.weights(w or (lambda x,y:{name:1.0})); s.parts.append(p); return p
    def bones(s,kind,t,d):
        g=s.gait[kind]; J=s.J; o=s.opt; yaw,hy,up=DIRS[d]; hy=hy*o.get('headback',1)+o.get('headturn',0)*(0,0.6,1,1,0)[d]; c=lambda u:math.cos(2*math.pi*u); B={}
        Y=Ry(yaw); L=1.0; hh=s.G
        roll=g['roll']*math.sin(2*math.pi*(t+0.02)); tw=g['tw']*c(t)
        Rp=Y@Rz(-roll)@Ry(tw*o.get('pelvis',1)); qp=Y@np.array([g['sway']*hh*-math.sin(2*math.pi*t),0,0])+J['pelvis']*np.array([0,1,0]); qp=qp+Y@(J['pelvis']*np.array([1,0,1]))
        hop=o.get('hop') and kind!='stand'
        if hop: roll=0; tw=0; Rp=Y; qp=Y@(J['pelvis']*np.array([1,0,1]))+J['pelvis']*np.array([0,1,0])
        B['pelvis']=(Rp,J['pelvis'],qp); at=lambda b,p: B[b][0]@(p-B[b][1])+B[b][2]
        ln=g['lean']+(KEY(t,[(0,10),(0.2,14),(0.5,4),(0.85,-3),(1,10)])*(1 if kind=='run' else 0.6) if hop else 0); Rc=Y@Rx(ln)@Rz(roll*0.5)@Ry(-tw*0.9); B['chest']=(Rc,J['waist'],at('pelvis',J['waist']))
        nod=g['nod']*c(2*t+0.12)-g['lean']*0.0; tilt=g['tilt']*math.sin(2*math.pi*(t-0.06))
        Rh=Rx(-up*s.pitch)@Ry(yaw+hy)@Rx(nod+o.get('headlean',0)*g['lean'])@Rz(tilt); B['head']=(Rh,J['neck'],at('chest',J['neck']))
        ear=o.get('ear',0)
        for sd,ph in(('L',0),('R',0.5)):
            u=t+ph; k=-1 if sd=='L' else 1
            # leg
            if 'hip'+sd in J:
                th=g['off']+g['A']*c(u); kn=g['k0']+g['K']*bump(u,0.44,0.95)+g['K']*0.16*bump(u,0.98-1,0.22)
                if kind=='stand': th,kn=0,0
                fp=KEY(u,[(0,16),(0.09,3),(0.3,0),(0.48,-30),(0.6,-44),(0.76,-12),(0.92,14),(1,16)])*(0 if kind=='stand' else o.get('foot',1)*(1.25 if kind=='run' else 1))
                if o.get('hop') and kind!='stand':
                    big=1.0 if kind=='run' else 0.72
                    th=KEY(t,HTH)*big; kn=KEY(t,HKN)*(0.5+0.5*big); fp=KEY(t,HFP)*big
                inw=o.get('legin',0)*k
                Rt=Y@Rx(-th)@Rz(inw); B['thigh'+sd]=(Rt,J['hip'+sd],at('pelvis',J['hip'+sd]))
                Rs=Y@Rx(-th+kn)@Rz(inw*0.4); B['shin'+sd]=(Rs,J['knee'+sd],at('thigh'+sd,J['knee'+sd]))
                tq=o.get('toe',0); tq=tq if not isinstance(tq,tuple) else tq[sd=='R']; Rf=Y@Rx(-fp)@Ry(-k*tq); B['foot'+sd]=(Rf,J['ankle'+sd],at('shin'+sd,J['ankle'+sd]))
            if 'sho'+sd in J:
                a=-g['B']*c(u)+g['off']*0.3; e=g['e0']+g['e1']*max(0,-c(u)); S,E,Q=J['sho'+sd],J['elb'+sd],J['hand'+sd]
                ang=lambda v:math.degrees(math.atan2(v[0],-v[1]))     # 0 = straight down, + = to the right
                hang=o.get('hang',(15,5)); 
                if kind=='run': hang=(hang[0]*1.1,hang[1]-6)
                zu=(k*hang[0]-ang(E-S)); zf=(k*hang[1]-ang(Q-E)); w=lambda v:(v+180)%360-180
                k_=o.get('armfix',1); k_=k_ if not isinstance(k_,tuple) else k_[sd=='R']; zu,zf=w(zu)*k_,w(zf)*k_
                asw=o.get('armswing',1); a*=asw if not isinstance(asw,tuple) else asw[sd=='R']
                if hop: a=KEY(t,[(0,34),(0.25,-12),(0.55,10),(0.8,40),(1,34)])*(1 if kind=='run' else 0.7); e=46
                B['arm'+sd]=(Rc@Rx(-a)@Rz(zu),S,at('chest',S)); B['fore'+sd]=(Rc@Rx(-a-e*o.get('elbow',1))@Rz(zf),E,at('arm'+sd,E))
            if 'wing'+sd in J:       # flap! the tip follows a moment later
                st=kind=='stand'; fa=(0 if s.__dict__.get('critter') else -62) if st else ( o.get('flap',34)*math.sin(2*math.pi*t)+(0 if s.__dict__.get('critter') else 8)); ft=((0 if s.__dict__.get('critter') else -14) if st else o.get('flap',34)*0.75*math.sin(2*math.pi*(t-0.14))); sw=(0 if s.__dict__.get('critter') else 52) if st else (o.get('sweep',(8,20,42,20,8))[d]*(1.35 if kind=='run' else 1))
                R1=Rc@Ry(k*sw)@Rz(k*fa); B['wing'+sd]=(R1,J['wing'+sd],at('chest',J['wing'+sd])); R2=Rc@Ry(k*sw*1.15)@Rz(k*(fa+ft)); B['tip'+sd]=(R2,J['tip'+sd],at('wing'+sd,J['tip'+sd]))
            if 'ear'+sd in J:
                fl=ear*math.sin(2*math.pi*(2*t-0.12))*(0 if kind=='stand' else (1.6 if kind=='run' else 1)); lay=o.get('earlay',0)*(1 if kind=='run' else 0.25 if kind=='walk' else 0)
                B['ear'+sd]=(Rh@Ry(k*(12+lay*2.2))@Rz(fl*1.8) if o.get('flag')==sd else Rh@Rx(-(fl+lay))@Rz(-k*fl*0.3),J['ear'+sd],at('head',J['ear'+sd]))
        if 'topL' in J: fl=ear*math.sin(2*math.pi*(2*t-0.16))*(0 if kind=='stand' else 1.2); B['topL']=(Rh@Rx(-(fl+o.get('earlay',0)*(1 if kind=='run' else 0.2 if kind=='walk' else 0))),J['topL'],at('head',J['topL']))
        if 'tail' in J:
            T=J['tail']; base=o.get('tailyaw',(0,35,75,35,0))[d]; par='pelvis'; amp=(0 if kind=='stand' else 1)*o.get('wag',12); sd=1 if T[-1][0]>0 else -1
            for i in range(len(T)-1):
                wv=amp*math.sin(2*math.pi*(t-0.13*i))*(1.25 if kind=='run' else 1); lift=o.get('taillift',(0,0))[1 if kind=='run' else 0]*(i+1)/len(T)
                bob=0.4*amp*math.sin(2*math.pi*(2*t-0.13*i)) if not hop else (1.5 if kind=='run' else 1)*KEY(t-0.05*i,[(0,-10),(0.25,-4),(0.5,16),(0.8,4),(1,-10)]); wv=0 if hop else wv
                R=Y@Ry(sd*base+wv)@Rz(sd*(lift+bob)); b='tail%d'%i; B[b]=(R,T[i],at(par,T[i])); par=b
        if 'back' in J: B['back']=(Rc@Rx(o.get('backtilt',0)),J['back'],at('chest',J['back']))
        return B
    def frame(s,kind,t,d,scale,size,anchor,ss=3,**k):
        B=s.bones(kind,t,d); g=s.gait[kind]
        low=1e9
        for p in s.parts:
            if p.name.startswith('leg'): low=min(low,p.posed(B)[:,1].min())
        if low>1e8: low=0
        jump=g['jump']*s.G*(0.5+0.5*math.cos(4*math.pi*(t-0.0)))**1.3
        if s.opt.get('hop') and kind!='stand': u=t%1; jump=(0.13 if kind=='run' else 0.07)*s.G*(math.sin(math.pi*(u-0.17)/0.68) if 0.17<u<0.85 else 0)
        if s.opt.get('fly') and kind!='stand': low=0; jump=s.G*0.022*math.cos(2*math.pi*(t+0.02))
        if kind!='stand': jump+=s.opt.get('spring',0)*s.G*(0.5+0.5*math.cos(4*math.pi*t))
        return shoot(s.parts,B,scale,size,anchor,s.pitch,ss=ss,lift=-low+jump,crisp=1 if s.__dict__.get('critter') else 0,**(dict(lw=1.5) if s.__dict__.get('critter') else {}),**k)

def chibi(f,**k):       # little legs and a big head: it waddles
    f.gait['walk'].update(A=46,K=62,k0=4,B=30,e0=10,e1=14,lean=3,roll=6,tw=8,sway=0.016,nod=2.2,tilt=4,jump=0.012); f.gait['run'].update(A=62,K=80,k0=8,B=48,e0=34,e1=20,lean=12,roll=5,tw=10,sway=0.012,nod=3,tilt=3,jump=0.06)
    for q in('walk','run'): f.gait[q].update(k)
def limb(names,pts,soft):        # weights along a bent limb: nearest place on the line hip-knee-ankle...
    P=np.array(pts,float)
    def f(x,y):
        best=np.full(len(x),1e18); u=np.zeros(len(x)); 
        for i in range(len(P)-1):
            a,b=P[i],P[i+1]; d=b-a; L2=(d**2).sum(); t=((x-a[0])*d[0]+(y-a[1])*d[1])/L2; tc=np.clip(t,0 if i else -9,1 if i<len(P)-2 else 9); tt=np.clip(t,0,1)
            q=(x-a[0]-tt*d[0])**2+(y-a[1]-tt*d[1])**2; m=q<best; best=np.where(m,q,best); u=np.where(m,i+np.clip(t,0,1),u)
        w={}; prev=np.ones(len(x))
        for i,n in enumerate(names):
            nxt=smooth(i+1-soft,i+1+soft,u) if i<len(names)-1 else np.zeros(len(x)); w[n]=prev-nxt; prev=nxt
        return w
    return f
def updown(a,b,y0,y1):            # a above y0, b below y1
    return lambda x,y:(lambda t:{a:1-t,b:t})(smooth(y0,y1,y))
