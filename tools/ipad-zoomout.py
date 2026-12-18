#!/usr/bin/env python3
"""iPad: construction hoarding ('night') and Underground tiles ('passage') are portrait photos that were cropped hard to fill a landscape iPad.
(7.99.474) In landscape they now show the photo nearly whole (slight crop top and bottom) with mirrored copies filling the sides.
Usage: python3 tools/ipad-zoomout.py ipad.html [...]  (iPad only, safe to run twice)"""
import sys
def rep(s,a,b):
    assert s.count(a)==1,('match',a[:70],s.count(a));return s.replace(a,b)
for fn in sys.argv[1:]:
    s=open(fn,encoding='utf8').read()
    if 'mir:true' in s:print(fn,'already patched');continue
    s=rep(s,"function photoRect(id,im,W2,H2){\n","function photoRect(id,im,W2,H2){\n /* hoarding and tiles: portrait photos, shown nearly whole on a landscape screen with mirrored copies to the sides (no big zoom) */if((id==='night'||id==='passage')&&W2>H2){const r=H2*1.1/im.height,w=im.width*r,h=im.height*r;return{x:(W2-w)/2,y:(H2-h)/2,w,h,mir:true}}\n")
    s=rep(s,"function drawPhoto(x,im,X,Y,W2,H2,id){const q=photoRect(id,im,W2,H2);","function drawPhoto(x,im,X,Y,W2,H2,id){const q=photoRect(id,im,W2,H2);if(q.mir){x.save();x.beginPath();x.rect(X,Y,W2,H2);x.clip();const n=Math.ceil(W2/q.w/2)+1;for(let k=-n;k<=n;k++){const tx=X+q.x+k*q.w;if(k&1){x.save();x.translate(tx+q.w,0);x.scale(-1,1);x.drawImage(im,0,Y+q.y,q.w,q.h);x.restore()}else x.drawImage(im,tx,Y+q.y,q.w,q.h)}x.restore();return}")
    open(fn,'w',encoding='utf8').write(s);print(fn,'patched')
