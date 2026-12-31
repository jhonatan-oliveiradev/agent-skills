"""Renders the kintsugi moon and its corona for the Tsukihara case. Run: python3 render.py <output dir>
Writes moon.webp, corona.webp, phases.webp and shards.json (copied to apps/web/src/components/home/eclipse/shards.json)."""
import sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import Voronoi
out=sys.argv[1];rng=np.random.default_rng(21)
N=1000;R=.485
yy,xx=np.mgrid[0:N,0:N];x=((xx+.5)/N-.5)/R;y=((yy+.5)/N-.5)/R;r2=x*x+y*y;z=np.sqrt(np.clip(1-r2,0,1))
def noise(px,py,pz,seed):
    g=np.random.default_rng(seed).random((64,64,64));f=lambda v:np.floor(v)+(v%1)**2*(3-2*(v%1));return nd.map_coordinates(g,[f(px),f(py),f(pz)],order=1,mode='grid-wrap')
def fbm(f,seed,o=6):
    s=0;a=.5
    for i in range(o):s=s+a*noise((x+3)*f,(y+3)*f,(z+3)*f,seed+i);f*=2.05;a*=.52
    return s
h=fbm(2.2,5)*.10+fbm(9,40,5)*.05
maria=np.clip((fbm(1.35,70,4)-.42)*5,0,1)
# craters on the visible hemisphere
P=np.stack([x,y,z],-1)
for i in range(560):
    d=rng.normal(size=3);d/=np.linalg.norm(d);d[2]=abs(d[2]);c=.012+.12*rng.random()**6
    q=np.arccos(np.clip(P@d,-1,1))/c
    if q.min()>1.8:continue
    bowl=np.where(q<1,(q*q-1)*.55,0)+.32*np.exp(-((q-1)/.17)**2)+np.where(q<.18,.18*(1-q/.18),0)*(c>.05)
    h+=bowl*c*.2*(1-.5*maria)
gy,gx=np.gradient(h);k=N*R*1.15
n=np.stack([x-gx*k,y-gy*k,z],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
L=np.array([.66,.60,-.40]);L/=np.linalg.norm(L)
lam=np.clip(n@L+.02,0,1);limb=np.clip(P@L+.10,0,1)
alb=.62-.24*maria+.5*(fbm(14,90,4)-.45)
cres=(lam*np.clip(limb*2.2,0,1))**.85*alb
warm=np.array([1.,.80,.66]);rose=np.array([.80,.16,.20])
earth=(.35+.65*np.clip(n@np.array([-.5,-.55,.67]),0,1))*alb
col=cres[...,None]*warm*2.5+earth[...,None]*np.array([.105,.034,.05])*1.05
rim=np.clip(1-z,0,1)**3.2;col+=rim[...,None]*rose*np.clip(.55+.6*(P@L),.12,1)[...,None]*.75
# fractures: a Voronoi of the disc, denser around the impact
imp=np.array([-.28,-.22]);S=[]
while len(S)<17:
    p=rng.uniform(-1,1,2)*(1 if len(S)>7 else .5)+(0 if len(S)>7 else imp)
    if np.hypot(*p)<.93 and all(np.hypot(*(p-q))>.27 for q in S):S.append(p)
S=np.array(S)
wx=x+.055*(fbm(3.4,120,4)-.47)*2;wy=y+.055*(fbm(3.4,150,4)-.47)*2
D=np.sort(np.stack([np.hypot(wx-a,wy-b) for a,b in S]),0);edge=(D[1]-D[0])
w=.003+.075*fbm(4,180,3)**2.6;vein=np.clip(1-edge/w,0,1)**.7;glow=np.exp(-edge/.03)
spark=fbm(30,200,3)
gold=np.array([1.,.56,.2])
H=rng.uniform(-1,1,(90,2));E=np.sort(np.stack([np.hypot(wx*1.0+.05*(spark-.45)-a,wy-b) for a,b in H]),0);hair=np.clip(1-(E[1]-E[0])/.006,0,1)*np.clip(1-edge/.16,0,1)*.5
col=col*(1-vein[...,None]*.96)+vein[...,None]*gold*(.75+1.0*spark[...,None])+glow[...,None]*np.array([.42,.14,.07])*.55
col+=hair[...,None]*gold*.35
col=1-np.exp(-col*1.35)
a=np.clip((1-np.sqrt(r2))*N*R+.5,0,1)
Image.fromarray((np.dstack([col**(1/1.7),a]).clip(0,1)*255).astype(np.uint8)).save(f'{out}/moon.webp',quality=82,method=6)
# corona
M=1200;yy,xx=np.mgrid[0:M,0:M];X=(xx/M-.5)*2;Y=(yy/M-.5)*2;rr=np.hypot(X,Y);th=np.arctan2(Y,X)
q=rr/.5
def ring(f,seed,o):
    s=0;a=.5
    for i in range(o):
        g=np.random.default_rng(seed+i).random(int(f));t=((th/(2*np.pi))%1)*len(g)+.35*i*q;i0=np.floor(t).astype(int);u=t-i0;u=u*u*(3-2*u);s=s+a*(g[i0%len(g)]*(1-u)+g[(i0+1)%len(g)]*u);f*=2;a*=.6
    return s
st=ring(13,3,6);fall=np.exp(-np.clip(q-1,0,9)*(8.2-6.4*st))*(q>.9)
fine=ring(90,33,3)
I=fall*(.16+1.5*st**2*(.5+fine))+.34*np.exp(-np.clip(q-1,0,9)*3.4)*(q>.9)*np.clip((2-q)/.55,0,1)
key=.62+.38*np.cos(th-np.arctan2(.66,.62));I*=key
inner=np.exp(-np.abs(q-1)/.009)*np.clip(key,.0,1)**2.2
c=I[...,None]*np.array([.62,.055,.075])+(I**2.6)[...,None]*np.array([.7,.34,.24])+inner[...,None]*np.array([1.,.72,.55])
al=np.clip(c.max(-1),0,1);rgb=np.where(al[...,None]>1e-3,c/np.maximum(c.max(-1,keepdims=True),1e-3),0)
Image.fromarray((np.dstack([rgb.clip(0,1),al**.9])*255).astype(np.uint8)).save(f'{out}/corona.webp',quality=74,method=6)
# polygons (percent of the moon box); mirrored seeds close the outer cells
ext=np.vstack([S]+[S*0+S*(2.6/np.linalg.norm(S,axis=1,keepdims=True)-1) for _ in[0]]+[[[3*np.cos(t),3*np.sin(t)] for t in np.linspace(0,6.28,24,False)]])
V=Voronoi(ext);sh=[]
for i,(a_,b_) in enumerate(S):
    reg=V.regions[V.point_region[i]];pts=V.vertices[reg];c0=pts.mean(0);pts=pts[np.argsort(np.arctan2(pts[:,1]-c0[1],pts[:,0]-c0[0]))]
    sh.append({'x':round(float(a_),2),'y':round(float(b_),2),'r':round(float((a_-b_)*38+(-1)**i*14)),'cut':', '.join(f'{(p[0]*R+.5)*100:.1f}% {(p[1]*R+.5)*100:.1f}%' for p in pts)})
json.dump(sh,open(f'{out}/shards.json','w'))
# phases.webp: the same assembly the page scrubs, frozen at five moments
from PIL import ImageDraw
moon=Image.open(f'{out}/moon.webp').convert('RGBA');cor=Image.open(f'{out}/corona.webp').convert('RGBA')
F=520;D=300;m=moon.resize((D,D),Image.LANCZOS);c_=cor.resize((round(D*1.94),)*2,Image.LANCZOS)
strip=Image.new('RGBA',(F*5,F))
for k,p in enumerate([.12,.42,.62,.8,1]):
    f=Image.new('RGBA',(F,F));cc=c_.copy();cc.putalpha(cc.getchannel('A').point(lambda v:int(v*(.12+.88*p*p))));o=(c_.width-F)//2
    f.alpha_composite(cc.crop((o,o,o+F,o+F)))
    if p==1:f.alpha_composite(m,((F-D)//2,)*2)
    else:
        for s in sh:
            d=float(np.hypot(s['x'],s['y']));u=1-min(1,max(0,p*1.6-d*.6));u*=u
            pts=[tuple(float(v)*4*D/100 for v in q.replace('%','').split()) for q in s['cut'].split(', ')]
            mk=Image.new('L',(D*4,D*4));ImageDraw.Draw(mk).polygon(pts,fill=255);mk=mk.resize((D,D),Image.LANCZOS)
            piece=m.copy();piece.putalpha(Image.fromarray((np.asarray(mk)/255*np.asarray(m.getchannel('A'))).astype(np.uint8)))
            cx=(s['x']*.485+.5)*D;cy=(s['y']*.485+.5)*D
            piece=piece.rotate(-u*s['r'],Image.BICUBIC,center=(cx,cy))
            l=Image.new('RGBA',(F,F));l.paste(piece,(round((F-D)/2+u*s['x']*.42*D),round((F-D)/2+u*s['y']*.42*D)));f.alpha_composite(l)
    strip.alpha_composite(f,(F*k,0))
strip.resize((1700,340),Image.LANCZOS).save(f'{out}/phases.webp',quality=80,method=6)
