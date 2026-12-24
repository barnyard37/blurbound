# takes the white sticker border off a cut-out: assets/cut/id.webp -> clean/id.png
import sys, os, numpy as np, cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); B=HERE+'/../../assets/cut/'; O=HERE+'/clean/'; os.makedirs(O,exist_ok=True)
def clean(i, keep=None, reach=None):
    im=np.array(Image.open(B+i+'.webp').convert('RGBA')); a=im[...,3]; rgb=im[...,:3].astype(int)
    M=a>100; H,W=M.shape
    out=cv2.distanceTransform(np.pad(M.astype(np.uint8),2),cv2.DIST_L2,5)[2:-2,2:-2]       # how far from the outside
    white=(rgb.min(2)>208)&((rgb.max(2)-rgb.min(2))<34)
    # flood in from the outside through white pixels, but only as deep as the border is
    reach=reach or 15; ok=M&white&(out<=reach); seed=(out<=2.0)&M; lab=np.zeros((H,W),bool); cur=seed.copy()
    k=np.ones((3,3),np.uint8)
    for _ in range(reach*3):
        n=(cv2.dilate(cur.astype(np.uint8),k)>0)&(ok|seed)
        if (n==cur).all(): break
        cur=n
    M2=M&~cur
    # tidy: biggest blobs only, no whisker crumbs
    n,l,st,_=cv2.connectedComponentsWithStats(M2.astype(np.uint8),connectivity=4); big=[k for k in range(1,n) if st[k,4]>150]; M2=np.isin(l,big)
    im[...,3]=(M2*255).astype(np.uint8); Image.fromarray(im).save(O+i+'.png'); return im
if __name__=='__main__':
    for i in sys.argv[1:]: im=clean(i); print(i, im.shape, (im[...,3]>0).sum())
