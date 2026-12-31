import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
W,H,SS=2600,600,2
INK=(47,38,222);PAPER=(241,239,233)
rng=np.random.default_rng(3)
def load(n):
    a=np.asarray(Image.open(n).convert('RGBA')).astype(np.float32)/255;return a
def down(a): return a.reshape(H,SS,W,SS,-1).mean((1,3)).squeeze()
B=np.array([[0]])
for _ in range(3):B=np.block([[4*B,4*B+2],[4*B+3,4*B+1]])
bay=(B+.5)/64; bay4=None
b2=np.array([[0]])
for _ in range(2):b2=np.block([[4*b2,4*b2+2],[4*b2+3,4*b2+1]])
bay4=(b2+.5)/16
T8=np.tile(bay,(H//8+1,W//8+1))[:H,:W];T4=np.tile(bay4,(H//4+1,W//4+1))[:H,:W]
wn=rng.random((H,W));blue=wn-nd.gaussian_filter(wn,1.2);blue=blue.argsort(None).argsort().reshape(H,W)/(H*W)
def edges(l):
    n=load(l+'.n.png');d=load(l+'.d.png');a=n[...,3]>.5
    z=np.where(a,d[...,0]*255*(2000/255)+d[...,1]*(2000/255),3000)
    e=np.zeros(z.shape,bool)
    for ax in(0,1):
        dz=np.abs(np.diff(z,axis=ax,append=z.take([-1],ax)));nn=np.linalg.norm(np.diff(n[...,:3],axis=ax,append=n[...,:3].take([-1],ax)),axis=-1)
        e|=dz>np.maximum(1.6,z*.004);e|=(nn>.55)&a
    return e,a
def layer(l,gamma=1.,lo=.05,hi=1.,edge=.5,pat=None):
    c=load(l+'.c.png');lum=down(c[...,:3].mean(-1)*c[...,3]);al=down(c[...,3]);lum=np.where(al>0,lum/np.maximum(al,1e-3),1)
    lum=np.clip((lum-lo)/(hi-lo),0,1)**gamma
    det=lum-nd.gaussian_filter(lum,2.2);lum=np.clip(lum+det*.9,0,1)
    e,_=edges(l);ed=down(e[...,None].astype(np.float32))
    ink=lum<(pat if pat is not None else .62*T4+.38*blue)
    if edge:ink|=(ed>edge)
    # keep solid blacks broken by the brightest facets only
    return (al>.5),ink
def put(out,m,ink):
    out[m]=np.where(ink[m],2,1)
def save(a,name,box=None):
    im=Image.fromarray(a.astype(np.uint8),'P');im.putpalette([0,0,0,*PAPER,*INK,*INK]);    im.info['transparency']=0;im.save(name,transparency=0,optimize=True,bits=2)
    NIGHT=(11,11,16);LIT=(188,183,255);GLOW=(104,95,255)
    far=any(k in name for k in('hills','sea','birds'))
    im.putpalette([0,0,0,*(NIGHT if far else LIT),*(GLOW if far else NIGHT),*GLOW]);im.save(name.replace('.png','-night.png'),transparency=0,optimize=True,bits=2)
hz=None
out={}
# far: fade towards the horizon, ordered dots only
c=load('far.c.png');lum=down(c[...,:3].mean(-1)*c[...,3]);al=down(c[...,3]);lum=np.where(al>0,lum/np.maximum(al,1e-3),1)
d=load('far.d.png');z=down((d[...,0]*255+d[...,1])*(2000/255)*(load('far.n.png')[...,3]>.5)[:,:])
ys=np.where(al.max(1)>.5)[0];hz=ys.max();print('water starts',hz)
Y=np.arange(H)[:,None]
tone=np.clip((lum-.2)/.75,0,1);far=np.where(z>1200,.80,np.where(z>1000,.66,.46))
t=far+(tone-.62)*.55;t=t-(nd.gaussian_filter(lum,1)-lum)*-1.2
fade=np.clip((Y-(hz-95))/95,0,1)**1.3;t=t+(1.02-t)*fade*np.where(z>1000,1,.75)
a=np.zeros((H,W));m=al>.5;put(a,m,(t<T8));
top=m&~np.roll(m,1,0);a[top&(np.indices((H,W))[1]%2==0)]=2
out['far']=a
for l,g,lo,hi in[('left',.95,.05,.92),('right',.95,.05,.95),('ship',.9,.05,.95),('branch',.8,.03,.62)]:
    a=np.zeros((H,W));m,i=layer(l,g,lo,hi,edge=.42);put(a,m,i);out[l]=a
    if l!='branch':
        rr=load(l+'.r.png');ra=down(rr[...,3])
        lum=down(rr[...,:3].mean(-1)*rr[...,3])/np.maximum(ra,1e-3)
        # break the reflection in horizontal strokes that widen towards the viewer
        for y in range(hz-2,H):
            k=(y-hz)/(H-hz);sh=int(round(np.sin(y*1.9)*(.6+3.5*k)+np.sin(y*.63)*3*k));ra[y]=np.roll(ra[y],sh);lum[y]=np.roll(lum[y],sh)
        n=nd.gaussian_filter1d(rng.random((H,W)),7,axis=1);n=(n-n.mean())/n.std()
        kk=np.clip((Y-hz)/(H-hz),0,1);gap=(np.sin(Y*2.1+n*1.2)>.35+.5*0)|(n>1.1-kk*.5)
        rm=(ra>.5)&(a==0);ri=(lum*.8+.12<T4)&~gap
        a[rm&ri]=3

import pickle;pickle.dump((out,hz),open('layers.pkl','wb'))
# ---- foreground: ink banks with pale grasses
def fore(w,h,top,seed,plumes,flip=False):
    r=np.random.default_rng(seed);im=Image.new('L',(w,h),0);g=ImageDraw.Draw(im)
    xs=np.arange(w);yy=top(xs/w)*h+nd.gaussian_filter1d(r.normal(0,16,w),5)+nd.gaussian_filter1d(r.normal(0,5,w),1.2)
    for x in xs:g.line([(int(x),int(yy[x])),(int(x),h)],fill=2)
    # leafy texture: short curved flecks, denser near the crest
    for _ in range(w*4):
        x=r.integers(0,w);dep=r.random()**1.7;y=yy[x]+3+dep*(h-yy[x]);
        if y>h:continue
        if r.random()<dep*.75:continue
        a=r.uniform(-2.6,-.5);l=r.uniform(3,8);g.line([(x,y),(x+np.cos(a)*l*.5,y+np.sin(a)*l*.5),(x+np.cos(a+.4)*l,y+np.sin(a+.4)*l)],fill=1)
    def stem(x,y,L,lean,pl):
        n=26;P=[];
        for k in range(n+1):
            t=k/n;P.append((x+lean*L*(t*.35+.75*t**2.6),y-L*(t-.42*abs(lean)*t**3)))
        g.line(P,fill=2,width=4);g.line(P,fill=1,width=1)
        if pl:
            for k in range(int(n*.5),n+1):
                t=(k/n-.5)*2;px,py=P[k];dx=P[k][0]-P[k-1][0];dy=P[k][1]-P[k-1][1];a=np.arctan2(dy,dx);q=(5+12*np.sin(np.pi*min(1,t*.9+.08)))
                for s in(-1,1):
                    for o in(.28,.5):
                        e=(px+np.cos(a+s*o)*q,py+np.sin(a+s*o)*q+1);g.line([(px,py),e],fill=2,width=3)
                for s in(-1,1):
                    for o in(.22,.4,.58):
                        e=(px+np.cos(a+s*o)*q,py+np.sin(a+s*o)*q+1);g.line([(px,py),e],fill=1,width=1)
    for _ in range(int(w*.5)):
        x=r.integers(0,w);y=yy[x]+r.uniform(4,40);stem(x,y,r.uniform(16,46),r.uniform(-.3,.8),False)
    for(px,L,lean)in plumes:
        x=int(px*w);stem(x,yy[min(w-1,max(0,x))]+30,L,lean,True)
    a=np.asarray(im).copy();a=np.where(a==0,0,np.where(a==1,1,2))
    return a[:,::-1] if flip else a
r=np.random.default_rng(11)
pl=[(r.uniform(0,.62)**1.2,r.uniform(80,165)*(1-u*.35),r.uniform(.45,.95)) for u in np.linspace(0,1,17)]
fl=fore(760,250,lambda u:.42+.56*np.clip(u,0,1)**1.35,4,pl)
pr=[(r.uniform(.02,.5),r.uniform(60,125),r.uniform(.4,.9)) for _ in range(11)]
fr=fore(560,200,lambda u:.45+.55*np.clip(u,0,1)**1.2,9,pr,True)
# ---- water: a tile that wraps, four frames of drifting strokes
TW,TH,NF=720,H-hz,4
rows=[];rw=np.random.default_rng(5)
for y in range(3,TH):
    k=y/TH
    if rw.random()<.30+.42*k:
        for _ in range(rw.poisson(1.1+2.4*k)):rows.append((y,rw.uniform(0,TW),rw.uniform(4,16)+34*k*rw.random(),rw.uniform(0,6.28)))
frames=[]
for f in range(NF):
    a=np.zeros((TH,TW),int)
    for(y,x,l,ph)in rows:
        s=np.sin(f/NF*2*np.pi+ph);L=max(2,l*(1+.35*s));x0=int(round(x+3*np.cos(f/NF*2*np.pi+ph)-L/2))
        a[y,np.arange(x0,x0+int(L))%TW]=2
    frames.append(a)
water=np.vstack(frames)
import os;os.makedirs('out',exist_ok=True)
def crop(l,x0,x1,y0=0,y1=H):return out[l][y0:y1,x0:x1]
out['left'][:,1262:]=0
def bb(a):
    ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0];return xs.min(),xs.max()+1,ys.min(),ys.max()+1
info={'horizon':int(hz),'H':H}
for n,a in[('hills',out['far']),('acropolis',out['left']),('cape',out['right']),('trireme',out['ship']),('branch',out['branch'])]:
    x0,x1,y0,y1=bb(a);info[n]=[int(v)for v in(x0,x1,y0,y1)];save(a[y0:y1,x0:x1],f'out/{n}.png')
save(fl,'out/grass-left.png');save(fr,'out/grass-right.png');save(water,'out/sea.png')
bird=Image.new('L',(15*4,9),0);bg=ImageDraw.Draw(bird)
for f,(a,b) in enumerate([(1,3),(4,4),(7,5),(4,4)]):
    o=f*15;bg.line([(o+1,a),(o+4,b),(o+7,5),(o+10,b),(o+13,a)],fill=2);bg.point((o+7,6),fill=2)
save(np.asarray(bird).astype(int),'out/birds.png');info['grass']=[fl.shape,fr.shape];info['sea']=[TW,TH,NF]
print(info)
for vw in(1440,2000):
    v=np.ones((H,vw),int)
    def P(a,x,y):
        for yy in range(a.shape[0]):
            Y0=y+yy
            if 0<=Y0<H:
                xa=max(0,x);xb=min(vw,x+a.shape[1])
                if xb>xa:
                    s=a[yy,xa-x:xb-x];v[Y0,xa:xb]=np.where(s>0,s,v[Y0,xa:xb])
    def L(n,x):
        x0,x1,y0,y1=info[n];P(out['far' if n=='hills' else {'acropolis':'left','cape':'right','trireme':'ship','branch':'branch'}[n]][y0:y1,x0:x1],x,y0)
    L('hills',vw//2-1300)
    for x in range(0,vw,TW):P(frames[0],x,hz)
    L('cape',vw-(2600-info['cape'][0]));L('acropolis',-190 if vw<1800 else 0);L('trireme',int(vw*.6));L('branch',vw-(info['branch'][1]-info['branch'][0]))
    P(fl,-150 if vw<1800 else 0,H-250);P(fr,vw-560,H-200)
    pal=np.array([(0,0,0),PAPER,INK,INK],np.uint8);Image.fromarray(pal[v]).save(f'c{vw}.png')
