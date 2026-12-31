#!/usr/bin/env python3
"""Small, scene-registered headlight/taillight response fields for two city walls.
The current night photos remain untouched: gain maps are relative to their
measured brightness, with a dipped-beam cutoff and strongest spill on pavement.
Road's three vertical strips are 1=unchanged lamp, white gain r/(1+r), red gain.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1] / 'docs' / 'pieces'
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def make(name, foot, cutoff, strength):
    p=Image.open(root/f'{name}.webp').convert('RGB')
    w=384; h=round(w*p.height/p.width)
    p=np.asarray(p.resize((w,h),Image.Resampling.LANCZOS),dtype=np.float32)/255
    n=Image.open(root/f'dark-{name}.webp').convert('RGB').resize((w,h),Image.Resampling.BILINEAR)
    n=np.asarray(n,dtype=np.float32)/255
    # dark image is sqrt(relative exposure/2). The broad local scene luminance
    # sets a bounded headlight gain; deliberately do not imprint paint colour.
    exposure=np.mean(n*n*2,axis=2)
    light=np.asarray(Image.fromarray(np.uint8(np.clip(exposure,0,1)*255)).filter(ImageFilter.GaussianBlur(5)),dtype=np.float32)/255
    y=(np.arange(h,dtype=np.float32)[:,None]+.5)/h
    facade=smooth(cutoff-.035,cutoff+.060,y)*(1-smooth(foot-.045,foot+.015,y))
    pav=smooth(foot-.045,foot+.035,y)*(1-.25*smooth(.97,1,y))
    # The light is low, predominantly on the road/pavement and bottom half.
    # A slight asymmetry reflects the actual geometry of raised front panels.
    reach=facade*(.34+.25*smooth(cutoff,foot,y))+pav*.82
    # Relative gain, capped so a darker photo never becomes a giant flash.
    gain=np.clip(strength*reach*(.70+.30/(.70+light)),0,.52)
    # Small change with scene material; no surface colour copied into the gain.
    detail=np.clip(np.mean(p,axis=2),.20,.95)
    gain*=.9+.10*detail
    white=gain[...,None]*np.array([1.0,.97,.92],dtype=np.float32)
    tail=gain[...,None]*np.array([.22,.036,.012],dtype=np.float32)
    encode=lambda a:np.rint(a/(1+a)*255).astype(np.uint8)
    untouched=np.full((h,w,3),255,np.uint8)
    out=np.vstack((untouched,encode(white),encode(tail)))
    Image.fromarray(out).save(root/f'{name}-road.webp',quality=92)
    print(name, w,h, 'white gain peak',round(float(gain.max()),3))
make('brick',.86,.49,.49)
make('shops',.90,.51,.44)
