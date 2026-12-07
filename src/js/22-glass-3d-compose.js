/* ---------- 3D GLASS REFLECTION & SHADOW (opaque dark shadow + alcohol colour-tinted shadow + back-surface reflection) ---------- */
/* Each ink is different on glass. A thick, opaque film blocks the light, so it casts a darker shadow on whatever is behind the glass.
   A thin dye only tints the light passing through it. How strongly the tag shows in the reflection depends on how glossy the dried
   film is: enamel and high-gloss inks are mirror-like, satin paint less so, and matte water-based paint and plain dye least. */
const G3SHADOW={oil:1,fluid:.95,alcpaint:.9,chrome:.88,water:.74},G3TINT={stain:1.2,bleed:1.1,flow:1.05,alcohol:.9,future:.85},
 G3REFL={flow:1.25,chrome:1.35,oil:1.15,alcpaint:.85,fluid:.7,future:.75,stain:.6,bleed:.55,alcohol:.5,water:.4};
function rebuildGlass3D(){
 const BW=baked.c.width,BH=baked.c.height;if(!BW||!BH)return;
 const hw=Math.max(1,Math.ceil(BW/2)),hh=Math.max(1,Math.ceil(BH/2));
 const mkC=(c,w,h)=>{if(!c)c=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c};
 g3All=mkC(g3All,hw,hh);g3Opq=mkC(g3Opq,hw,hh);g3Dye=mkC(g3Dye,hw,hh);g3Tmp=mkC(g3Tmp,hw,hh);
 const ax=g3All.getContext('2d');ax.setTransform(1,0,0,1,0,0);
 const ox=g3Opq.getContext('2d',{willReadFrequently:true}),dx=g3Dye.getContext('2d',{willReadFrequently:true}),tx=g3Tmp.getContext('2d',{willReadFrequently:true});
 ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,hw,hh);
 dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='copy';dx.drawImage(baked.c,0,0,BW,BH,0,0,hw,hh);
 tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='copy';tx.drawImage(idm.c,0,0,BW,BH,0,0,hw,hh);
 try{
  const idD=tx.getImageData(0,0,hw,hh).data,bkI=dx.getImageData(0,0,hw,hh),bkD=bkI.data;
  const opI=ox.createImageData(hw,hh),opD=opI.data,rfI=ax.createImageData(hw,hh),rfD=rfI.data;
  const keys=Object.keys(INK);
  for(let i=0;i<idD.length;i+=4){
   const a=idD[i+3];if(a<10){bkD[i+3]=0;continue}
   const idx=Math.round(idD[i]/20)-1,ty=keys[idx];
   if(!ty||ty==='etch'){bkD[i+3]=0;continue}
   rfD[i]=bkD[i];rfD[i+1]=bkD[i+1];rfD[i+2]=bkD[i+2];rfD[i+3]=Math.min(255,a*(G3REFL[ty]??.7));
   if(DYEINK[ty]){
    const r=bkD[i],g=bkD[i+1],b=bkD[i+2],m=(r+g+b)/3;
    bkD[i]=clamp(Math.round(m+(r-m)*1.35),0,255);
    bkD[i+1]=clamp(Math.round(m+(g-m)*1.35),0,255);
    bkD[i+2]=clamp(Math.round(m+(b-m)*1.35),0,255);
    bkD[i+3]=Math.min(255,a*(G3TINT[ty]??1));
   }else{
    bkD[i+3]=0;
    opD[i]=4;opD[i+1]=5;opD[i+2]=8;opD[i+3]=a*(G3SHADOW[ty]??.85);
   }
  }
  ox.putImageData(opI,0,0);dx.putImageData(bkI,0,0);ax.putImageData(rfI,0,0);
 }catch(_){}
 g3Dirty=false;g3At=performance.now();
}
/* glass light layers are kept between frames: rebuilt when their inputs change, and mid-stroke only the patch around
   the new ink is redone (g3DR, marked by seg/blob). g3Sil: GPU scratch for the live stroke's shadow silhouette. */
let g3CK='',g3CS=null,g3DR=null,g3Full=0,g3Lock=null,g3Sil=null,g3BB=null,g3BBAt=-1,g3DataBB=null,g3LiveBB=null;
/* the box (device px) holding a layer's content, found from a quarter-size copy; null when it's empty. Used so a
   mostly-empty full-screen layer is only drawn where it has something */
let bbTiny=null;
function contentBox(cs,pad){try{const c0=cs[0],W0=c0.width,H0=c0.height,tw=Math.max(1,Math.ceil(W0/4)),th=Math.max(1,Math.ceil(H0/4));
 if(!bbTiny)bbTiny=document.createElement('canvas');if(bbTiny.width!==tw||bbTiny.height!==th){bbTiny.width=tw;bbTiny.height=th}
 const t=bbTiny.getContext('2d',{willReadFrequently:true});t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,tw,th);t.imageSmoothingEnabled=true;
 for(const c of cs)if(c&&c.width)t.drawImage(c,0,0,c.width,c.height,0,0,tw,th);
 const d=t.getImageData(0,0,tw,th).data;let x0=tw,y0=th,x1=-1,y1=-1;
 for(let y=0;y<th;y++){const r=y*tw*4;for(let x=0;x<tw;x++)if(d[r+x*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return null;const sx=W0/tw,sy=H0/th;
 const X0=Math.max(0,Math.floor((x0-1)*sx)-pad),Y0=Math.max(0,Math.floor((y0-1)*sy)-pad),X1=Math.min(W0,Math.ceil((x1+2)*sx)+pad),Y1=Math.min(H0,Math.ceil((y1+2)*sy)+pad);
 return{x:X0,y:Y0,w:X1-X0,h:Y1-Y0}}catch(_){return{x:0,y:0,w:cs[0].width,h:cs[0].height}}}

function g3Mark(ax,ay,bx,by,pad){const x0=Math.min(ax,bx)-pad,y0=Math.min(ay,by)-pad,x1=Math.max(ax,bx)+pad,y1=Math.max(ay,by)+pad;
 if(!g3DR)g3DR={x0,y0,x1,y1};else{if(x0<g3DR.x0)g3DR.x0=x0;if(y0<g3DR.y0)g3DR.y0=y0;if(x1>g3DR.x1)g3DR.x1=x1;if(y1>g3DR.y1)g3DR.y1=y1}}
function drawGlass3D(x){
 if(!W||!lightOn)return;
 const sf=bands&&bands[0]&&bands[0].s;if(!sf||(sf.id!=='glass'&&sf.base!=='glass')){g3DR=null;return}
 const BW=baked.c.width,BH=baked.c.height;if(!BW||!BH)return;
 const k=BW+'x'+BH;if(g3Key!==k){g3Key=k;g3Dirty=true}
 if(g3Dirty&&(!down||performance.now()-g3At>110))rebuildGlass3D();
 if(!g3All||!g3Opq||!g3Dye)return;
 /* the light holds still while the pen is down (as the shine does), so mid-stroke frames only patch the new ink */
 if(stroke&&down){if(!g3Lock)g3Lock={x:(tilt&&tilt.x)||0,y:(tilt&&tilt.y)||0}}else g3Lock=null;
 const P=dpr,tl=g3Lock||tilt||{x:0,y:0},tx=clamp(tl.x||0,-1,1),ty=clamp(tl.y||0,-1,1);
 const rx=Math.round((3.6+tx*6.5)*P),ry=Math.round((4.8+ty*6.5)*P);
 const sx=Math.round((3.6+tx*6.5)*P*1.48),sy=Math.round((4.8+ty*6.5)*P*1.48);
 const clipY=isGlassPhoto()?Math.round((lipY()??LDG().y)*P):BH;/* light only comes through the pane: nothing is cast below its bottom edge */
 const mkC=(c,w,h)=>{if(!c)c=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c};
 const hasLive=!!(stroke&&!(INK[pen.ink]&&INK[pen.ink].etch));
 const liveDye=hasLive&&!!DYEINK[pen.ink];
 const ck=[g3At,BW,BH,rx,ry,sx,sy,clipY,hasLive?1:0,liveDye?1:0,pen.ink].join(','),now=performance.now();
 let full=ck!==g3CK||stroke!==g3CS||!g3Out||!g3Mul||g3Out.width!==BW||g3Out.height!==BH;
 if(!full&&!hasLive&&!down&&now-g3Full>100)full=true;/* not drawing: refresh at most every 100 ms (runs change the ink map) */
 let X0=0,Y0=0,X1=BW,Y1=BH,patch=false;const pd=Math.max(Math.abs(sx),Math.abs(sy),Math.abs(rx),Math.abs(ry))+4;
 if(stroke!==g3CS||!hasLive)g3LiveBB=null;
 if(g3DR){/* the patch the new ink touched, padded by the farthest shadow offset */
  X0=Math.max(0,Math.floor(g3DR.x0*P)-pd);Y0=Math.max(0,Math.floor(g3DR.y0*P)-pd);X1=Math.min(BW,Math.ceil(g3DR.x1*P)+pd);Y1=Math.min(BH,Math.ceil(g3DR.y1*P)+pd);
  if(X1>X0&&Y1>Y0&&hasLive){patch=!full;const L=g3LiveBB;g3LiveBB=L?{x0:Math.min(L.x0,X0),y0:Math.min(L.y0,Y0),x1:Math.max(L.x1,X1),y1:Math.max(L.y1,Y1)}:{x0:X0,y0:Y0,x1:X1,y1:Y1}}}
 g3DR=null;
 /* where the glass data holds anything (CPU-side canvases, so finding it costs no GPU readback) */
 if(g3BBAt!==g3At){g3BBAt=g3At;const b=contentBox([g3Opq,g3Dye],2),fx=BW/g3Opq.width,fy=BH/g3Opq.height;g3DataBB=b&&{x0:b.x*fx,y0:b.y*fy,x1:(b.x+b.w)*fx,y1:(b.y+b.h)*fy}}
 if(full){g3CK=ck;g3CS=stroke;g3Full=now;X0=0;Y0=0;X1=BW;Y1=BH}
 g3Out=mkC(g3Out,BW,BH);g3Mul=mkC(g3Mul,BW,BH);
 if(full||patch){
  const cy=Math.min(Y1,clipY),rw=X1-X0;
  const ox=g3Out.getContext('2d'),mx=g3Mul.getContext('2d');
  mx.setTransform(1,0,0,1,0,0);mx.clearRect(X0,Y0,rw,Y1-Y0);
  if(cy>Y0){
  mx.save();mx.beginPath();mx.rect(X0,Y0,rw,cy-Y0);mx.clip();
  mx.imageSmoothingEnabled=true;
  mx.globalCompositeOperation='source-over';mx.globalAlpha=0.58;
  mx.drawImage(g3Dye,0,0,g3Dye.width,g3Dye.height,sx,sy,BW,BH);
  if(liveDye){mx.globalAlpha=0.52*(G3TINT[pen.ink]??1);mx.drawImage(stk.c,sx,sy)}
  mx.globalCompositeOperation='destination-out';mx.globalAlpha=1;
  mx.drawImage(idm.c,0,0);if(hasLive)mx.drawImage(stk.c,0,0);
  mx.restore()}
  ox.setTransform(1,0,0,1,0,0);ox.clearRect(X0,Y0,rw,Y1-Y0);
  if(cy>Y0){
  ox.save();ox.beginPath();ox.rect(X0,Y0,rw,cy-Y0);ox.clip();
  ox.imageSmoothingEnabled=true;
  ox.globalCompositeOperation='source-over';ox.globalAlpha=0.84;
  ox.drawImage(g3Opq,0,0,g3Opq.width,g3Opq.height,sx,sy,BW,BH);
  if(hasLive&&!liveDye){
   /* the live stroke's dark silhouette, at the same half resolution as before, built on the GPU for this patch only */
   const hw=g3Opq.width,hh=g3Opq.height;g3Sil=mkC(g3Sil,hw,hh);const lx=g3Sil.getContext('2d'),fx=hw/BW,fy=hh/BH;
   const ux0=Math.max(0,Math.floor((X0-sx)*fx)-2),uy0=Math.max(0,Math.floor((Y0-sy)*fy)-2),ux1=Math.min(hw,Math.ceil((X1-sx)*fx)+2),uy1=Math.min(hh,Math.ceil((Y1-sy)*fy)+2);
   if(ux1>ux0&&uy1>uy0){lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='copy';lx.drawImage(stk.c,ux0/fx,uy0/fy,(ux1-ux0)/fx,(uy1-uy0)/fy,ux0,uy0,ux1-ux0,uy1-uy0);
    lx.globalCompositeOperation='source-in';lx.fillStyle='#040508';lx.fillRect(ux0,uy0,ux1-ux0,uy1-uy0);lx.globalCompositeOperation='source-over';
    ox.globalAlpha=0.84*(G3SHADOW[pen.ink]??.85);ox.drawImage(g3Sil,ux0,uy0,ux1-ux0,uy1-uy0,ux0/fx+sx,uy0/fy+sy,(ux1-ux0)/fx,(uy1-uy0)/fy)}
  }
  ox.globalAlpha=0.16;ox.drawImage(g3All,0,0,g3All.width,g3All.height,rx,ry,BW,BH);
  if(hasLive){ox.globalAlpha=0.15*(G3REFL[pen.ink]??.7);ox.drawImage(stk.c,rx,ry)}
  ox.globalCompositeOperation='destination-out';ox.globalAlpha=1;
  ox.drawImage(idm.c,0,0);if(hasLive)ox.drawImage(stk.c,0,0);
  ox.restore()}
 }
 {/* the layers only hold light/shadow near ink: the data's box shifted by up to the shadow offset, plus the live stroke */
  const D=g3DataBB,L=g3LiveBB;let x0=BW,y0=BH,x1=0,y1=0;
  if(D){x0=D.x0-pd;y0=D.y0-pd;x1=D.x1+pd;y1=D.y1+pd}
  if(L){x0=Math.min(x0,L.x0);y0=Math.min(y0,L.y0);x1=Math.max(x1,L.x1);y1=Math.max(y1,L.y1)}
  x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(BW,Math.ceil(x1));y1=Math.min(BH,Math.ceil(y1));
  g3BB=x1>x0&&y1>y0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null}
 const B=g3BB;if(!B||B.w<=0||B.h<=0)return;/* the layers only hold light/shadow near ink: draw just that box */
 x.save();x.setTransform(1,0,0,1,0,0);
 x.globalCompositeOperation='multiply';x.globalAlpha=1;x.drawImage(g3Mul,B.x,B.y,B.w,B.h,B.x,B.y,B.w,B.h);
 x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(g3Out,B.x,B.y,B.w,B.h,B.x,B.y,B.w,B.h);
 x.restore();
}
function compose(){const x=dctx;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(baked.c,0,0);{const dkSurf=cur&&cur.id==='plastic';x.save();x.globalCompositeOperation=dkSurf?'source-over':'multiply';x.globalAlpha=1;gvUpdate();x.drawImage(ghostV.c,0,0);x.globalCompositeOperation=dkSurf?'source-over':'multiply';x.globalAlpha=1;if(smearOn)x.drawImage(smearC.c,0,0);x.restore()}if(waterOn){x.imageSmoothingEnabled=true;x.drawImage(waterCv,0,0,GW*C*dpr,GH_*C*dpr)}for(const m of mist){x.globalAlpha=.7*(1-(performance.now()-m.t0)/420);x.fillStyle='#e6f2ff';x.beginPath();x.arc(m.x*dpr,m.y*dpr,m.s*dpr,0,TAU);x.fill()}x.globalAlpha=1;{const _nc=performance.now();for(const L of bleedL){if(!L.live&&L.t0>_nc)continue;runCut(L);if(L.live){L.upd(performance.now());x.globalAlpha=L.a}else x.globalAlpha=L.a*sm(clamp((performance.now()-L.t0)/L.dur));if(L.comp)x.globalCompositeOperation=L.comp;x.drawImage(L.c,L.x,L.y);if(L.comp)x.globalCompositeOperation='source-over'}}x.globalAlpha=1;for(const p of chromes){x.globalAlpha=sm(clamp((performance.now()-p.t0)/p.dur));x.drawImage(p.c,p.x,p.y)}x.globalAlpha=1;if(ewOn&&EWET.c.width){x.globalAlpha=ewA;x.drawImage(EWET.c,0,0);x.globalAlpha=1}if((etchOn&&etchL.c.width)||etS){if(etvDirty||ETV.width!==baked.c.width)renderETV(etS?etvP:0);x.globalAlpha=etK;x.drawImage(ETV,0,0);x.globalAlpha=1;if(etS)x.drawImage(ETW,0,0)}drawFJ(x);drawShift(x);drawFalls(x);drawLiveDrips(x);x.setTransform(1,0,0,1,0,0);drawShine(x);drawGloss(x);drawLight(x);drawTileWallFX(x);
 if(stroke){x.save();applyInk(x,stroke.ink,stroke.s);x.drawImage(stk.c,0,0);dyeLift(x,stroke.ink,stroke.s);x.globalCompositeOperation=stroke.ink.comp;
  if(down&&stroke.cp&&livePt){const a=stroke.cp,b=predPt||livePt,d=Math.hypot(b.x-a.x,b.y-a.y);if(d>.5&&d<120){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=inkPat(stroke.s,curCol(),0);tipCtx=x;const n=Math.ceil(d/Math.max(.8,R()*.5));for(let i=1;i<=n;i++){const t=i/n;tipPath(0,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);x.fill()}tipCtx=null;x.setTransform(1,0,0,1,0,0)}}
  x.restore()}
 drawGlints(x);flkTx=tilt.x;flkTy=tilt.y;
 drawGlass3D(x);
 drawStairsLight(x);
 if(isGlassPhoto()&&CP.v){if(typeof tilt!=='undefined'&&tilt&&Math.abs((tilt.x||0)-cillTilt)>.04)cillDirty=true;{const dk=poolDry(CP);if(dk<1&&performance.now()-(CP.rt||0)>350){CP.rt=performance.now();cillDirty=true;dirty=true}}drawCill();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(cillC,0,0)}
  if(LPL.v&&ledgeLive()&&!LDG().sl&&!LDG().stone){try{drawLplC();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(lplC,0,Math.round(LPL.top*dpr))}catch(e){if(!window.__lpErr){window.__lpErr=1;console.warn('ledge pool',e)}}}
 if(SPOOL.length&&bands[0]&&bands[0].s.id==='stairs'){for(const P of SPOOL)if(P&&poolDry(P)<1&&performance.now()-(P.rt||0)>350){P.rt=performance.now();stDirty=true;dirty=true}drawStairPools();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(stC,0,0)}
 if(railC&&railC.width&&ledgeLive()&&LDG().sl){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';if(railR){for(const r of railR)x.drawImage(railC,r.x,r.y,r.w,r.h,r.x,r.y,r.w,r.h)}else x.drawImage(railC,0,0)}
 if(stroke&&stroke.priming&&down&&last&&pen.flow<.6){x.save();x.setTransform(dpr,0,0,dpr,0,0);const r=R()+10;x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(last.x,last.y,r,0,TAU);x.stroke();x.strokeStyle='#ff5a1f';x.beginPath();x.arc(last.x,last.y,r,-Math.PI/2,-Math.PI/2+TAU*clamp(pen.flow/.55));x.stroke();x.restore()}
 if(twist){x.save();x.setTransform(dpr,0,0,dpr,0,0);x.translate(twist.mid.x,twist.mid.y);x.rotate(angle*Math.PI/180);const w=pen.w*MM,t=pen.th*MM;x.fillStyle='rgba(255,90,31,.25)';x.strokeStyle='#ff5a1f';x.lineWidth=2;x.fillRect(-w/2,-t/2,w,t);x.strokeRect(-w/2,-t/2,w,t);x.rotate(-angle*Math.PI/180);x.fillStyle='#ff5a1f';x.font='600 14px Archivo,sans-serif';x.textAlign='center';x.fillText(angle+'°',0,-w/2-10);x.restore()}
 if(!(LOWGPU&&down)&&!lightOn)for(const k in WET){const w=WET[k];if(!w.active)continue;x.globalCompositeOperation='screen';if(!LOWGPU){x.globalAlpha=.025;x.drawImage(w.c,0,0)}x.globalAlpha=.07;x.drawImage(w.c,-dpr,-dpr)}
 drawTrace(x);
 x.restore()}

