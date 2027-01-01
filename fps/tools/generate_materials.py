"""Original tileable material maps, generated offline; no external art assets."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
root=Path(__file__).resolve().parent.parent/'assets/materials';root.mkdir(parents=True,exist_ok=True)
N=512
Y,X=np.mgrid[:N,:N]
rng=np.random.default_rng(15015)
def noise(sigma):
    v=gaussian_filter(rng.normal(size=(N,N)),sigma,mode='wrap'); return v/max(v.std(),1e-6)
def clip(v):return np.clip(v,0,255).astype('uint8')
def save(name,a):Image.fromarray(clip(a)).save(root/name,quality=90,optimize=True)
def material(name,base,height,rough,tint=(1,1,1),strength=1):
    rgb=np.stack([base*c for c in tint],axis=-1)
    dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*strength
    dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*strength
    norm=np.stack([-dx,dy,np.ones_like(dx)],axis=-1);norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
    save(name+'-color.jpg',rgb);save(name+'-normal.jpg',(norm*.5+.5)*255);save(name+'-rough.jpg',rough)
# Weathered concrete: aggregate, patches, pores and damp mottling.
coarse=noise(30);medium=noise(5);fine=noise(.6);grain=noise(.18);pits=np.maximum(0,noise(.9)-1.35)
h=medium*.12+fine*.045-pits*.14
material('concrete',174+coarse*12+medium*8+fine*5-pits*16,h,218+medium*12+fine*8,(1,.99,.95),2.4)
# Asphalt: fine stone aggregate with tar between the grains.
stone=noise(.65);binder=noise(10);roughstone=np.maximum(stone,-.65)
material('asphalt',135+roughstone*15+binder*9,roughstone*.11+binder*.025,216+stone*14,(1,.99,.98),2.1)
# Coated steel: subtle brush marks and scuffed patches.
brush=gaussian_filter(rng.normal(size=(N,N)),(0.35,18),mode='wrap');brush/=brush.std();patch=noise(14);micro=noise(.6)
material('metal',190+brush*5+patch*9+micro*3,brush*.018+micro*.008,150+patch*24+brush*9,(.98,1,1.02),1.2)
# Woven fabric: crossing threads, colored weave, soft height response.
weave=np.sin(X*np.pi/2)*np.sin(Y*np.pi/2);fold=noise(9);fib=noise(.65)
material('cloth',179+weave*12+fold*8+fib*5,weave*.075+fib*.035,238+fib*4,(1,.99,.95),1.3)
# Wood grain: lengthwise fibres and worn growth bands.
stripe=gaussian_filter(rng.normal(size=(N,N)),(1.0,25),mode='wrap');stripe/=stripe.std();bands=np.sin(Y*2*np.pi/32+noise(16)*.7)
material('wood',178+stripe*12+bands*14+noise(7)*6,stripe*.075+bands*.025,212+stripe*13,(1,.93,.83),1.8)
# Plaster/dust: warm granular surface.
patch=noise(22);sand=noise(.7);material('plaster',192+patch*9+sand*7,patch*.06+sand*.065,231+sand*7,(1,.98,.93),1.6)
print('Generated',len(list(root.glob('*.jpg'))),'material maps')
