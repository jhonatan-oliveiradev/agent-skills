import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import sys, os
folder=sys.argv[1]; W,H=900,600
rgba=np.asarray(Image.open(os.path.join(folder,'beauty.png')).convert('RGBA').resize((W,H),Image.Resampling.LANCZOS)).astype(np.float32)/255
lum=rgba[:,:,:3].mean(axis=2);a=rgba[:,:,3]
B=np.array([[0]])
for _ in range(3):B=np.block([[4*B,4*B+2],[4*B+3,4*B+1]])
B=(B+.5)/64; bayer=np.tile(B,(H//8+1,W//8+1))[:H,:W]
noise=np.random.default_rng(42).random((H,W)); blue=noise-gaussian_filter(noise,1.0);blue=blue.argsort(None).argsort().reshape(H,W)/(W*H)
threshold=.72*bayer+.28*blue
lit=np.clip((lum-.18)/.43,0,1)**.94
lit=np.clip(lit+(lum-gaussian_filter(lum,1.3))*1.9,0,1)
white=lit>threshold
# 2-bit paletted output matching the original night-time footer study.
base=np.where(white,2,1).astype(np.uint8)
pal=[0,0,0,16,16,17,188,183,255,104,95,255]
preview=Image.new('RGBA',(W,H),(16,16,17,255))
for name in ['back','mid','front']:
    mask=np.asarray(Image.open(os.path.join(folder,'mask-'+name+'-0001.png')).convert('L').resize((W,H),Image.Resampling.LANCZOS)).astype(np.float32)/255
    m=(a>.30)&(mask>.40)
    idx=np.where(m,base,0).astype(np.uint8)
    if name=='back':idx=np.where((idx==2)&(lit<.38),3,idx).astype(np.uint8)
    im=Image.fromarray(idx,'P');im.putpalette(pal);im.info['transparency']=0;im.save(os.path.join(folder,name+'.png'),optimize=True,bits=2)
    preview.alpha_composite(im.convert('RGBA'))
preview.save(os.path.join(folder,'preview.png'),optimize=True)
print('layers',[(n,os.path.getsize(os.path.join(folder,n+'.png'))) for n in ['back','mid','front']])
