import torch,cv2,numpy as np
im=cv2.imread('g.png');H,W=im.shape[:2]
M=np.zeros((H,W),np.uint8);poly=lambda p,oy,m=M:cv2.fillPoly(m,[np.array([(x,y+oy) for x,y in p],np.int32)],255)
up=[(70,298),(218,298),(290,340),(400,380),(512,420),(580,458),(640,493),(765,493),(795,458),(900,420),(960,380),(1085,340),(1155,298),(1300,298),(1296,390),(1275,470),(1210,540),(1110,612),(1010,690),(900,768),(840,820),(770,885),(728,950),(712,1050),(660,1050),(645,950),(605,885),(540,820),(480,768),(370,705),(240,595),(150,500),(100,420),(72,345)]
lo=[(635,512),(735,512),(850,550),(920,590),(1040,630),(1130,668),(1215,708),(1285,748),(1305,800),(1292,870),(1240,914),(140,914),(82,870),(68,800),(92,748),(165,708),(230,668),(340,630),(405,590),(525,550)]
poly(up,650);poly(lo,1650);cv2.rectangle(M,(660,1690),(716,2170),255,-1)
# painted buttons and banner
M[2690:2944,0:520]=255;cv2.ellipse(M,(1153,2795),(150,152),0,0,360,255,-1);M[2658:2692,62:480]=255;poly([(335,1075),(400,1055),(965,1055),(1060,1085),(1060,1225),(930,1225),(440,1225),(335,1225)],1650)
# clock and date
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);c=np.zeros_like(M);c[135:535,325:1035]=((g[135:535,325:1035]>95)*255).astype(np.uint8)
M|=cv2.dilate(c,np.ones((23,23),np.uint8))
cv2.imwrite('mask.png',M)
net=torch.jit.load('big-lama.pt',map_location='cpu').eval()
def lama(a,m):
    h,w=a.shape[:2];ph,pw=(-h)%8,(-w)%8
    A=cv2.copyMakeBorder(a,0,ph,0,pw,cv2.BORDER_REFLECT);B=cv2.copyMakeBorder(m,0,ph,0,pw,cv2.BORDER_REFLECT)
    t=torch.from_numpy(A[...,::-1].copy()).permute(2,0,1)[None].float()/255;b=(torch.from_numpy(B)[None,None]>0).float()
    with torch.no_grad(): r=net(t,b)[0].permute(1,2,0).numpy()
    return np.clip(r[:h,:w,::-1]*255,0,255)
def fill(im,M,s):
    a=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);m=((cv2.resize(M,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)>0)*255).astype(np.uint8)
    r=cv2.resize(lama(a,m).astype(np.float32),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC)
    k=cv2.GaussianBlur(cv2.dilate(M,np.ones((5,5),np.uint8)).astype(np.float32)/255,(0,0),2)[...,None]
    return im*(1-k)+r*k

f=im.astype(np.float32);o=fill(f,M,.5)
# bottom strip left edge was wiped too: let a second, coarser pass even it out
# let the coastline under the lower beads fade out like worn ink
base=cv2.GaussianBlur(cv2.medianBlur(o.astype(np.uint8),61).astype(np.float32),(0,0),18)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
fade=np.clip((yy-2215)/110,0,1)*np.clip((2520-yy)/60,0,1)*np.clip((620-xx)/120,0,1)*np.clip((xx-92)/30,0,1)
rng=np.random.default_rng(3);gt=np.repeat(cv2.GaussianBlur(rng.normal(0,9,(H,W)).astype(np.float32),(0,0),.9)[...,None],3,2)
sm=cv2.GaussianBlur(M.astype(np.float32)/255,(0,0),6)[...,None]
o=o*(1-fade[...,None])+base*fade[...,None]
inmap=(yy>1000)[...,None]
o=o+gt*sm*.8*inmap
# banner, text removed
B=np.zeros((H,W),np.uint8);poly([(348,1093),(413,1089),(413,1066),(958,1068),(958,1088),(1027,1094),(1003,1136),(1027,1181),(925,1181),(925,1160),(449,1158),(449,1183),(353,1183),(381,1136)],1650,B)
t=np.zeros((H,W),np.uint8);r=(slice(2730,2800),slice(500,875));t[r]=((g[r]<125)*255).astype(np.uint8);t=cv2.dilate(t,np.ones((11,11),np.uint8))
nb=fill(f,t,1.0) if 0 else None
cr=(slice(2690,2850),slice(330,1050));nb=lama(im[cr],t[cr]);al=cv2.GaussianBlur(B[cr].astype(np.float32),(0,0),1)
ban=np.dstack([nb,al]).clip(0,255).astype(np.uint8);ban=cv2.resize(ban,None,fx=.88,fy=.88,interpolation=cv2.INTER_AREA)
# warp to the phone
s=1356/1320;Y=np.arange(2868,dtype=np.float32)
my=np.where(Y<103,(103-Y)*s,np.where(Y<690,(Y-103)*s*603/(587*s),np.where(Y<2500,603+(Y-690)/.88,2660+(Y-2500)*(283/368))))
mx=9+np.arange(1320,dtype=np.float32)*s
P=cv2.remap(o.astype(np.float32),np.tile(mx,(2868,1)),np.tile(my[:,None].astype(np.float32),(1,1320)),cv2.INTER_LANCZOS4)
P[:103]*=np.linspace(.45,1,103)[:,None,None]
# banner with a soft shadow
a=np.zeros((2868,1320),np.float32);c=np.zeros((2868,1320,3),np.float32);bh,bw=ban.shape[:2];x0=660-round((687-330)*.88);y0=2612-round((2762-2690)*.88)
a[y0:y0+bh,x0:x0+bw]=ban[...,3]/255.;c[y0:y0+bh,x0:x0+bw]=ban[...,:3]
sh=cv2.GaussianBlur(np.roll(a,9,0),(0,0),8);P*=(1-.45*sh)[...,None];P=P*(1-a[...,None])+c*a[...,None]
P=P.clip(0,255).astype(np.uint8);cv2.imwrite('../public/art/scene.jpg',P,[cv2.IMWRITE_JPEG_QUALITY,90])
# window reflections, to lay back over the beads
b=cv2.GaussianBlur(P[...,0].astype(np.float32),(0,0),2.5);w=np.zeros((2868,1320),np.uint8)
for q in ([(150,790),(500,790),(480,1020),(150,1060)],[(860,900),(1110,900),(1110,1110),(850,1110)]):cv2.fillPoly(w,[np.array(q,np.int32)],255)
w=cv2.GaussianBlur(w.astype(np.float32)/255,(0,0),12);A=(np.clip((b-150)/90,0,1)*w*105).astype(np.uint8)
cv2.imwrite('../public/art/shine.png',np.dstack([np.full_like(A,235),np.full_like(A,246),np.full_like(A,255),A]))
# beads
for n,(x,y) in {'gold':(664,2191),'red':(438,2270)}.items():
    k=im[y-24:y+25,x-24:x+25];k=cv2.resize(k,(196,196),interpolation=cv2.INTER_CUBIC);yy2,xx2=np.mgrid[0:196,0:196];rr=np.hypot(xx2-97.5,yy2-(98 if n=='gold' else 98.5));al=np.clip(82-rr,0,1)*255;cv2.imwrite('../public/art/bead-'+n+'.png',np.dstack([k,al]).astype(np.uint8)[15:181,15:181])
print(P.shape)
