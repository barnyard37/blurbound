# ============================================================
# THE 3D MAKER. Takes one flat drawing, puffs it up like a stuffed toy,
# gives it joints, and takes pictures of it walking from every side.
# ============================================================
import ctypes, numpy as np, cv2, os, math, subprocess
from PIL import Image
from scipy import ndimage as ndi, sparse
from scipy.sparse.linalg import spsolve
HERE=os.path.dirname(os.path.abspath(__file__))
if not os.path.exists(HERE+'/raster.so'): subprocess.run(['gcc','-O3','-march=native','-shared','-fPIC','-o',HERE+'/raster.so',HERE+'/raster.c','-lm'],check=True)
lib=ctypes.CDLL(HERE+'/raster.so')
F=np.ctypeslib.ndpointer(np.float32,flags='C'); I=np.ctypeslib.ndpointer(np.int32,flags='C')
lib.normals.argtypes=[ctypes.c_int,F,ctypes.c_int,I,F]; lib.draw.argtypes=[F,F,ctypes.c_int,I,ctypes.c_int,ctypes.c_int,ctypes.c_int,F,F,I]
D2R=math.pi/180
def Rx(a): a*=D2R; c,s=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],float)
def Ry(a): a*=D2R; c,s=math.cos(a),math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]],float)
def Rz(a): a*=D2R; c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],float)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def polymask(shape,pts,soft=0):
    # round corners a little so a cut looks like a joint, not like scissors
    m=np.zeros(shape,np.uint8); P=np.array(pts,float); cv2.fillPoly(m,[np.round(P).astype(np.int32)],1); return m>0
def nearest_fill(tex,known,want,blur=5):
    ind=ndi.distance_transform_edt(~known,return_distances=False,return_indices=True); out=tex[ind[0],ind[1]].astype(np.float32)
    b=cv2.GaussianBlur(out,(0,0),blur); un=(~known)[...,None]; w=cv2.GaussianBlur((~known).astype(np.float32),(0,0),1.2)[...,None]
    return np.where(un,out*(1-w)+b*w,out)
def inflate(mask,c=3.2):
    ys,xs=np.nonzero(mask); n=len(ys); idx=-np.ones(mask.shape,int); idx[ys,xs]=np.arange(n); H,W=mask.shape
    rows=[np.arange(n)]; cols=[np.arange(n)]; vals=[np.full(n,4.0)]
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        y,x=ys+dy,xs+dx; ok=(y>=0)&(y<H)&(x>=0)&(x<W); j=np.full(n,-1); j[ok]=idx[y[ok],x[ok]]; k=j>=0
        rows.append(np.nonzero(k)[0]); cols.append(j[k]); vals.append(np.full(k.sum(),-1.0))
    A=sparse.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(n,n))
    u=spsolve(A,np.full(n,c)); h=np.zeros(mask.shape); h[ys,xs]=np.sqrt(np.maximum(u,0)); return h

class Part:
    """mask: its whole shape. tex/back: its colours in front and behind. z: how far to the front it sits. th: how fat it is."""
    def __init__(s,name,mask,tex,back,z=0,th=1.0,thb=None,flat=None,bumps=(),step=2,bones=None,cx=0,G=0,line=True,rough=None):
        s.name=name; s.bones=bones; s.line=line; thb=th if thb is None else thb
        k=step; m=mask[::k,::k]; small=cv2.resize(mask.astype(np.uint8),(m.shape[1],m.shape[0]),interpolation=cv2.INTER_NEAREST)>0
        h=inflate(small)*k
        if flat is not None: h=np.minimum(h,flat)
        H,W=small.shape; yy,xx=np.mgrid[0:H,0:W]*k
        hf=h*th; hb=h*thb
        for (bx,by,br,bh) in bumps: hf=hf+bh*np.exp(-(((xx-bx)/br)**2+((yy-by)/(br*0.8))**2))*small
        if rough:       # tufts, so hair and fur are not as smooth as an egg
            rs=np.random.RandomState(4); nz=cv2.GaussianBlur(rs.randn(H,W).astype(np.float32),(0,0),14/k,sigmaY=26/k); nz=nz/np.abs(nz).max(); ed=np.clip(h/18,0,1); hb=hb+rough[0]*2*nz*ed; hf=hf+rough[0]*2*nz*ed*rough[1](xx,yy)
        cell=small[:-1,:-1]&small[1:,:-1]&small[:-1,1:]&small[1:,1:]; use=np.zeros_like(small)
        for a,b in((0,0),(1,0),(0,1),(1,1)): use[a:a+cell.shape[0],b:b+cell.shape[1]]|=cell
        idx=-np.ones(small.shape,int); n=use.sum(); idx[use]=np.arange(n)
        X=(xx-cx)[use].astype(float); Y=(G-yy)[use].astype(float); s.px=xx[use]; s.py=yy[use]
        front=np.stack([X,Y,z+hf[use]],1); rear=np.stack([X,Y,z-hb[use]],1); s.V=np.concatenate([front,rear]); s.n=n
        s.C=np.concatenate([tex[yy[use],xx[use]],back[yy[use],xx[use]]]).astype(np.float32)/255
        cy,cxs=np.nonzero(cell); a,b,c,d=idx[cy,cxs],idx[cy,cxs+1],idx[cy+1,cxs],idx[cy+1,cxs+1]
        T=[np.stack([a,c,b],1),np.stack([b,c,d],1),np.stack([a,b,c],1)+n,np.stack([b,d,c],1)+n]
        # sew the front and the back together around the rim
        pc=np.pad(cell,1)
        def sew(e,p,q): T.extend([np.stack([p,q,p+n],1),np.stack([q,q+n,p+n],1)])
        up=cell&~pc[:-2,1:-1]; dn=cell&~pc[2:,1:-1]; lf=cell&~pc[1:-1,:-2]; rt=cell&~pc[1:-1,2:]
        y,x=np.nonzero(up); sew(0,idx[y,x],idx[y,x+1]); y,x=np.nonzero(dn); sew(0,idx[y+1,x+1],idx[y+1,x])
        y,x=np.nonzero(lf); sew(0,idx[y+1,x],idx[y,x]); y,x=np.nonzero(rt); sew(0,idx[y,x+1],idx[y+1,x+1])
        s.T=np.concatenate(T).astype(np.int32); s.px=np.concatenate([s.px,s.px]); s.py=np.concatenate([s.py,s.py])
    def weights(s,fn):       # fn(px,py) -> {bone: weight}
        s.w=fn(s.px.astype(float),s.py.astype(float))
    def posed(s,B):
        out=np.zeros_like(s.V)
        for b,w in s.w.items():
            R,p,q=B[b]; v=(s.V-p)@R.T+q; out+=v*(w[:,None] if not np.isscalar(w) else w)
        return out

LIGHT=np.array([-0.42,0.72,0.62]); LIGHT/=np.linalg.norm(LIGHT)
def shoot(parts,B,scale,size,anchor,pitch,ss=3,lift=0,ink=(24,18,30),lw=1.15,inner=0.8,crisp=0):
    """one picture. size and anchor are in final dots"""
    W,H=size[0]*ss,size[1]*ss; Z=np.full((H,W),-1e9,np.float32); O=np.zeros((H,W,3),np.float32); Id=np.zeros((H,W),np.int32)
    cp,sp=math.cos(pitch*D2R),math.sin(pitch*D2R); k=scale*ss
    for i,p in enumerate(parts):
        v=p.posed(B); v[:,1]+=lift
        N=np.zeros((len(v),3),np.float32); vf=np.ascontiguousarray(v,np.float32); lib.normals(len(v),vf,len(p.T),p.T,N)
        S=np.stack([v[:,0]*k+anchor[0]*ss,anchor[1]*ss-(v[:,1]*cp-v[:,2]*sp)*k,v[:,1]*sp+v[:,2]*cp],1).astype(np.float32)
        lam=np.clip(N@LIGHT,0,1); face=np.clip(N[:,2]*cp+N[:,1]*sp,0,1)
        sh=(0.70+0.40*lam-0.10*(1-face)**2) if not crisp else (0.62+0.30*lam+0.16*np.clip(N[:,1],0,1)+0.10*np.clip(N[:,2]*cp+N[:,1]*sp,0,1))
        col=p.C*(sh[:,None]*np.array([1.0,1.0,1.0])+(1-np.clip(sh,0,1))[:,None]*np.array([-0.02,0.02,0.14]))+0.055*(np.clip(N[:,1],0,1)**2)[:,None]*np.array([0.9,1.0,1.25])
        lib.draw(S,np.ascontiguousarray(np.clip(col,0,1),np.float32),len(p.T),p.T,i+1,W,H,Z,O,Id)
    M=Id>0; ink=np.array(ink,np.float32)/255
    # inside lines: where one body part is clearly in front of another
    r=max(1,int(round(inner*ss))); e=np.zeros((H,W),bool); gap=9.0
    zz=np.where(M,Z,-1e9)
    for a in range(-r,r+1):
        for b in range(-r,r+1):
            if a*a+b*b>r*r or (a==0 and b==0): continue
            q=np.roll(np.roll(zz,a,0),b,1); qi=np.roll(np.roll(Id,a,0),b,1); e|=M&(qi>0)&(qi!=Id)&(q-zz>gap)
    O[e]=O[e]*0.30+ink*0.70
    # the outside line
    rr=lw*ss; k2=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2*round(rr)+1),)*2); big=cv2.dilate(M.astype(np.uint8),k2)>0
    A=big.astype(np.float32); O[~M]=ink
    O=O*A[...,None]; A=A.reshape(size[1],ss,size[0],ss).mean((1,3)); O=O.reshape(size[1],ss,size[0],ss,3).mean((1,3)); O=O/np.maximum(A,1e-6)[...,None]
    return np.dstack([np.clip(O*255,0,255),A*255]).astype(np.uint8)
