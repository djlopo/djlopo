#!/usr/bin/env python3
"""Genera texturas por codigo para el video 3D (PNG con alfa). Salida a public/parusiayt/tex/."""
import os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__))
TEX=os.path.join(HERE,"..","remotion-adviento","public","parusiayt","tex")
os.makedirs(TEX,exist_ok=True)
rng=np.random.default_rng(7)
W,H=1920,1080

def save(img,name): img.save(os.path.join(TEX,name)); print("·",name)

def fractal(w,h,octaves=5,seed=0):
    r=np.random.default_rng(seed); acc=np.zeros((h,w)); amp=1.0; tot=0
    for o in range(octaves):
        s=2**o; gh,gw=max(2,h//(2**(5-o))),max(2,w//(2**(5-o)))
        g=r.random((gh,gw))
        gi=np.array(Image.fromarray((g*255).astype('uint8')).resize((w,h),Image.BICUBIC),dtype=float)/255
        acc+=gi*amp; tot+=amp; amp*=0.5
    acc/=tot; acc=(acc-acc.min())/(acc.max()-acc.min()); return acc

# 1) grano tileable (overlay) 512
g=(rng.random((512,512))*255).astype('uint8')
gi=Image.fromarray(g,'L').filter(ImageFilter.GaussianBlur(0.4))
grain=Image.merge('RGBA',[gi,gi,gi,Image.new('L',(512,512),255)])
a=np.array(gi,dtype=float); al=(np.abs(a-128)/128*70).astype('uint8')
grain.putalpha(Image.fromarray(al,'L')); save(grain,"grain.png")

# 2) estrellas en 2 capas (far pequenas, near grandes/doradas)
def stars(n,rmax,gold=0.3,seed=1):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); r=np.random.default_rng(seed)
    for _ in range(n):
        x,y=r.random()*W,r.random()*H; rad=0.5+r.random()*rmax; a=int(120+r.random()*135)
        col=(255,236,196,a) if r.random()<gold else (248,244,230,a)
        d.ellipse([x-rad,y-rad,x+rad,y+rad],fill=col)
    return im.filter(ImageFilter.GaussianBlur(0.4))
save(stars(420,1.6,0.25,1),"stars_far.png")
near=stars(120,2.8,0.55,2).filter(ImageFilter.GaussianBlur(0.6)); save(near,"stars_near.png")

# 3) nubes volumetricas (2 capas, ciruela->violeta con alfa)
def clouds(seed,tint,thr=0.52,soft=14,amax=200):
    f=fractal(W,H,6,seed); m=np.clip((f-thr)/(1-thr),0,1)**1.4
    al=(m*amax).astype('uint8')
    base=np.zeros((H,W,4),dtype='uint8'); base[...,0]=tint[0];base[...,1]=tint[1];base[...,2]=tint[2];base[...,3]=al
    return Image.fromarray(base,'RGBA').filter(ImageFilter.GaussianBlur(soft))
save(clouds(11,(74,54,110),0.50,16,180),"clouds_back.png")
save(clouds(23,(44,28,77),0.56,10,210),"clouds_front.png")
save(clouds(31,(120,92,150),0.60,8,150),"clouds_glow.png")

# 4) bokeh dorado
def bokeh(n,seed=4):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im,'RGBA'); r=np.random.default_rng(seed)
    for _ in range(n):
        x,y=r.random()*W,r.random()*H; rad=14+r.random()*70; a=int(14+r.random()*40)
        d.ellipse([x-rad,y-rad,x+rad,y+rad],fill=(255,206,120,a))
    return im.filter(ImageFilter.GaussianBlur(10))
save(bokeh(46),"bokeh.png")

# 5) pan de oro (gold leaf) 1024 tileable-ish
f=fractal(1024,1024,6,42); f2=fractal(1024,1024,4,99)
v=np.clip(0.55+0.5*(f-0.5)+0.25*(f2-0.5),0,1)
R=(190+v*65).astype('uint8'); G=(150+v*80).astype('uint8'); B=(60+v*70).astype('uint8')
gold=np.dstack([R,G,B,np.full((1024,1024),255,'uint8')])
save(Image.fromarray(gold,'RGBA'),"goldfoil.png")

# 6) pergamino para paneles de texto
f=fractal(1024,512,5,5)
base=np.dstack([(236+f*14).astype('uint8'),(228+f*12).astype('uint8'),(210+f*14).astype('uint8'),np.full((512,1024),255,'uint8')])
parch=Image.fromarray(base,'RGBA')
save(parch,"parchment.png")

# 7) cono de luz (god ray) vertical suave, blanco calido
ray=np.zeros((H,W,4),dtype=float)
xx=np.linspace(-1,1,W)[None,:]; yy=np.linspace(0,1,H)[:,None]
cone=np.clip(1-np.abs(xx)/ (0.12+0.6*yy),0,1)**2 * np.clip(1-yy*0.5,0,1)
ray[...,0]=255;ray[...,1]=226;ray[...,2]=170;ray[...,3]=cone*150
save(Image.fromarray(ray.astype('uint8'),'RGBA').filter(ImageFilter.GaussianBlur(10)),"godray.png")

# 8) viñeta radial (oscurece bordes)
yy,xx=np.mgrid[0:H,0:W]; cx,cy=W/2,H/2
dist=np.sqrt(((xx-cx)/(W*0.62))**2+((yy-cy)/(H*0.62))**2)
vig=(np.clip(dist-0.5,0,1)*200).astype('uint8')
vign=np.dstack([np.full((H,W),10,'uint8'),np.full((H,W),6,'uint8'),np.full((H,W),24,'uint8'),vig])
save(Image.fromarray(vign,'RGBA').filter(ImageFilter.GaussianBlur(30)),"vignette.png")
print("OK texturas en",TEX)
