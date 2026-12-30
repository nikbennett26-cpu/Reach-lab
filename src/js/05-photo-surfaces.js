/* ---------- photo surfaces (from the user's reference photos) ---------- */
const PHSRC={night:'@@DATAURI:image/webp:v175-night-hoarding.webp@@',passage:'@@DATAURI:image/webp:v175-underground-tiles.webp@@',reddoor:'@@DATAURI:image/jpeg:photo-reddoor.jpg@@',reddoorL:'@@DATAURI:image/jpeg:photo-reddoor-l.jpg@@'/* a red steel street door (portrait for phones, with the shop next door for iPad and desktop) */,sticker:'@@DATAURI:image/webp:photo-sticker.webp@@',stickerL:'@@DATAURI:image/webp:photo-sticker-l.webp@@'/* blank stickers: 3 on a strip for phones, a 3x3 sheet for iPad and desktop */,shopL:'@@DATAURI:image/webp:photo-shop-l.webp@@'/* iPad/desktop shop window: Nik's photo of a closed film lab, straightened */,stairs:'@@DATAURI:image/jpeg:photo-stairs.jpg@@',glass:'@@DATAURI:image/jpeg:photo-glass.jpg@@',/* Nik's flat scans of real painted street boxes */gbox:'@@DATAURI:image/jpeg:photo-gbox.jpg@@',gboxL:'@@DATAURI:image/jpeg:photo-gbox-l.jpg@@',rbox:'@@DATAURI:image/jpeg:photo-rbox.jpg@@',unit:'@@DATAURI:image/jpeg:photo-unit.jpg@@',unitL:'@@DATAURI:image/jpeg:photo-unit-l.jpg@@'/* landscape shot of the same wall, used when the screen is wider than tall */,tube:'@@DATAURI:image/webp:tube-phone.webp@@',tmap:'@@DATAURI:image/jpeg:photo-tmap.jpg@@',tmapL:'@@DATAURI:image/webp:photo-tmap-l.webp@@',shop:'@@DATAURI:image/jpeg:photo-shop.jpg@@',plastic:'@@DATAURI:image/jpeg:photo-plastic.jpg@@'};
Object.assign(PHSRC,{van:'@@DATAURI:image/webp:photo-van.webp@@',vanL:'@@DATAURI:image/webp:photo-van-l.webp@@'});
Object.assign(PHSRC,{tunnel:'@@DATAURI:image/webp:photo-tunnel.webp@@',tunnelL:'@@DATAURI:image/webp:photo-tunnel-l.webp@@'});
const TUNNELGREEN=[141,193,170]/* the tiles themselves, not the dark ceiling and floor */;{const v=SURF.find(q=>q.id==='tunnel');if(v)v.mean=TUNNELGREEN.slice()}
/* the van's paintable white, not the average of its tyres and road: inks judge how light a wall is by this */const VANWHITE=[218,214,214];{const v=SURF.find(q=>q.id==='van');if(v)v.mean=VANWHITE.slice()}
/* how light a wall is, read from its photo the first time something asks: at start-up that was a dozen photos opened for the one on show */
function photoMean634(s,im){let v=null;Object.defineProperty(s,'mean',{configurable:true,enumerable:true,set(n){v=n},get(){if(!v){const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data,m=[0,0,0];for(let i=0;i<d.length;i+=4){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2]}v=m.map(q=>q/576)}return v}})}
const PHI={};for(const id in PHSRC){const im=new Image();im.onload=()=>{PHI[id]=im;const s=SURF.find(q=>q.id===id);if(s){if(id==='van')s.mean=VANWHITE.slice();else if(id==='tunnel')s.mean=TUNNELGREEN.slice();else photoMean634(s,im);s.pats={}}
 if(typeof bands!=='undefined'&&bands.length&&(bands[0].s.id===id||bands[0].s.id+'L'===id)&&W){renderBg();if(!inkG.some(v=>v)){baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.clearRect(0,0,baked.c.width,baked.c.height);baked.x.drawImage(bg.c,0,0);baked.x.restore();dirty=true}}try{geoT()}catch(_){}try{renderSurfs()}catch(_){}};artSrc743(id,im,PHSRC[id]||PHSRC[id.slice(0,-1)])/* the same photo both ways round is kept once */}
const CILL=822/1024,CILLD=56/1024;/* back edge of the stone cill (where it meets the frame) and the depth of its flat top, as fractions of the photo *//* glass window photo: top of the stone cill, as a fraction of the photo's height */
function cillBase(H2=H){const b=ldgY!=null&&ldgY>H2*.45&&ldgY<H2-20?ldgY:Math.round(H2-Math.max(48,H2*.08));return b}
/* where a surface photo is drawn: cover the wall in portrait, and in landscape keep natural aspect while framing the cill/stairs cleanly */
function photoRect(id,im,W2,H2){
 /* the stickers are shown whole (none cut off), as big as fits with a hair of margin; the backing sheet runs on out to the screen edges */if(id==='sticker'){const B=im.width>im.height?[.0055,.0045,.9948,.993]:[.0736,.01,.9225,.9865]/* the stickers' own box in each photo */,bw=(B[2]-B[0])*im.width,bh=(B[3]-B[1])*im.height,r=Math.min(W2*.98/bw,H2*.98/bh),w=im.width*r,h=im.height*r;return{x:W2/2-(B[0]+B[2])/2*w,y:H2/2-(B[1]+B[3])/2*h,w,h,pad:true}}
 if(id==='glass'){
  const base=cillBase(H2),r=Math.max(W2/im.width,base/(im.height*CILL)),w=im.width*r,h=im.height*r;
  /* in landscape, cap excessive zoom so you still see plenty of window height above the cill */
  const yTop=W2>H2?Math.max(base-h*CILL,-h*.38):base-h*CILL;
  return{x:(W2-w)/2,y:yTop,w,h};
 }
 if(id==='stairs'&&W2>H2){
  /* in landscape, frame the wall, handrail and upper steps cleanly without zooming into a tiny horizontal sliver */
  const r=Math.max(W2/im.width,H2/im.height),w=im.width*r,h=im.height*r;
  return{x:(W2-w)/2,y:-h*.24,w,h};
 }
 /* a framed poster (the tube map) is shown whole, centred: the screen around it is the station wall */if(id==='tmap'&&W2<H2)/* phone: the steel frame runs round all four edges of the screen and the map fills the inside (cropped to fit), so nothing of the frame is cut off and no wall shows */return{x:0,y:0,w:W2,h:H2,nine:{l:88/1189,t:90/2576,r:91/1189,b:88/2576,bands:[[290/2576,290/2576,.6,270/2576,288/2576],[1606/2576,1606/2576,.4,270/2576,288/2576]],cuts:[[2440/2576,2484/2576],[1604/2576,1964/2576]],cropY:0/* a wider screen first loses the blank foot of the advert, then the key, never the title, the map or the advert */,px:Math.round(Math.max(16,Math.min(W2,H2)*.075))}};if(id==='tmap'){const r=Math.min(W2/im.width,H2/im.height),w=im.width*r,h=im.height*r;return{x:(W2-w)/2,y:(H2-h)/2,w,h,fit:true}}
 /* the industrial unit on a screen wider than its photo: the full width shows, the top and bottom ledges stay on the screen edges and the panels between them are cropped — a real photo, nothing repeated */if(id==='unit'&&W2>H2&&W2/H2>im.width/im.height)return{x:0,y:0,w:W2,h:H2,split:{t:64/1752,b:64/1752}};
 const r=Math.max(W2/im.width,H2/im.height),w=im.width*r,h=im.height*r;
 return{x:(W2-w)/2,y:(H2-h)/2,w,h};
}
function fitWall(x,X,Y,W2,H2){/* dark tiled station wall round a framed poster */x.save();const g=x.createLinearGradient(X,Y,X,Y+H2);g.addColorStop(0,'#2f3032');g.addColorStop(1,'#242527');x.fillStyle=g;x.fillRect(X,Y,W2,H2);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;for(let yy=Y;yy<Y+H2;yy+=22){x.beginPath();x.moveTo(X,yy+.5);x.lineTo(X+W2,yy+.5);x.stroke()}for(let yy=Y,r=0;yy<Y+H2;yy+=22,r++)for(let xx=X+(r&1?22:0);xx<X+W2;xx+=44){x.beginPath();x.moveTo(xx+.5,yy);x.lineTo(xx+.5,yy+22);x.stroke()}x.restore()}
/* where the map's own pixels land on screen in the 9-slice layout (screen = o + photo px * k): used to keep ink on the same spot of the map when the screen size changes */
function nineMap(im,W2,H2,n){const iw=im.width,ih=im.height,L=n.l*iw,T=n.t*ih,R0=n.r*iw,B0=n.b*ih,f=n.px,cw=iw-L-R0,ch=ih-T-B0,dw=W2-2*f,dh=H2-2*f;if(dw/dh<cw/ch){const k=dw/cw,E=dh-ch*k,b0=n.bands&&n.bands[0];/* the ink follows the map itself, which sits under the first stretched strip */return{k,ox:f-L*k,oy:f-T*k+(b0?E*b0[2]:0)}}if(nineCuts(n,ih,cw,ch,dw,dh)){const k=dw/cw;return{k,ox:f-L*k,oy:f-T*k}}const s=Math.max(dw/cw,dh/ch),sw=dw/s,sh=dh/s;return{k:s,ox:f-(L+(cw-sw)/2)*s,oy:f-(T+(ch-sh)*(n.cropY!=null?n.cropY:.5))*s}}
/* plain poster paper for the strips slipped into a tall screen: a blank strip of the photo averaged down its height and softened across, so its marks do not stretch into streaks */const _cln=new Map();function cleanStrip(im,L,cw,s0,s1){const key=im.src.length+':'+s0;let c=_cln.get(key);if(c)return c;const t=document.createElement('canvas');t.width=320;t.height=Math.max(2,Math.round(s1-s0));const tg=t.getContext('2d');tg.drawImage(im,L,s0,cw,s1-s0,0,0,320,t.height);c=document.createElement('canvas');c.width=320;c.height=1;const g=c.getContext('2d');const d=tg.getImageData(0,0,320,t.height).data,o=g.createImageData(320,1),acc=new Float32Array(960);for(let x2=0;x2<320;x2++){const v=[];for(let ch2=0;ch2<3;ch2++){const col=[];for(let y2=0;y2<t.height;y2++)col.push(d[(y2*320+x2)*4+ch2]);col.sort((p,q)=>p-q);acc[x2*3+ch2]=col[col.length>>1]}}for(let x2=0;x2<320;x2++)for(let ch2=0;ch2<3;ch2++){let sm=0,nn=0;for(let j=-12;j<=12;j++){const xx=x2+j;if(xx<0||xx>=320)continue;sm+=acc[xx*3+ch2];nn++}o.data[x2*4+ch2]=sm/nn}for(let x2=0;x2<320;x2++)o.data[x2*4+3]=255;g.putImageData(o,0,0);_cln.set(key,c);return c}
function nineCuts(n,ih,cw,ch,dw,dh){if(!n.cuts)return null;const k=dw/cw;let need=ch-dh/k;const out=[];for(const c of n.cuts){if(need<=0)break;const a0=c[0]*ih,a1=c[1]*ih,take=Math.min(need,a1-a0);out.push([a1-take,a1]);need-=take}if(need>0)return null;return out.sort((p,q)=>p[0]-q[0])}
function drawNine(x,im,X,Y,W2,H2,n){/* 9-slice: the photo's frame corners and edges laid round the screen edge, the map inside cover-fitted */const iw=im.width,ih=im.height,L=n.l*iw,T=n.t*ih,R0=n.r*iw,B0=n.b*ih,f=n.px,cw=iw-L-R0,ch=ih-T-B0,dw=W2-2*f,dh=H2-2*f,s=Math.max(dw/cw,dh/ch),sw=dw/s,sh=dh/s;
 if(dw/dh<cw/ch){/* the screen is narrower than the poster: keep its full width (no logo or names cut off) and make up the extra height by drawing blank strips of the poster taller — shared between the gap under the map and the blank perspex at the bottom, so the map sits more central rather than leaving one big empty stretch at the bottom */const k=dw/cw,E=dh-ch*k,bs=(n.bands||[[.89*ch/ih+T/ih,(T+ch)/ih,1]]).map(b=>b.map((v,i)=>i===2?v:v*ih));let sy=T,dy=Y+f;const fades=[];const seg=(a,b,h)=>{if(b>a&&h>0)x.drawImage(im,L,a,cw,b-a,X+f,dy,dw,h);dy+=h};for(const b of bs){if(b.length>3){/* [at, at, share, from, to]: a clean strip of blank poster (from..to) slipped in at a row, so sticker marks are not smeared into streaks */seg(sy,b[0],(b[0]-sy)*k);const d0=dy,h=E*b[2],cs=cleanStrip(im,L,cw,b[3],b[4]);if(h>0)x.drawImage(cs,0,0,cs.width,1,X+f,dy,dw,h);dy+=h;fades.push([d0,dy,cs]);sy=b[0]}else{seg(sy,b[0],(b[0]-sy)*k);seg(b[0],b[1],(b[1]-b[0])*k+E*b[2]);sy=b[1]}}seg(sy,T+ch,Y+f+dh-dy);/* soften the joins: the clean strip fades into the poster above and below it */const F=Math.max(6,Math.round(dw*.035)),ga=x.globalAlpha;for(const[d0,d1,cs]of fades){if(d1-d0<2)continue;for(let i=0;i<F;i++){x.globalAlpha=ga*(1-(i+.5)/F);x.drawImage(cs,0,0,cs.width,1,X+f,d1+i,dw,1);x.drawImage(cs,0,0,cs.width,1,X+f,d0-1-i,dw,1)}}x.globalAlpha=ga}else{const cut=nineCuts(n,ih,cw,ch,dw,dh);if(cut){/* a screen a bit wider than the poster: keep its full width and take out the rows it can spare (the blank foot of the advert, then the key from the bottom up) */const k=dw/cw;let sy=T,dy=Y+f;for(const[a0,a1]of cut){if(a0>sy){const h=(a0-sy)*k;x.drawImage(im,L,sy,cw,a0-sy,X+f,dy,dw,h);dy+=h}sy=a1}x.drawImage(im,L,sy,cw,T+ch-sy,X+f,dy,dw,Y+f+dh-dy)}else x.drawImage(im,L+(cw-sw)/2,T+(ch-sh)*(n.cropY!=null?n.cropY:.5),sw,sh,X+f,Y+f,dw,dh)}
 x.drawImage(im,0,0,L,T,X,Y,f,f);x.drawImage(im,iw-R0,0,R0,T,X+W2-f,Y,f,f);x.drawImage(im,0,ih-B0,L,B0,X,Y+H2-f,f,f);x.drawImage(im,iw-R0,ih-B0,R0,B0,X+W2-f,Y+H2-f,f,f);
 x.drawImage(im,L,0,cw,T,X+f,Y,dw,f);x.drawImage(im,L,ih-B0,cw,B0,X+f,Y+H2-f,dw,f);x.drawImage(im,0,T,L,ch,X,Y+f,f,dh);x.drawImage(im,iw-R0,T,R0,ch,X+W2-f,Y+f,f,dh)}
/* lit signs behind the glass: where ink sits over them the light comes through it, coloured by the ink (dye glows, black paint blocks) */
const NSRC={shopL:'@@DATAURI:image/png:neon-shop-l.png@@'},NEI={};for(const id in NSRC){const im=new Image();im.onload=()=>{NEI[id]=im;try{renderBg();dirty=true}catch(_){}};artSrc743(id,im,NSRC[id])}
let neonOn=false,neonC=null,neonT=null,neonB=null,neonId='';
function buildNeon(b){neonOn=false;const id=b.s.id,ni=NEI[PHI[id+'L']&&W>H?id+'L':id];if(!ni)return;if(!neonC)neonC=document.createElement('canvas');neonC.width=Math.round(W*dpr);neonC.height=Math.round(H*dpr);const x=neonC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);drawPhoto(x,ni,b.x,b.y,b.w,b.h,id);neonOn=true;neonId=id;neonBox647=neonFind647();neonFor647=null}
/* The sign covers under a quarter of the window, but its glow was worked out over the whole screen for every frame, which made any line lag on this wall (647).
   Now only the part round the sign is done, and while a line is being drawn it holds still unless paint is running: the glow follows the paint already laid. */
let neonBox647=null,neonFor647=null,neonAt647=0;
function neonFind647(){try{const k=8,w=Math.ceil(neonC.width/k),h=Math.ceil(neonC.height/k),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(neonC,0,0,w,h);const d=x.getImageData(0,0,w,h).data;freeC(c);let a=w,b=h,e=-1,f=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]){if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>f)f=j}if(e<0)return null;const m=40;
 return[Math.max(0,a*k-m),Math.max(0,b*k-m),Math.min(neonC.width,(e+1)*k+m),Math.min(neonC.height,(f+1)*k+m)]}catch(_){return null}}
function neonHolds647(){return down&&tool==='draw'&&!!stroke&&neonFor647===stroke&&!drips.length&&!bleedQ.length&&performance.now()-neonAt647<400}
function neonThrough(){if(!neonOn||!(bands&&bands[0]&&bands[0].s.id===neonId&&PHI[neonId+'L']&&W>H)||!neonC||!neonC.width||!idm.c.width)return null;const w=Math.ceil(neonC.width/2),h=Math.ceil(neonC.height/2);if(!neonT){neonT=document.createElement('canvas');neonB=document.createElement('canvas')}if(neonT.width!==w||neonT.height!==h){neonT.width=w;neonT.height=h;neonB.width=Math.ceil(w/6);neonB.height=Math.ceil(h/6);neonFor647=null}
 if(neonHolds647())return neonT;neonFor647=stroke;neonAt647=performance.now();
 const t=neonT.getContext('2d'),q=neonBox647;t.save();t.setTransform(1,0,0,1,0,0);if(q){t.beginPath();t.rect(q[0]>>1,q[1]>>1,Math.ceil(q[2]/2)-(q[0]>>1),Math.ceil(q[3]/2)-(q[1]>>1));t.clip()}t.globalAlpha=1;t.globalCompositeOperation='copy';t.drawImage(neonC,0,0,w,h);t.globalCompositeOperation='destination-in';t.drawImage(idm.c,0,0,w,h);t.globalCompositeOperation='multiply';t.drawImage(baked.c,0,0,w,h);t.globalCompositeOperation='destination-in';t.drawImage(neonC,0,0,w,h);t.drawImage(idm.c,0,0,w,h);t.restore();
 const bx=neonB.getContext('2d');bx.globalCompositeOperation='copy';bx.drawImage(neonT,0,0,neonB.width,neonB.height);return neonT}
function drawNeonThrough(x,W2,H2){const t=neonThrough();if(!t)return;x.save();x.setTransform(1,0,0,1,0,0);{const q=neonBox647,kx=W2/neonC.width,ky=H2/neonC.height;if(q){const a=Math.floor(q[0]*kx),b=Math.floor(q[1]*ky);x.beginPath();x.rect(a,b,Math.ceil(q[2]*kx)-a,Math.ceil(q[3]*ky)-b);x.clip()}}x.globalCompositeOperation='lighter';x.globalAlpha=.95;x.drawImage(t,0,0,W2,H2);x.globalAlpha=.45;x.imageSmoothingEnabled=true;x.drawImage(neonB,0,0,W2,H2);x.restore()}
/* PANEL LIPS: where one steel sheet overlaps the next there is a raised lip; a run crossing it kinks sideways and a pen line steps over it */
const LIPS={alley:[1662/2133],alleyL:[1254/1536]};/*rl-tube-pen*/const TSTRIP={tube:[[0,.2407,.890,.2609,'h',9],[.229,.2609,.2747,.9426,'v',9],[.362,.1875,.638,.2186,'h',6],[.362,.1875,.638,.2186,'v',6],[.660,.190,.8405,.2155,'h',4],[.660,.190,.8405,.2155,'v',4],[.1794,.0291,.2195,.2388,'v',8,.2264,.2595]]};let _tsK='',_tsV=null,tsS=1;function tubeStrips(){const b=bands&&bands[0];if(!b||!TSTRIP[b.s.id])return null;const id=b.s.id,k=id+W+'x'+H;if(k===_tsK)return _tsV;const im=phFor(id);if(!im)return null;_tsK=k;const q=photoRect(id,im,b.w,b.h),fx=v=>v==null?null:b.x+q.x+q.w*v;_tsV=q.nine||q.split?null:TSTRIP[id].map(([x0,y0,x1,y1,a,m,c0,c1])=>({x0:fx(x0),x1:fx(x1),c0:fx(c0),c1:fx(c1),y0:b.y+q.y+q.h*y0,y1:b.y+q.y+q.h*y1,a,m}));return _tsV}let _lipK='',_lipY=null;
/* LEDGES on a wall that isn't one flat sheet (the red door's frames, transom bar, window frame, side panels and the mouldings on the
   pilaster beside it): [y, x from, x to, strength] as fractions of the photo. A run crossing one kinks sideways, only within its width */
const LSEG={night:[[247/1672,724/941,902/941,.24]]/* paint runs over the sign face, with a small break at the lower rolled rim */,reddoor:[[88/1672,0/941,118/941,0.8],[216/1672,0/941,118/941,0.8],[268/1672,0/941,118/941,0.8],[1402/1672,0/941,118/941,1],[1455/1672,0/941,118/941,1],[1480/1672,0/941,118/941,0.8]],reddoorL:[[43/1086,375/1448,545/1448,0.8],[59/1086,375/1448,545/1448,0.8],[140/1086,375/1448,545/1448,0.8],[171/1086,375/1448,545/1448,0.8],[914/1086,375/1448,545/1448,1],[954/1086,375/1448,545/1448,1],[101/1086,0/1448,340/1448,0.8],[660/1086,0/1448,340/1448,1]]}/* the door itself is handled by GEO below */;let _lsK='',_lsV=null;
/* DOOR GAPS: the vertical gaps round the red door's leaf, [x, y from, y to] as fractions of the photo. Paint can't fill them (they're in the
   mask), a run that strays close is drawn into the gap and carries on down inside it, out of sight */
const SEAMV={reddoor:[[262/941,430/1672,1574/1672],[688.5/941,430/1672,1574/1672]],reddoorL:[[691.5/1448,270/1086,1022/1086],[1118/1448,270/1086,1022/1086]]};let _svK='',_svV=null;
function seamSegs(){const b=bands&&bands[0];if(!b)return null;const id=b.s.id,k=id+W+'x'+H;if(k===_svK)return _svV;const im=phFor(id);if(!im)return null;_svK=k;_svV=null;const L=SEAMV[PHI[id+'L']&&W>H?id+'L':id];if(L){const q=photoRect(id,im,b.w,b.h);_svV=L.map(([x,y0,y1])=>({x:b.x+q.x+q.w*x,y0:b.y+q.y+q.h*y0,y1:b.y+q.y+q.h*y1}))}return _svV}
function seamHere(x,y){if(hardware173.length&&hard173(x,y))return false;
 if(cabinetSocket515&&seamOn&&x*dpr>=seamX&&x*dpr<=seamX+seamC.width)return true;const S=seamSegs();if(!S)return false;for(const g of S)if(y>=g.y0&&y<=g.y1&&Math.abs(x-g.x)<4)return true;return false}
/* GLASS PANES in a photo wall (the red door's transom and its little window): there the wall behaves like glass - nothing soaks in, runs
   slide quicker and thinner. [x0, y0, x1, y1] as fractions of the photo */
const ZGLASS={reddoor:[[157/941,152/1672,800/941,397/1672],[412/941,634/1672,540/941,797/1672]],reddoorL:[[582/1448,95/1086,1226/1448,245/1086],[850/1448,408/1086,962/1448,525/1086]]};let _zgK='',_zgV=null;
function glassZones(){const b=bands&&bands[0];if(!b)return null;const id=b.s.id,k=id+W+'x'+H;if(k===_zgK)return _zgV;const im=phFor(id);if(!im)return null;_zgK=k;_zgV=null;const L=ZGLASS[PHI[id+'L']&&W>H?id+'L':id];if(L){const q=photoRect(id,im,b.w,b.h);_zgV=L.map(([x0,y0,x1,y1])=>[b.x+q.x+q.w*x0,b.y+q.y+q.h*y0,b.x+q.x+q.w*x1,b.y+q.y+q.h*y1])}return _zgV}
// The construction notice is painted enamel mounted on the timber, not a hole
// in the drawing area. Keep the material bounds in source-photo coordinates.
let _notice230=null;
function notice230(x,y){
 const b=_notice230;return !!b&&x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1;
}
function zoneSurf(s,x,y){if(s.id==='night'&&notice230(x,y))return s._notice230||(s._notice230=Object.create(s,{absorb:{value:.015},rough:{value:.038},repel:{value:.55},notice230:{value:1}}));if(!ZGLASS[s.id])return s;const Z=glassZones();if(!Z)return s;for(const z of Z)if(x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3])return s._glass||(s._glass=Object.create(s,{absorb:{value:0,writable:true},rough:{value:.01,writable:true},repel:{value:.82,writable:true},flex:{value:0,writable:true},glassZone:{value:1}}));return s}
/* GEOMETRY (surface-specific, the red door only): a hand-traced map of the door's real shape - the raised leaf, the recessed side panels,
   the proud frame, the window frame, the glass set back behind them, the pilaster - with a light/shadow map worked out from it.
   Read once when the photo loads; strokes and runs look it up per point, nothing is estimated per frame.
   R = part (x20), G = light/shadow (128 = none). depth: how far each part stands out from the wall, in rough units */
const GEO={reddoor:{src:'@@DATAURI:image/png:geo-reddoor.png@@',srcL:'@@DATAURI:image/png:geo-reddoor-l.png@@',depth:[0,.6,1,.55,.1,-.2,.85,.2,-.3],par:{x:-2,y:1.5}/* parallax: css px a stroke shifts per unit of depth */}},GEOD={};
for(const id in GEO){artSrc743(id,new Image(),GEO[id].src);artSrc743(id+'L',new Image(),GEO[id].srcL)}
/* read only when that wall is up */const geoAsked={};function geoAsk(k){if(geoAsked[k])return;geoAsked[k]=1;const id=GEO[k]?k:k.slice(0,-1),u=k===id?GEO[id].src:GEO[id].srcL;if(!u)return;const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const p=x.getImageData(0,0,im.width,im.height).data,n=im.width*im.height,lab=new Uint8Array(n),sh=new Uint8Array(n);for(let i=0;i<n;i++){lab[i]=Math.round(p[i*4]/20);sh[i]=p[i*4+1]}GEOD[k]={w:im.width,h:im.height,lab,sh,im};_gK='';try{DTX.relKey=''}catch(_){}}catch(_){}};im.src=u}
let _gK='',_gT=null;
function geoT(){const b=bands&&bands[0];if(!b||!GEO[b.s.id])return null;const id=b.s.id,k=id+W+'x'+H;if(k===_gK)return _gT;const im=phFor(id),gk=PHI[id+'L']&&W>H?id+'L':id,G=GEOD[gk];if(im&&!G)geoAsk(gk);if(!im||!G)return null;_gK=k;const q=photoRect(id,im,b.w,b.h);_gT={G,cfg:GEO[id],ox:b.x+q.x,oy:b.y+q.y,sx:G.w/q.w,sy:G.h/q.h,q,b};return _gT}
/* the part of the door under a screen point: {d: depth, c: part, sh: light} or null off the map / on other walls */
function geoAt(x,y){const T=geoT();if(!T)return null;const u=Math.floor((x-T.ox)*T.sx),v=Math.floor((y-T.oy)*T.sy);if(u<0||v<0||u>=T.G.w||v>=T.G.h)return null;const i=v*T.G.w+u,c=T.G.lab[i];return{d:T.cfg.depth[c]??0,c,sh:T.G.sh[i]}}
function lipSegs(){const b=bands&&bands[0];if(!b)return null;const id=b.s.id,k=id+W+'x'+H;if(k===_lsK)return _lsV;const im=phFor(id);if(!im)return null/* photo not loaded yet: ask again next time */;_lsK=k;_lsV=null;const L=LSEG[PHI[id+'L']&&W>H?id+'L':id];if(im&&L){const q=photoRect(id,im,b.w,b.h);if(!q.nine&&!q.split)_lsV=L.map(([y,x0,x1,s])=>({y:b.y+q.y+q.h*y,x0:b.x+q.x+q.w*x0,x1:b.x+q.x+q.w*x1,k:s}))}return _lsV}
/* the van shutter's slat joints, from the top of the picture. A run fills each joint, hangs a moment and carries on to the next slat (shutterSlat175) */
const VANLIP604={van:[168.75,212.25,243,275.5,307.5,340.75,371,399,431,463,495,525,555.75,587,617.75,656.25,687.75,717.5,748.5,777.5,797.5,828.5,859,889.25,919.75,949.5,975.25,1006,1036.25,1066.25,1096.5,1127.75,1157.25,1186.75,1215.5,1239,1256,1286.5].map(y=>y/1846),vanL:[]/* the side is one flat sheet */};
function vanWall604(){return !!(bands&&bands[0]&&bands[0].s.id==='van')&&!(PHI.vanL&&W>H)}
function lipYs(){const b=bands&&bands[0];if(!b)return null;const id=b.s.id,k=id+W+'x'+H;if(k===_lipK)return _lipY;_lipK=k;_lipY=null;const im=phFor(id),L=(id==='van'?VANLIP604:LIPS)[PHI[id+'L']&&W>H?id+'L':id];if(im&&L){const q=photoRect(id,im,b.w,b.h);if(!q.nine&&!q.split)_lipY=L.map(f=>b.y+q.y+q.h*f)}return _lipY}
function drawSplit(x,img,X,Y,W2,H2,sp){const iw=img.width,ih=img.height,k=W2/iw,T=sp.t*ih,B=sp.b*ih,tD=T*k,bD=B*k,Hd=H2-tD-bD,hs=Hd/k,s0=T+(ih-T-B-hs)/2;x.drawImage(img,0,0,iw,T,X,Y,W2,tD);x.drawImage(img,0,s0,iw,hs,X,Y+tD,W2,Hd);x.drawImage(img,0,ih-B,iw,B,X,Y+H2-bD,W2,bD)}
/* the backing round a photo shown whole: its outermost rows and columns stretched out to the screen edges */
function padBg(x,im,X,Y,W2,H2,q){const iw=im.width,ih=im.height,e=3;x.save();x.fillStyle='#b4b3b6';x.fillRect(X,Y,W2,H2);
 if(q.x>0)x.drawImage(im,0,0,e,ih,X,Y+q.y,q.x+1,q.h);if(q.x+q.w<W2)x.drawImage(im,iw-e,0,e,ih,X+q.x+q.w-1,Y+q.y,W2-q.x-q.w+1,q.h);
 if(q.y>0)x.drawImage(im,0,0,iw,e,X+q.x,Y,q.w,q.y+1);if(q.y+q.h<H2)x.drawImage(im,0,ih-e,iw,e,X+q.x,Y+q.y+q.h-1,q.w,H2-q.y-q.h+1)
 x.restore()}
function drawPhoto(x,im,X,Y,W2,H2,id){const q=photoRect(id,im,W2,H2);if(q.pad){padBg(x,im,X,Y,W2,H2,q);x.drawImage(im,X+q.x,Y+q.y,q.w,q.h);return}if(q.split){drawSplit(x,im,X,Y,W2,H2,q.split);return}if(q.nine){drawNine(x,im,X,Y,W2,H2,q.nine);return}if(q.fit){fitWall(x,X,Y,W2,H2);x.drawImage(im,X+q.x,Y+q.y,q.w,q.h);return}x.drawImage(im,X+q.x,Y+q.y,q.w,q.h);if(q.y+q.h<H2){/* run the bottom edge on down cleanly */const sh=im.height*.06;x.drawImage(im,0,im.height-sh,im.width,sh,X+q.x,Y+q.y+q.h-1,q.w,H2-(q.y+q.h)+2)}}
function stairsRailGeom(){
 const im=PHI.stairs;
 if(im&&W&&H){
  const q=photoRect('stairs',im,W,H),w=q.w,h=q.h,ox=q.x,oy=q.y;
  /* dropped a little below the photo's own line, to leave room to write above it */const dy=W>H?0:Math.max(0,Math.min(h*.075,H*.83-(oy+h*(452/598)))),x0=ox,y0=oy+h*(229/598)+dy,x1=ox+w*(372/452),y1=oy+h*(452/598)+dy,x2=ox+w*(400/452),y2=oy+h*(454/598)+dy;
  const sl=(y1-y0)/Math.max(1,x1-x0),yc=y0+sl*(W/2-x0),rh=Math.max(9,Math.min(16,Math.min(W,H)*0.026));
  return {y:yc,h:rh,sl,x0,y0,x1,y1,x2,y2,w,h_im:h,ox,oy,photo:1};
 }
 const base=ldgY!=null&&ldgY>H*.45&&ldgY<H-20?ldgY:Math.round(H-Math.max(56,H*.07));
 return {y:Math.round(base-Math.min(70,H*.07)),h:11,sl:.42,photo:0};
}
/* Concrete stair treads in the bottom-left of the subway stairwell photo (normalized u0,u1,vTop,vFront) */
/* SUBWAY STAIR TREADS, measured off the photo (u = across, v = down, as fractions of the photo). Each tread meets the
   wall along a short level back edge [u0..u1] at height v; the tread itself runs out toward the camera, which in the
   picture is down-and-left (TREAD_SK = dx/dy along it). Everything below a tread's back edge is tread, not wall. */
const STAIR_STEPS=[[0,.107,.703],[.107,.229,.757],[.229,.345,.811],[.345,.463,.865],[.463,.588,.920],[.588,.708,.974]],TREAD_SK=-.37;
function stairsStepAt(x,y){const g=stairsRailGeom();if(!g.photo)return null;
 for(let i=0;i<STAIR_STEPS.length;i++){const [u0,u1,v]=STAIR_STEPS[i],x0=g.ox+g.w*u0,x1=g.ox+g.w*u1,y0=g.oy+g.h_im*v;
  if(x>=x0-1&&x<=x1+1&&y>=y0-1&&y<=y0+Math.max(10,g.h_im*.03))return {idx:i,x0,x1,y0,y1:y0+10}}
 return null}
/* the plain wall (no ink) read back from the GPU once and kept until the wall is redrawn: every pen lift, the buff and the
   colour check used to read it back again (each read-back stalls the GPU on a phone) */
let _bgD=null,_bgK='';let _bgWarmKey='';
<<<<<<< Updated upstream
function warmAlleyCache(){const key=(grainV||0)+'|'+bg.c.width+'x'+bg.c.height;if(_bgWarmKey===key||!bands[0]||!['night','alley','sticker'].includes(bands[0].s.id)||!bg.c.width||!bg.c.height)return;_bgWarmKey=key;const job=()=>{if(key!==((grainV||0)+'|'+bg.c.width+'x'+bg.c.height)||!bands[0]||!['night','alley','sticker'].includes(bands[0].s.id))return;if(down||performance.now()-lastUpT<350){_bgWarmKey='';return}try{bgPix(0,0,bg.c.width,bg.c.height)}catch(_){_bgWarmKey=''}};if(typeof requestIdleCallback==='function')requestIdleCallback(job);else setTimeout(job,80)}
=======
function warmAlleyCache(){const key=(grainV||0)+'|'+bg.c.width+'x'+bg.c.height;if(_bgWarmKey===key||!bands[0]||!['alley','sticker'].includes(bands[0].s.id)||!bg.c.width||!bg.c.height)return;_bgWarmKey=key;const job=()=>{if(key!==((grainV||0)+'|'+bg.c.width+'x'+bg.c.height)||!bands[0]||!['alley','sticker'].includes(bands[0].s.id))return;if(down||performance.now()-lastUpT<350){_bgWarmKey='';return}try{bgPix(0,0,bg.c.width,bg.c.height)}catch(_){_bgWarmKey=''}};if(typeof requestIdleCallback==='function')requestIdleCallback(job);else setTimeout(job,80)}
>>>>>>> Stashed changes

function bgPix(X,Y,w,h){const Wc=bg.c.width,Hc=bg.c.height;if(X<0||Y<0||X+w>Wc||Y+h>Hc)return bg.x.getImageData(X,Y,w,h).data;const k=(grainV||0)+'|'+Wc+'x'+Hc;if(_bgK!==k||!_bgD){_bgD=null;_bgD=bg.x.getImageData(0,0,Wc,Hc).data;_bgK=k}
 if(X===0&&Y===0&&w===Wc&&h===Hc)return _bgD;const o=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++){const s=((Y+y)*Wc+X)*4;o.set(_bgD.subarray(s,s+w*4),y*w*4)}return o}
/* panel seam on the scanned box walls: the groove is a real gap between two sheets of steel, so paint can't bridge it.
   The groove strip of the photo is copied to its own layer and drawn back over the ink in compose(), which splits the tag */
let seamC=null,seamOn=false,seamX=0,seamY=0;
/* FOREGROUND COVER (the tube seats): the part of the photo below coverV stands in front of the wall. It is copied to its own strip
   and drawn over the ink, so nothing can be painted on it, and runs stop when they reach its top edge (coverYc). */
let coverC=null,coverOn=false,coverYd=0,coverYc=1e9,coverArr=null,coverAW=0,coverAH=0,coverTiles=null;
/* a wall can also carry a MASK of what stands in front of the glass or panel (a shop window's timber frame): the photo is cut by it
   into the cover layer, and runs stop where they meet it */
const MSRC={reddoor:'@@DATAURI:image/png:red-door-obstacles.png@@',reddoorL:'@@DATAURI:image/png:red-door-landscape-obstacles.png@@'/* lamp, conduit, the 4, meter and pipes, intercom, key box, hydrant inlet, lock, latch, hinges, window sill and pavement */,sticker:'@@DATAURI:image/png:mask-sticker.png@@',stickerL:'@@DATAURI:image/png:mask-sticker-l.png@@'/* everything but the stickers: the gaps between them and the sheet round them */,shopL:'@@DATAURI:image/png:mask-shop-l.png@@'/* white window frame, drain pipes, the plant and its planter */,rbox:'@@DATAURI:image/png:mask-rbox.png@@'/* the ledge along the top */,shop:'@@DATAURI:image/png:mask-shop.png@@',tube:'@@DATAURI:image/png:tube-phone-mask.png@@'/* seats + the cut-off window glass */,gbox:'@@DATAURI:image/png:mask-gbox.png@@',gboxL:'@@DATAURI:image/png:mask-gbox-l.png@@'/* lid, bottom rail, outside the box, the door handle */,tmap:'@@DATAURI:image/png:mask-tmap.png@@',tmapL:'@@DATAURI:image/png:mask-tmap-l.png@@'/* the steel frame */,unit:'@@DATAURI:image/png:mask-unit.png@@',unitL:'@@DATAURI:image/png:mask-unit-l.png@@'/* the ledge along the top and the rail along the bottom */},MIM={};
Object.assign(MSRC,{van:'@@DATAURI:image/png:mask-van.png@@',vanL:'@@DATAURI:image/png:mask-van-l.png@@'}/* only the white shutter, or the white side panel, takes ink: the frame, rails, yellow bar, trim, lights and road stand in front (tools/walls/vanphoto.py) */);
Object.assign(MSRC,{tunnel:'@@DATAURI:image/png:mask-tunnel.png@@',tunnelL:'@@DATAURI:image/png:mask-tunnel-l.png@@'}/* the green tiles and the blue course take ink; ceiling, lamps and floor do not */);
/* a surface can carry a second, landscape photo (and mask) under id+'L': used whenever the wall is wider than it is tall (iPad, desktop, a phone on its side) */
function phFor(id){const l=PHI[id+'L'];return l&&W>H?l:PHI[id]}
function mkFor(id){
 if(id==='night'&&!MIM.night){
  const c=document.createElement('canvas');c.width=471;c.height=836;
  const m=c.getContext('2d');m.scale(c.width/941,c.height/1672);
  m.fillRect(0,0,941,126);m.fillRect(0,1528,941,144);
  MIM.night=c
 }
 return PHI[id+'L']&&W>H?MIM[id+'L']:MIM[id]}
for(const id in MSRC){const im=new Image();im.onload=()=>{MIM[id]=im;try{if(bands&&bands[0]&&(bands[0].s.id===id||bands[0].s.id+'L'===id)){renderBg();dirty=true}}catch(_){}};artSrc743(id,im,MSRC[id])}
// Source photo coordinates. Cache visible fittings at layout time.
// Each entry is left, top, right, bottom, corner radius in the original photo.
const fittings173={
 gbox:[[367,747,529,787,6],[465,795,500,829,2],[504,827,541,910,6],[516,869,529,973,5],
 [0,194,87,229,5],[809,194,900,229,5],[0,1415,87,1449,5],[809,1415,900,1449,5]],
 gboxL:[[737,527,870,561,5],[818,566,847,591,2],[850,589,881,655,5],[859,624,871,700,4],
 [72,182,154,212,4],[1453,185,1536,212,4],[73,962,155,990,5],[1452,962,1536,990,4]],
 rbox:[[881,756,900,776,9],[913,718,930,809,3],[889,256,940,318,9],[922,311,976,375,8],[889,1181,941,1241,8],[922,1237,977,1301,9]],
 reddoor:[[632,882,712,923,4],[640,934,709,1084,6],[645,841,670,868,12],
 [257,492,269,557,4],[257,921,269,989,4],[255,1368,268,1449,4]],
 reddoorL:[[1067,582,1139,611,3],[1076,618,1136,718,4],[1079,554,1100,572,8],
 [688,314,697,360,3],[688,608,697,656,3],[686,893,698,945,3]]
};
let hardware173=[],cabinetSocket515=null;
// Cabinet photo coordinates: recess, latch barrel, then both hinge leaves.
// Leave the dark gap between the hinge knuckles outside both faces.
const cabinetFaces515=[
 [871,714,914,817,6,'recess'],[917,720,929,804,2.7,'barrel'],
 [886,256,942,314,8,'hinge'],[921,319,975,373,7,'hinge'],
 [887,1180,943,1237,8,'hinge'],[921,1243,976,1300,8,'hinge'],
 [946,521,965,541,9,'bolt']
];
function mapCabinet515(b,im,q,g){
 const sx=q.w/im.width,sy=q.h/im.height,X=b.x+q.x,Y=b.y+q.y;
 const slot=cabinetSocket515={x:X+889.6*sx,y:Y+764.1*sy,rx:3.8*sx,ry:7.4*sy};
 slot.notches=[[913.4,723,917.5,806],[920,314,943,318],[919.5,1238,944,1242]].map(([l,t,r,b])=>[X+l*sx,Y+t*sy,X+r*sx,Y+b*sy]);
 const seam=seamOn?seamC?.getContext('2d'):null;
 seam?.save();if(seam)seam.globalCompositeOperation='destination-out';
 for(const [l,t,r,bot,rad,kind] of cabinetFaces515){
  const a=X+l*sx,z=X+r*sx,y=Y+t*sy,v=Y+bot*sy,k=Math.min(rad*Math.min(sx,sy),(z-a)/2,(v-y)/2);
  if(z<0||a>W||v<0||y>H)continue;
  const h={a,z,y,v,k,cabinet515:kind,front207:false,catchRun:kind!=='bolt'};
  hardware173.push(h);
  const path=x=>{x.beginPath();if(x.roundRect)x.roundRect(a,y,z-a,v-y,k);else x.rect(a,y,z-a,v-y)};
  // The photographed gap runs behind the hinge knuckles, not over them.
  if(seam){path(seam);seam.fill()}
  g.save();path(g);g.clip();g.globalAlpha=kind==='recess'?.16:kind==='barrel'?.13:.12;
  g.drawImage(im,X,Y,q.w,q.h);g.restore()
 }
 seam?.restore();
 g.save();g.beginPath();g.ellipse(slot.x,slot.y,slot.rx,slot.ry,0,0,TAU);
 for(const [l,t,r,b] of slot.notches)g.rect(l,t,r-l,b-t);
 g.clip();
 g.drawImage(im,X,Y,q.w,q.h);g.restore();
}
function socketHit515(x,y){
 const q=cabinetSocket515;
 return !!q&&(((x-q.x)/q.rx)**2+((y-q.y)/q.ry)**2<=1||q.notches.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b));
}
function cabinetNib515(s,x,y,spd,pr,soft){
 if(s.id!=='rbox'||!cabinetSocket515)return 1;
 for(const h of hardware173){
  if(!h.cabinet515||!fittingContains180(h,x,y))continue;
  const dist=Math.min(x-h.a,h.z-x,y-h.y,h.v-y);
  const lip=1-clamp(dist/Math.min(2.8,(h.z-h.a)*.20));
  return 1-(.024+.082*lip)*(soft?.54:1)*(.58+.42*clamp(spd/2))*(1-.40*pr)
 }
 return 1
}
function cabinetFinish515(){
 if(demo||stroke?.s?.id!=='rbox'||!cabinetSocket515)return;
 const D=dpr,g=stk.x,soft=pen.squeeze&&!pen.metal,pr=stroke.pmax??.5;
 for(const h of hardware173){
  if(!h.cabinet515)continue;
  const X=Math.max(0,Math.floor(Math.max(h.a,stroke.x0-3)*D)),Y=Math.max(0,Math.floor(Math.max(h.y,stroke.y0-3)*D)),
   w=Math.min(stk.c.width,Math.ceil(Math.min(h.z,stroke.x1+3)*D))-X,
   l=Math.min(stk.c.height,Math.ceil(Math.min(h.v,stroke.y1+3)*D))-Y;
  if(w<1||l<1)continue;
  const ink=g.getImageData(X,Y,w,l),data=ink.data;
  for(let j=0;j<l;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4+3;if(!data[k])continue;
   const x=(X+i+.5)/D,y=(Y+j+.5)/D;
   if(!fittingContains180(h,x,y))continue;
   if(socketHit515(x,y)){data[k]=0;continue}
   const edge=Math.min(x-h.a,h.z-x,y-h.y,h.v-y),
    margin=Math.min(3.4,Math.max(1,(h.z-h.a)*.23)),u=clamp(edge/margin),lip=1-u*u*(3-2*u);
   // Felt partly bridges the inner corners; foam conforms further.
   const loss=(h.cabinet515==='recess'?.13+.26*lip:h.cabinet515==='barrel'?.045+.16*lip:.035+.25*lip)
     *(soft?.57:1)*(1-.42*clamp(pr));
   data[k]*=1-loss;
  }
  g.putImageData(ink,X,Y)
 }
}
function map173(b,im,q,g){
 if(b.s.id==='rbox'&&!q.split&&!q.nine){mapCabinet515(b,im,q,g);return}
 const list=fittings173[b.s.id+(im.width>im.height?'L':'')];
 if(!list||q.split||q.nine)return;
 const sx=q.w/im.width,sy=q.h/im.height,X=b.x+q.x,Y=b.y+q.y;
 g.save();g.beginPath();
 for(let idx=0;idx<list.length;idx++){
  const [l,t,r,bot,rad]=list[idx];
  const a=X+l*sx,z=X+r*sx,y=Y+t*sy,v=Y+bot*sy;
  if(z<0||a>W||v<0||y>H)continue;
  const k=Math.min(rad*Math.min(sx,sy),(z-a)/2,(v-y)/2);
  // Only the horizontal sliding bolt has a low lip. The pull/backplate drain normally.
  const lip213=b.s.id==='reddoor'&&idx===0?{left:a+(r-l)*sx*.028,right:z-(r-l)*sx*.028}:null;
  // The Green Box has a flat strap, a raised padlock eye, and a separate lock body.
  const green214=b.s.id==='gbox'&&idx<=1?{
   left:a+(idx===0?4:3)*sx,right:z-(idx===0?4:3)*sx,
   eye:idx===0?X+(im.width>im.height?830:482)*sx:null,
   inner:idx===0?X+(im.width>im.height?809:455)*sx:null,
   rise:(idx===0?3.5:2.5)*sy
  }:null;
  hardware173.push({a,z,y,v,k,lip213,green214,front207:b.s.id==='reddoor'&&idx<3,catchRun:idx<(b.s.id==='gbox'?4:b.s.id==='rbox'?2:3)});
  if(g.roundRect)g.roundRect(a,y,z-a,v-y,k);else g.rect(a,y,z-a,v-y)
 }
 if(hardware173.length){g.clip();g.drawImage(im,X,Y,q.w,q.h)}
 g.restore()
}
function hard173(x,y){
 for(const h of hardware173){
  if(x<h.a||x>h.z||y<h.y||y>h.v)continue;
  const dx=Math.max(h.a+h.k-x,x-h.z+h.k,0),dy=Math.max(h.y+h.k-y,y-h.v+h.k,0);
  if(dx*dx+dy*dy<=h.k*h.k)return true
 }
 return false
}
// A thin meniscus on the contact side, limited to the length of the edge.
function edge173(g,x,y,r,load,run=false,wet=null,id=0){
 if(!hardware173.length||r<.45||load<.12||hard173(x,y))return;
 for(const h of hardware173){
  const cx=clamp(x,h.a,h.z),cy=clamp(y,h.y,h.v),dx=x-cx,dy=y-cy;
  if(Math.abs(dx)>r+.4||Math.abs(dy)>r+.4||dx&&dy)continue;
  const horizontal=dy!==0,dist=Math.abs(dx||dy);
  if(!dist||run&&dy>0)continue;
  const strength=clamp(1-dist/(r+.6))*clamp(load);
  const half=Math.min((horizontal?h.z-h.a:h.v-h.y)*.46,r*(run?1: .8)+strength*(run?5:3));
  if(half<.6||strength<.03)continue;
  const wide=.42+strength*(run?1.25:.98);
  const xx=horizontal?clamp(cx,h.a+half,h.z-half):cx+Math.sign(dx)*wide*.46;
  const yy=horizontal?cy+Math.sign(dy)*wide*.46:clamp(cy,h.y+half,h.v-half);
  const draw=c=>{c.beginPath();c.ellipse(xx,yy,horizontal?half:wide,horizontal?wide:half,0,0,TAU);c.fill()};
  g.save();g.globalAlpha*=.65+.32*strength;draw(g);g.restore();
  if(run)for(const c of [wet,idm.x])if(c){c.save();c.fillStyle=c===wet?'#fff':'rgb('+id*20+',0,0)';draw(c);c.restore()}
  break
 }
}

// Only the dark open mouths beneath the Green Box louvers, traced in the two
// original photos. The raised faces and the penumbra below remain paintable.
// Keep these out of the downsampled coverArr; thin voids need precise contact
// without treating the adjacent painted lip as an obstacle.
const GBOX_VENT_OPENINGS={
 gbox:[[182,145,201,144,220,144,239,144,258,145,258,148,239,149,220,148,201,149,182,148],[182,167,201,168,220,168,239,168,258,169,258,171,239,172,220,172,201,172,182,172],[182,191,201,191,220,191,239,191,258,191,258,194,239,195,220,195,201,195,182,195],[182,214,201,214,220,214,239,214,258,215,258,218,239,218,220,218,201,218,182,218],[638,146,657,145,676,145,695,145,714,145,714,149,695,150,676,150,657,150,638,150],[638,169,657,169,676,169,695,168,714,169,714,172,695,173,676,173,657,173,638,173],[638,193,657,193,676,192,695,192,714,192,714,196,695,196,676,196,657,197,638,197],[638,216,657,215,676,216,695,216,714,215,714,220,695,219,676,220,657,219,638,219],[183,1442,203,1442,222,1442,242,1442,262,1442,262,1444,242,1447,222,1447,203,1447,183,1447],[183,1466,203,1466,222,1466,242,1466,262,1465,262,1467,242,1469,222,1470,203,1470,183,1469],[183,1489,203,1489,222,1489,242,1489,262,1488,262,1491,242,1494,222,1493,203,1493,183,1493],[183,1511,203,1512,222,1512,242,1512,262,1511,262,1514,242,1516,222,1516,203,1516,183,1516],[636,1442,656,1442,676,1442,695,1442,715,1441,715,1444,695,1447,676,1446,656,1447,636,1446],[636,1465,656,1466,676,1466,695,1466,715,1464,715,1468,695,1469,676,1471,656,1470,636,1470],[636,1489,656,1489,676,1489,695,1489,715,1488,715,1490,695,1493,676,1493,656,1494,636,1493],[636,1511,656,1512,676,1512,695,1512,715,1511,715,1513,695,1519,676,1516,656,1517,636,1515]],
 gboxL:[[410,148,425,148,440,148,455,148,470,148,470,150,455,151,440,151,425,151,410,150],[410,165,425,165,440,166,455,165,470,166,470,168,455,168,440,168,425,168,410,168],[410,183,425,183,440,183,455,183,470,183,470,185,455,186,440,186,425,186,410,185],[410,200,425,200,440,200,455,200,470,201,470,203,455,203,440,203,425,203,410,203],[1137,149,1152,149,1167,149,1182,149,1197,149,1197,151,1182,152,1167,152,1152,152,1137,152],[1137,166,1152,166,1167,166,1182,166,1197,166,1197,169,1182,169,1167,169,1152,169,1137,169],[1137,184,1152,184,1167,184,1182,184,1197,184,1197,186,1182,186,1167,186,1152,186,1137,187],[1137,201,1152,201,1167,201,1182,201,1197,201,1197,204,1182,204,1167,204,1152,204,1137,204],[410,984,425,984,440,984,456,984,471,984,471,986,456,987,440,987,425,987,410,987],[410,1002,425,1002,440,1002,456,1002,471,1002,471,1003,456,1004,440,1005,425,1004,410,1004],[410,1019,425,1019,440,1019,456,1019,471,1019,471,1021,456,1022,440,1021,425,1021,410,1021],[410,1036,425,1037,440,1036,456,1036,471,1036,471,1038,456,1039,440,1039,425,1039,410,1038],[1137,985,1152,985,1167,985,1182,985,1197,984,1197,987,1182,988,1167,988,1152,988,1137,987],[1137,1002,1152,1002,1167,1002,1182,1002,1197,1002,1197,1003,1182,1004,1167,1005,1152,1005,1137,1005],[1137,1019,1152,1020,1167,1020,1182,1019,1197,1019,1197,1021,1182,1022,1167,1022,1152,1022,1137,1022],[1137,1037,1152,1037,1167,1037,1182,1037,1197,1037,1197,1039,1182,1040,1167,1039,1152,1039,1137,1039]]};
let gboxVentSlots=[];
function mapGboxVents(b,im,q,g){
 if(b.s.id!=='gbox'||q.split||q.nine)return;
 const list=GBOX_VENT_OPENINGS[im.width>im.height?'gboxL':'gbox'],sx=q.w/im.width,sy=q.h/im.height,X=b.x+q.x,Y=b.y+q.y;
 g.save();g.beginPath();
 for(const path of list){
  const v=path.map((n,i)=>(i%2?Y:X)+n*(i%2?sy:sx)),xs=v.filter((_,i)=>!(i%2)),ys=v.filter((_,i)=>i%2);
  const a=Math.min(...xs),z=Math.max(...xs),t=Math.min(...ys),bot=Math.max(...ys);
  if(z<0||a>W||bot<0||t>H)continue;
  gboxVentSlots.push({a,z,t,bot,v});
  g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath()
 }
 if(gboxVentSlots.length){g.clip();g.drawImage(im,X,Y,q.w,q.h)}
 g.restore()
}
function gboxVentHit(x,y){
 for(const {a,z,t,bot,v} of gboxVentSlots){
  if(x<a||x>z||y<t||y>bot)continue;
  let inHole=false;
  for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
   const yi=v[i+1],yj=v[j+1];
   if((yi>y)!==(yj>y)&&x<(v[j]-v[i])*(y-yi)/(yj-yi)+v[i])inHole=!inHole
  }
  if(inHole)return true
 }
 return false
}
function coverHit(x,y){if(!coverOn)return false;if(gboxVentHit(x,y))return true;if(cabinetSocket515){if(socketHit515(x,y))return true;if(hard173(x,y))return false}else if(hardware173.length&&hard173(x,y))return true;if(coverArr){const i=Math.floor(y/4),j=Math.floor(x/4);if(i<0||j<0||i>=coverAH||j>=coverAW)return false;return coverArr[i*coverAW+j]>110}return y>coverYc-1}
/* V73: preserve every nontransparent foreground pixel, but avoid compositing empty tiles on Alley steel. */
function cacheCoverTiles(sticker=false){coverTiles=null;try{const w=coverC.width,h=coverC.height;if(w*h>8000000)return;const a=coverC.getContext('2d').getImageData(0,0,w,h).data,T=sticker?32:128,cols=Math.ceil(w/T),rows=Math.ceil(h/T),hit=new Uint8Array(cols*rows);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3])hit[Math.floor(y/T)*cols+Math.floor(x/T)]=1;const out=[];let area=0;for(let y=0;y<rows;y++)for(let x=0;x<cols;){if(!hit[y*cols+x]){x++;continue}const start=x;while(x<cols&&hit[y*cols+x])x++;const r=[start*T,y*T,Math.min(w,x*T)-start*T,Math.min(T,h-y*T)];area+=r[2]*r[3];const prev=out.find(q=>q[0]===r[0]&&q[2]===r[2]&&q[1]+q[3]===r[1]);if(prev)prev[3]+=r[3];else out.push(r)}if(out.length<=(sticker?96:48)&&area<w*h*.8)coverTiles=out}catch(_){coverTiles=null}}
<<<<<<< Updated upstream
function drawCoverFrame(x){if(coverTiles&&coverTiles.night145){for(const t of coverTiles.night145)x.drawImage(t.c,t.x,t.y);return}if(coverTiles){for(const r of coverTiles)x.drawImage(coverC,r[0],r[1],r[2],r[3],r[0],r[1]+coverYd,r[2],r[3])}else x.drawImage(coverC,0,coverYd)}
=======
function drawCoverFrame(x){if(coverTiles){for(const r of coverTiles)x.drawImage(coverC,r[0],r[1],r[2],r[3],r[0],r[1]+coverYd,r[2],r[3])}else x.drawImage(coverC,0,coverYd)}
>>>>>>> Stashed changes
/* V122: sticker backing is an explicit photo overlay with real paper holes.
   Do not rely on inverse clipping of an image rectangle (especially after aspect changes). */
const V122STICKER={phone:[[.0775,.01,.9193,.3307],[.0755,.3342,.9212,.6567],[.0736,.661,.9225,.9865]],land:[[.0059,.0045,.3263,.3277],[.3387,.0045,.6599,.3277],[.6727,.0045,.9948,.3277],[.0055,.3362,.3263,.6609],[.3387,.3357,.6599,.6609],[.673,.3362,.9948,.6614],[.0055,.6693,.3263,.993],[.3387,.6693,.6599,.993],[.673,.6693,.9948,.993]]};
function v122StickerHoles(tx,q,b,im,mk){
 const X=b.x+q.x,Y=b.y+q.y,boxes=im.width>im.height?V122STICKER.land:V122STICKER.phone;
 if(mk&&mk.width===im.width&&mk.height===im.height){
  tx.fillStyle='#000';tx.fillRect(X,Y,q.w,q.h);
  tx.globalCompositeOperation='destination-out';tx.drawImage(mk,X,Y,q.w,q.h);tx.globalCompositeOperation='source-over';
  return;
 }
 // In the brief interval before the embedded mask loads, preserve gaps with inset paper bounds.
 tx.fillStyle='#000';for(const [a,c,e,f] of boxes){const x=X+a*q.w+1,y=Y+c*q.h+1,w=(e-a)*q.w-2,h=(f-c)*q.h-2;if(w<=0||h<=0)continue;
  tx.beginPath();if(tx.roundRect)tx.roundRect(x,y,w,h,Math.min(3,w*.04,h*.04));else tx.rect(x,y,w,h);tx.fill()}
}
function v122BuildStickerCover(b,im,mk){
 const q=photoRect(b.s.id,im,b.w,b.h),w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));
 coverYd=0;coverYc=1e9;coverTiles=null;coverArr=null;
 if(!coverC)coverC=document.createElement('canvas');coverC.width=w;coverC.height=h;
 const x=coverC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);drawPhoto(x,im,b.x,b.y,b.w,b.h,b.s.id);
 const t=document.createElement('canvas');t.width=w;t.height=h;const tx=t.getContext('2d');tx.setTransform(dpr,0,0,dpr,0,0);
 try{v122StickerHoles(tx,q,b,im,mk);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.drawImage(t,0,0);x.globalCompositeOperation='source-over';}
 finally{t.width=t.height=1;}
 // Cache a small collision map only once per photo/orientation, not on each stroke.
 try{coverAW=Math.ceil(W/4);coverAH=Math.ceil(H/4);const c=document.createElement('canvas');c.width=coverAW;c.height=coverAH;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(coverC,0,0,coverAW,coverAH);const a=g.getImageData(0,0,coverAW,coverAH).data;coverArr=new Uint8Array(coverAW*coverAH);for(let i=0;i<coverArr.length;i++)coverArr[i]=a[i*4+3];c.width=c.height=1}catch(_){coverArr=null}
 coverOn=true;
}
<<<<<<< Updated upstream
// Restore the original joint pixels at display resolution. Never mark a thin gap
// as a solid obstruction in the coarse run collision grid.
function boardGaps174(b,im,q){
 const X=(b.x+q.x)*dpr,Y=(b.y+q.y)*dpr,w=q.w*dpr,h=q.h*dpr;
 const list=[];
 for(const [u,v,start] of [[95.6,99.2,126],[849.5,848.6,248]]){
  const x0=X+u*w/941,x1=X+v*w/941,yt=Y+start*h/1672,yb=Y+1528*h/1672;
  const r=Math.max(.9,2.5*w/941);
  const x=Math.max(0,Math.floor(Math.min(x0,x1)-r-1)),y=Math.max(0,Math.floor(yt));
  const right=Math.min(coverC.width,Math.ceil(Math.max(x0,x1)+r+1)),end=Math.min(coverC.height,Math.ceil(yb));
  if(right<=x||end<=y)continue;
  const c=document.createElement('canvas');c.width=right-x;c.height=end-y;
  const g=c.getContext('2d');g.drawImage(im,X-x,Y-y,w,h);
  const slope=(x1-x0)/(yb-yt),grad=g.createLinearGradient(x0-x-r,yt-y,x0-x+r,yt-y-2*r*slope);
  for(const [t,a] of [[0,0],[.16,.28],[.29,.94],[.5,1],[.71,.94],[.84,.28],[1,0]])grad.addColorStop(t,'rgba(0,0,0,'+a+')');
  g.globalCompositeOperation='destination-in';g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);
  list.push({x,y,c})
 }
 return list
}
function buildCoverMask(b,im,mk){hardware173=[];gboxVentSlots=[];const s=b.s,q=photoRect(s.id,im,b.w,b.h);coverYd=0;coverYc=1e9;if(!coverC)coverC=document.createElement('canvas');coverC.width=Math.round(W*dpr);coverC.height=Math.round(H*dpr);const x=coverC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);drawPhoto(x,im,b.x,b.y,b.w,b.h,s.id);if(q.nine){/* the frame is everything outside the inner map */const f=q.nine.px;x.globalCompositeOperation='destination-out';x.fillRect(b.x+f,b.y+f,b.w-2*f,b.h-2*f)}else if(q.split){const t=document.createElement('canvas');t.width=coverC.width;t.height=coverC.height;const tx=t.getContext('2d');tx.setTransform(dpr,0,0,dpr,0,0);drawSplit(tx,mk,b.x,b.y,b.w,b.h,q.split);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(t,0,0);x.setTransform(dpr,0,0,dpr,0,0)}else{x.globalCompositeOperation='destination-in';x.drawImage(mk,b.x+q.x,b.y+q.y,q.w,q.h)}x.globalCompositeOperation='source-over';if(q.fit||q.pad){x.save();x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.rect(b.x+q.x+q.w,b.y+q.y,-q.w,q.h);x.clip('evenodd');if(q.pad)padBg(x,im,b.x,b.y,b.w,b.h,q);else fitWall(x,b.x,b.y,b.w,b.h);x.restore()}
 // iPad extends the hoarding rails into both side panels. Preserve the
 // original central mask; add matching protection only on the extended sides.
 if(s.id==='night'){
  const X=b.x+q.x,Y=b.y+q.y;
  _notice230={x0:X+715/941*q.w,x1:X+910/941*q.w,y0:Y+133/1672*q.h,y1:Y+248/1672*q.h};
 }
 const nightRails=s.id==='night'&&q.ipadFullWall&&q.x>.5;
 if(nightRails){
  x.save();x.beginPath();x.rect(b.x,b.y,q.x,b.h);x.rect(b.x+q.x+q.w,b.y,q.x,b.h);x.clip();
  x.beginPath();x.rect(b.x,b.y+q.y,b.w,q.h*126/1672);
  x.rect(b.x,b.y+q.y+q.h*1528/1672,b.w,q.h*144/1672);x.clip();
  drawPhoto(x,im,b.x,b.y,b.w,b.h,s.id);x.restore()
 }
 map173(b,im,q,x);
 try{coverAW=Math.ceil(W/4);coverAH=Math.ceil(H/4);const t=document.createElement('canvas');t.width=coverAW;t.height=coverAH;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(coverC,0,0,coverAW,coverAH);const d=tx.getImageData(0,0,coverAW,coverAH).data;coverArr=new Uint8Array(coverAW*coverAH);for(let i=0;i<coverArr.length;i++)coverArr[i]=d[i*4+3]}catch(_){coverArr=null}mapGboxVents(b,im,q,x);coverOn=true;if(s.id==='night'){
 const box=(u,v,w,h,full=false)=>{
  const x0=Math.max(0,Math.floor((full?b.x:b.x+q.x+q.w*u/941)*dpr)-2),y0=Math.max(0,Math.floor((b.y+q.y+q.h*v/1672)*dpr)-2);
  const x1=Math.min(coverC.width,Math.ceil((full?b.x+b.w:b.x+q.x+q.w*(u+w)/941)*dpr)+2),y1=Math.min(coverC.height,Math.ceil((b.y+q.y+q.h*(v+h)/1672)*dpr)+2);
  return [x0,y0,x1-x0,y1-y0]
 };
 coverTiles=[box(0,0,941,126,nightRails),box(0,1528,941,144,nightRails)].filter(r=>r[2]>0&&r[3]>0);
 coverTiles.night145=coverTiles.map(([x,y,w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(coverC,-x,-y);return {c,x,y}})
 coverTiles.night145.push(...boardGaps174(b,im,q))
 }else if(s.id==='alley'||s.id==='sticker')cacheCoverTiles(s.id==='sticker')}
=======
function buildCoverMask(b,im,mk){const s=b.s,q=photoRect(s.id,im,b.w,b.h);coverYd=0;coverYc=1e9;if(!coverC)coverC=document.createElement('canvas');coverC.width=Math.round(W*dpr);coverC.height=Math.round(H*dpr);const x=coverC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);drawPhoto(x,im,b.x,b.y,b.w,b.h,s.id);if(q.nine){/* the frame is everything outside the inner map */const f=q.nine.px;x.globalCompositeOperation='destination-out';x.fillRect(b.x+f,b.y+f,b.w-2*f,b.h-2*f)}else if(q.split){const t=document.createElement('canvas');t.width=coverC.width;t.height=coverC.height;const tx=t.getContext('2d');tx.setTransform(dpr,0,0,dpr,0,0);drawSplit(tx,mk,b.x,b.y,b.w,b.h,q.split);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(t,0,0);x.setTransform(dpr,0,0,dpr,0,0)}else{x.globalCompositeOperation='destination-in';x.drawImage(mk,b.x+q.x,b.y+q.y,q.w,q.h)}x.globalCompositeOperation='source-over';if(q.fit||q.pad){x.save();x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.rect(b.x+q.x+q.w,b.y+q.y,-q.w,q.h);x.clip('evenodd');if(q.pad)padBg(x,im,b.x,b.y,b.w,b.h,q);else fitWall(x,b.x,b.y,b.w,b.h);x.restore()}
 try{coverAW=Math.ceil(W/4);coverAH=Math.ceil(H/4);const t=document.createElement('canvas');t.width=coverAW;t.height=coverAH;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(coverC,0,0,coverAW,coverAH);const d=tx.getImageData(0,0,coverAW,coverAH).data;coverArr=new Uint8Array(coverAW*coverAH);for(let i=0;i<coverArr.length;i++)coverArr[i]=d[i*4+3]}catch(_){coverArr=null}coverOn=true;if(s.id==='alley'||s.id==='sticker')cacheCoverTiles(s.id==='sticker')}
>>>>>>> Stashed changes
function buildCover(b,im){const s=b.s,q=photoRect(s.id,im,b.w,b.h),yc=Math.max(b.y,b.y+q.y+q.h*s.coverV);coverYc=yc;coverYd=Math.floor(yc*dpr);if(!coverC)coverC=document.createElement('canvas');coverC.width=Math.round(W*dpr);coverC.height=Math.max(1,Math.round(H*dpr)-coverYd);const x=coverC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,-coverYd);x.save();x.beginPath();x.rect(b.x,yc,b.w,b.y+b.h-yc);x.clip();drawPhoto(x,im,b.x,b.y,b.w,b.h,s.id);x.restore();coverOn=true}
function buildSeam(b,im){const s=b.s,q=photoRect(s.id,im,b.w,b.h),u0=s.seamU-s.seamW/2,u1=s.seamU+s.seamW/2,x0=b.x+q.x+q.w*u0,w=q.w*(u1-u0);
 /* only the thin groove strip is kept (not a full-screen layer), so drawing it over the ink each frame costs next to nothing */if(!seamC)seamC=document.createElement('canvas');seamX=Math.max(0,Math.floor((x0-1)*dpr));seamY=Math.max(0,Math.floor(b.y*dpr));seamC.width=Math.max(1,Math.ceil((w+2)*dpr));seamC.height=Math.max(1,Math.ceil(b.h*dpr));const x=seamC.getContext('2d');x.setTransform(dpr,0,0,dpr,-seamX,-seamY);
 x.save();x.beginPath();x.rect(x0,b.y,w,b.h);x.clip();drawPhoto(x,im,b.x,b.y,b.w,b.h,s.id);x.restore();
 /* feather the strip's sides so the paint shoulders either side of the groove blend into the letter */
 x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(x0,0,x0+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,'#000');g.addColorStop(.7,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(x0,b.y,w,b.h);x.globalCompositeOperation='source-over';seamOn=true}
/* V118: manually mapped door bevels, using source-photo coordinates and cached narrow strips. */
/* V120 — shared material response; image contrast is a conservative proxy for shallow wear, not a depth scan. */
<<<<<<< Updated upstream
const V120MAT={night:[.84,.65,.75,.82,.9],
 glass:[0,.12,.25,.35,.8],plastic:[.38,.65,.75,.65,.9],wplastic:[.08,.75,.7,.55,.95],
 passage:[.32,.13,.55,.45,.3],tunnel:[.22,.08,.5,.42,.25],gbox:[1,.85,.8,.8,1],rbox:[.65,.9,.7,.75,.9],
 unit:[.95,1,.95,.9,1.1],van:[.22,.6,.6,.55,.95],alley:[1,.32,1.15,1.1,1.05],reddoor:[.9,.85,.85,.8,1],
=======
const V120MAT={
 glass:[0,.12,.25,.35,.8],plastic:[.38,.65,.75,.65,.9],wplastic:[.08,.75,.7,.55,.95],
 door:[.83,.65,.55,.55,.85],gbox:[1,.85,.8,.8,1],rbox:[.65,.9,.7,.75,.9],
 unit:[.95,1,.95,.9,1.1],alley:[1,.32,1.15,1.1,1.05],reddoor:[.9,.85,.85,.8,1],
>>>>>>> Stashed changes
 tmap:[0,.22,.22,.23,.7],tube:[.04,.13,.15,.18,.65],shop:[0,.75,.85,.75,.85],
 tile:[.12,.13,.8,.65,.8],stairs:[.75,.17,.8,.9,1],sticker:[0,.45,.18,.15,.6]
};/* wear, UV exposure, water exposure, soiling, paint flaking */
function v120Material(s){return V120MAT[s&&s.id]||[s&&s.rough>.12?.65:.15,.55,.55,.55,.65]}
<<<<<<< Updated upstream
// V136. The solvent lifts the exposed film first. In a recess the cloth
// cannot make full contact. Preserve existing chemical and etch settings.
function stain136(s,bp,dye){
 const smooth=s.glassZone||tiled652(s.id)||s.id==='shop'||s.id==='tmap'||s.id==='glass';
 const bite=clamp((bp.bite||0)*.7+(bp.hold||0)*.3);
 return smooth?.52+.48*bite:dye?1+.24*bite+.12*clamp(s.absorb||0):.86+.14*bite
}
function scrub136(s,bm,dye,pass,wet){
 if(!bm||bm.lift<=.01)return 1;
 const sealed=s.glassZone||tiled652(s.id)||s.id==='shop'||s.id==='glass'||s.id==='tmap';
 const stain=clamp(.45*(bm.hold||0)+.35*(bm.ghost||0)+.2*(bm.bite||0));
 const clean=(sealed?.22:.08)*(1-stain)+.12*clamp(wet||0);
 return 1+clean-(dye?.27:.12)*stain*(1-.4*clamp((pass-1)/4))
}
// V137. Use actual nib construction and accumulated wear. A new nib
// automatically starts fresh, as all these inputs already reset together.
function tip137(p){
 const worn=clamp(.6*(p.fray||0)+.25*(p.round||0)+.15*(p.mush||0));
 const broad=clamp(((p.w||5)-4)/12),ch=p.tip==='chisel';
 const flex=p.dauber?1.08:p.squeeze?.94+.23*broad:p.valve?.78:.9;
 return {flex:flex*(1+.13*worn),drag:(ch?1.13:p.squeeze?.89:p.valve?1.04:1)+.16*broad+.32*worn,
   refill:p.squeeze?.28:p.valve?.17:.21,wear:ch?1.1:p.squeeze?.91:p.valve?.96:1}
}
// V138. Reuse the unpainted relief samples. Colour alone is insufficient
// evidence of corrosion. Require local contrast or a depression too.
function tooth138(r,g,b,rel,near){
 const rough=clamp((Math.abs(rel)-.11)*1.35);
 const rust=clamp((r-g-12)/52)*clamp((g-b-1)/28);
 const pit=clamp((-rel-.09)*1.5),flake=clamp((near-11)/54);
 return Math.min(1,.47*pit+.28*flake+.36*rust*rough)
}
function wall138(s){
 return !s.wet&&!s.glassZone&&(['alley','reddoor','unit','rbox','gbox','door','stairs'].includes(s.id)||(!s.flatLay&&s.rough>.12&&s.id!=='tile'))
}
function speck138(s,x,y){
 const f=v120Field;
 if(!f||!f.bite||f.id!==s.id||s.glassZone||s.wet)return 0;
 const u=Math.floor(x*f.sx),v=Math.floor(y*f.sy);
 return u>=0&&u<f.w&&v>=0&&v<f.h?f.bite[v*f.w+u]/255:0
}
function rag138(ctx,s,bm,dye,x,y,D,force){
 const f=v120Field;
 if(!f||!f.bite||f.id!==s.id||s.glassZone||s.wet||!bm)return;
 if(!f.mask){
  const c=document.createElement('canvas');c.width=f.w;c.height=f.h;
  const m=c.getContext('2d'),a=m.createImageData(f.w,f.h);
  for(let j=0;j<f.bite.length;j++)a.data[j*4+3]=f.bite[j];
  m.putImageData(a,0,0);f.mask=c
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='destination-out';
 ctx.globalAlpha=(dye?.54:.34)*(1-.32*force)*(.6+.4*clamp(bm.hold||0));
 ctx.drawImage(f.mask,x*f.sx/dpr,y*f.sy/dpr,D*f.sx/dpr,D*f.sy/dpr,0,0,D,D);ctx.restore()
}
// V139. Anchor the wet reflection to the photographed light source.
// Compute once from existing pixels, including imported scenes.
let light139=null;
function scene139(s,a,w,h){
 let total=0,X=0,Y=0,T=0;
 for(let y=1;y<h*.68;y+=5)for(let x=1;x<w;x+=5){
  const i=(y*w+x)*4,r=a[i],g=a[i+1],b=a[i+2],lum=(r*3+g*6+b)*.1;
  const v=Math.max(0,lum-145),m=v*v*(1-y/h);
  X+=m*x;Y+=m*y;T+=m*(r-b);total+=m
 }
 if(s.id==='night'){const n=lampMap145();return {id:s.id,x:n?n.x/W:.12,y:n?n.y/H:.15,warm:.98}}
 const out={id:s.id,x:.5,y:.36,warm:0};
 if(total>0){
  out.x=.5+clamp(X/total/w-.5,-.27,.27)*.68;
  out.y=.36+clamp(Y/total/h-.36,-.2,.18)*.72;
  out.warm=clamp(T/total/80,-.55,.55)
 }
 if(s.id==='reddoor'){
  const im=phFor(s.id),b=bands[0];
  if(im&&b){
   const q=photoRect(s.id,im,b.w,b.h),land=im.width>im.height;
   out.x=clamp((b.x+q.x+q.w*(land?.624:.502))/W,.08,.92);
   out.y=clamp((b.y+q.y+q.h*(land?.095:.105))/H+.075,.08,.5);
   out.warm=.87
  }
 }
 if(s.id==='wplastic')return null;
 return out
}
const neutral139={x:.5,y:.36,warm:0};
function lamp139(){return light139&&cur&&light139.id===cur.id?light139:neutral139}

// V134. Infer narrow structural relief from the unpainted surface once per layout.
// The original ink flow and surface chemistry never read the inferred field.
let field134=null;
function build134(s,a,w,h){
 if(s.flatLay||s.id==='tmap'||s.id==='sticker')return null;
 const step=Math.max(1,Math.ceil(Math.max(w,h)/440)),nx=Math.floor(w/step),ny=Math.floor(h/step);
 if(nx<24||ny<24)return null;
 const l=new Float32Array(nx*ny),d=new Float32Array(nx*ny),z=new Float32Array(nx*ny);
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  const k=4*step*(y*w+x),p=step===1?k:k+4*(w+1);
  l[y*nx+x]=.15*(a[k]+a[p])+.295*(a[k+1]+a[p+1])+.055*(a[k+2]+a[p+2])
 }
 // Seek a pair of opposite edges with a long, coherent centre. A single
 // colour boundary or a short mark cannot establish a recessed joint.
 const glass=s.id==='glass'||s.id==='shop',threshold=glass?46:17;
 const runs=[[1,nx],[nx,1],[nx+1,nx-1],[nx-1,nx+1]];
 let hits=0;
 for(let y=8;y<ny-8;y++)for(let x=8;x<nx-8;x++){
  const i=y*nx+x,v=l[i];let best=0;
  for(let n=0;n<4;n++){
   const u=runs[n][0],t=runs[n][1],r=n<2?3:2;
   const a0=v-l[i-r*u],b0=v-l[i+r*u];
   if(a0*b0<=0||Math.min(Math.abs(a0),Math.abs(b0))<threshold)continue;
   const sign=a0>0?1:-1;
   let score=0,ok=0;
   for(let j=-4;j<=4;j+=2){
    const k=i+t*j,c=l[k],q=Math.min(sign*(c-l[k-r*u]),sign*(c-l[k+r*u]));
    if(q>threshold*.64){ok++;score+=Math.min(90,q)}
   }
   if(ok<4)continue;
   const strength=clamp((score/5-threshold*.66)/49);
   if(strength>Math.abs(best))best=sign*strength
  }
  d[i]=best;if(best)hits++
 }
 if(!hits)return null;
 // Broaden a narrow seam into a rounded nib transition, preserving its sign.
 for(let y=2;y<ny-2;y++)for(let x=2;x<nx-2;x++){
  const i=y*nx+x;
  z[i]=(d[i]*4+d[i-1]+d[i+1]+d[i-nx]+d[i+nx])*.125
 }
 return {id:s.id,z,nx,ny,sx:w/(W*step),sy:h/(H*step),gain:glass?.55:s.id==='reddoor'?.38:s.id==='stairs'?.75:1}
}
function relief134(f,x,y){
 const u=x*f.sx-.5,v=y*f.sy-.5,X=Math.floor(u),Y=Math.floor(v);
 if(X<0||Y<0||X>=f.nx-1||Y>=f.ny-1)return 0;
 const i=X+Y*f.nx,j=i+f.nx,a=u-X,b=v-Y,z=f.z;
 return f.gain*((z[i]*(1-a)+z[i+1]*a)*(1-b)+(z[j]*(1-a)+z[j+1]*a)*b)
}
const planes134=[0,.10,.36,0,-1,-.78,.33,-.55,-.30];
function door134(T,x,y){
 const g=T.G,u=(x-T.ox)*T.sx,v=(y-T.oy)*T.sy;
 const r=Math.max(1,Math.round(2.2*T.sx)),i=Math.floor(v)*g.w+Math.floor(u);
 if(u<r||v<r||u>=g.w-r||v>=g.h-r)return 0;
 const m=g.lab,k=r*g.w,p=planes134;
 return ((p[m[i]]||0)*2+(p[m[i-r]]||0)+(p[m[i+r]]||0)+(p[m[i-k]]||0)+(p[m[i+k]]||0))/6
}
// Apply after pointer smoothing, before deposits, so masks, wear and drip
// origins use the same point. Keep the physical input and replay data raw.
// Boundaries in the original 1051 x 1497 photograph. Cache the cover transform.
const beds142=[139,183,317,451,585,719,852,985,1120,1258,1364,1449];
const ends142=[[38,205,372,541,709,876,1044],[92,377,665,952],[234,521,808],[94,379,666,953],[236,524,809],[94,381,668,954],[236,524,810],[95,381,669,955],[237,525,811],[220,443,664,886],[97,326,552,779,1004]];
const passageCrown502=[87,380,674,967];
const passagePhase503=[143,0,143,0,143,0,143,0,143,0,143,0];
let grid142;
function passageJointCols142(b,q,row,i){
 const X=b.x+q.x,k=q.w/1051;
 if(!q.tileModules)return row.map(u=>X+u*k);
 const pitch=i===1?143:286,step=pitch*k;
 const phase=X+(525+passagePhase503[i])*k,cols=[];
 // Snap the visible boundary to the same half-module grid as the artwork.
 for(let z=phase+Math.floor((b.x-phase)/step)*step;z<=b.x+b.w+step;z+=step)cols.push(z);
 return cols
}
function joint142(x,y){
 const b=bands[0];if(b&&b.s&&b.s.id==='tunnel')return joint652(b,x,y);
 const im=phFor('passage');
 if(!b||!im)return null;
 let g=grid142;
 if(!g||g.b!==b||g.im!==im||g.w!==b.w||g.h!==b.h||g.x!==b.x||g.y!==b.y){
  const q=photoRect('passage',im,b.w,b.h),k=q.h/1497;
  g=grid142={b,im,w:b.w,h:b.h,x:b.x,y:b.y,k,ys:beds142.map(v=>b.y+q.y+v*k),stride:q.ipadFullWall?100:10,xs:[passageCrown502,...ends142].map((r,i)=>passageJointCols142(b,q,r,i))}
 }
 let i=0;while(i<g.ys.length&&g.ys[i]<y)i++;
 const row=i,jr=i===g.ys.length||i&&y-g.ys[i-1]<g.ys[i]-y?i-1:i;
 let dx=1e6,jc=-1;
 const cols=g.xs[row];
 if(cols)for(let j=0;j<cols.length;j++)if(Math.abs(x-cols[j])<Math.abs(dx)){dx=x-cols[j];jc=row*g.stride+j}
 return {xj:x-dx,yj:g.ys[jr],dx,dy:y-g.ys[jr],jr,jc,hw:clamp(g.k*1.85,.8,2.3)}
}
function tileRun142(d,x,y,dt,now,mu){
 if(!d.em||d.soft||d.wash||d.et||d.led)return;
 const hz=Math.abs(d.gy)>=Math.abs(d.gx),a=hz?'y':'x',b=hz?'x':'y';
 const j=joint142(x,y);if(!j)return;
 const offset=hz?j.dx:j.dy,reach=j.hw+1.95+.55*d.r,fine=j.fine||1;
 const seam=hz?j.yj:j.xj,old=hz?y:x,from=hz?x:y;
 const key=hz?'h'+j.jr:'v'+j.jc;
 const pool=d.pool142;
 if(pool&&now<pool.until){
  d[pool.a]=pool.seam;d[pool.b]=pool.start+pool.slide*sm(clamp(1-(pool.until-now)/pool.ms));return
 }
 d.pool142=null;
 if(Math.abs(offset)<reach)d[b]-=offset*Math.min(.18,dt*4.8)*(1-Math.abs(offset)/reach);
 // Carry a small offset down the face instead of drawing a right angle.
 const bend=d.bend144;
 if(bend){
  const t=clamp(Math.abs(d[bend.a]-bend.seam)/bend.length);
  d[bend.b]+=bend.slide*(sm(t)-sm(bend.t));bend.t=t;
  if(t>=1)d.bend144=null
 }
 if(d.last142===key||(old-seam)*(d[a]-seam)>0||d[a]===old||d.vol<=0)return;
 d.last142=key;
 const f=clamp((seam-old)/(d[a]-old)),at=from+(d[b]-from)*f;
 // Hash the contact without consuming the marker or drip random sequence.
 const seed=at*.831+seam*.357+(d.ph||0)*13.17;
 const h=Math.sin(seed)*43758.5453,u=h-Math.floor(h);
 const m=clamp(mu,.45,2.3),drive=clamp((d.r-1.4)*.32+(d.vol-.65)*.36+(1-m)*.2,-.65,.85);
 tileGroutContact181(d,a,Math.sign(d[a]-old),j,at,m,u);
 const chance=.50*(1-.48*drive)*fine;
 if(u>=chance)return;
 const roll=u/chance,dir=Math.abs(offset)<reach?-Math.sign(offset):Math.sin(seed*7.19);
 const L=.73*clamp((3+2.2*d.r+1.3*d.vol)/Math.sqrt(m),3,11);
 const slide=dir*L*.51;
 if(roll>=.30){
  const length=4+.78*L,t=clamp(Math.abs(d[a]-seam)/length);
  d[b]+=slide*.62*sm(t);
  if(t<1)d.bend144={a,b,seam,length,slide:slide*.62,t};
  return
 }
 const travel=roll<.14,ms=clamp((88+48*m)/(1+.45*d.vol),55,190);
 d[b]=at;d[a]=seam;
 d.pool142={a,b,seam,start:at,slide:travel?slide:.09*slide,until:now+ms,ms};
 d.spd*=.32;
 d.rS=d.r;d.stk=.18;d.stl=now+ms;
}
function point134(p){
 if(demo||tool!=='draw'||!cur||cur.flatLay||cur.id==='tmap')return p;
 const x=p.x,y=p.y,id=cur.id;
 let dx=0,dy=0;
 if(id==='reddoor'){
  const T=geoT();
  if(T){const z=door134(T,x,y);dx-=z*3.25;dy+=z*4.6}
 }
 if(tiled652(id)){
  const g=joint142(x,y);if(!g)return p;
  const w=3.6+g.hw+Math.min(6,R()*.52),a=clamp(1-Math.abs(g.dx)/w),b=clamp(1-Math.abs(g.dy)/w);
  const f=(g.fine||1)<1?.16:.7/* small tiles: a hair of a wobble at each joint, or the line would shiver all along */;dx=f*(-4.9*b-.65*a);dy=f*(5.2*a+.6*b)
 }else if(id==='tile'||cur.base==='tile'){
  const g=groutAt(x,y,cur),q=clamp(1-Math.min(Math.abs(g.dx),Math.abs(g.dy))/(g.hw+2.6));
  dx+=q*.95;dy-=q*1.35
 }else if(field134&&field134.id===id){
  const z=relief134(field134,x,y);dx-=z*1.65;dy+=z*2.4
 }
 if(id==='gbox')for(const L of v120Lips){
  if(x>L.x0&&x<L.x1&&Math.abs(y-L.y)<4){dx-=1.55*(1-Math.abs(y-L.y)/4);break}
 }
 if(!dx&&!dy)return p;
 const k=Math.min(1,Math.max(.45,Math.min(W,H)/370),Math.max(.26,R()*.14));
 return {x:x+dx*k,y:y+dy*k,t:p.t}
}

let v120Field=null,v120Timer=0,v120Lips=[],v120Occlusion=[];
// Contact details are sampled in wall coordinates. No change to the run integrator.
let fasteners172=null;
function screw172(x,y,r){
 const b=bands[0];if(!b||b.s.id!=='night')return null;
 if(!fasteners172||fasteners172.b!==b||fasteners172.rev!==grainV){
  const im=phFor('night');if(!im||im.width>im.height)return null;
  const q=photoRect('night',im,b.w,b.h),heads=[];
  for(const [u,ys] of [[30.5,[101,150,202,292]],[43.5,[91,150,215,286,376,436,505,563]],[318.5,[103,164,220,290,363,430,502,565]],[331.5,[145,219,291,382,503,561]]])
   for(const v of ys)heads.push({x:b.x+q.x+u*q.w/360,y:b.y+q.y+v*q.h/640,r:clamp(q.w/160,1.4,5)});
  fasteners172={b,rev:grainV,heads}
 }
 for(const h of fasteners172.heads)if(Math.abs(x-h.x)<h.r+r&&Math.hypot(x-h.x,y-h.y)<h.r+r)return h;
 return null
}
function sill172(s,x,y,r){
 if(s.id==='reddoor'){
  const z=glassZones();if(z)for(const p of z)if(x>p[0]+r&&x<p[2]-r&&Math.abs(y-p[3])<=r)return p[3]
 }else if(s.id==='shop'){
  const b=bands[0],im=phFor('shop');if(!b||!im)return null;
  const q=photoRect('shop',im,b.w,b.h),wide=im.width>im.height;
  const line=b.y+q.y+q.h*(wide?.966:.859),left=b.x+q.x+q.w*(wide?.244:.174);
  if(x>left+r&&Math.abs(y-line)<=r)return line
 }else if(s.id==='glass'){
  const line=lipY();if(line!=null&&Math.abs(y-line)<=r)return line
 }
 return null
}
function contact172(g,s,x,y,r,load){
 if(!(r>.5&&load>.15)||s.wet||!v126Visible(x,y))return;
 if(s.id==='night'){
  const h=screw172(x,y,r);if(!h)return;
  // A short crescent hugs the touched side without filling the head.
  const angle=Math.atan2(y-h.y,x-h.x),sweep=clamp((r+h.r-Math.hypot(y-h.y,x-h.x))/h.r)*1.22;
  if(sweep<.12)return;
  g.save();g.strokeStyle=g.fillStyle;g.lineWidth=Math.min(h.r*.84,.5+load*1.25);
  g.globalAlpha*=.78;g.lineCap='round';g.beginPath();g.arc(h.x,h.y,h.r,angle-sweep,angle+sweep);g.stroke();g.restore()
 }else{
  const line=sill172(s,x,y,r);if(line==null)return;
  const mass=load*clamp(1-Math.abs(y-line)/r);
  if(mass<.08)return;
  g.save();g.globalAlpha*=.88;g.beginPath();g.ellipse(x,line-.25,r+Math.min(5,5*mass),.5+mass*1.15,0,0,TAU);g.fill();g.restore()
 }
}
function retain172(d,s,ctx,wet,x,y,r,px,py){
 if(!d.em||d.wet||d.over||d.ink.chrome||d.pkK>.02||!(r>.5)||s.wet)return;
 const load=clamp((d.vol||0)*.43+r*.19);
 let cx=x,cy=y;
 if(s.id==='night'){
  const h=screw172(x,y,r);if(!h||d.lastHead172===h)return;
  if(Math.hypot(x-h.x,y-h.y)>r+.72*h.r)return;
  d.lastHead172=h
 }else if(s.id==='glass'||s.id==='shop'||s.id==='reddoor'){
  if(!Number.isFinite(py+px)||y<=py||y-py>22)return;
  const line=sill172(s,x,(y+py)*.5,(y-py)*.5+.01);
  if(line==null||d.lastSill172===line)return;
  cx=px+(x-px)*clamp((line-py)/(y-py));cy=line;d.lastSill172=line
 }else return;
 contact172(ctx,s,cx,cy,r,load);
 for(const g of [wet,idm.x])if(g){g.save();g.fillStyle=g===wet?'#fff':'rgb('+d.id*20+',0,0)';contact172(g,s,cx,cy,r,load);g.restore()}
}
// Only narrow, high-contrast pits in an already rough coating can interrupt transfer.
function chipMask172(s,f){
 if(!f.bite||!['night','reddoor','unit','door','gbox','rbox','stairs'].includes(s.id))return;
 const c=document.createElement('canvas');c.width=f.w;c.height=f.h;
 const g=c.getContext('2d'),a=g.createImageData(f.w,f.h);
 for(let i=0;i<f.bite.length;i++){
  if(f.bite[i]<119||f.m[i]>-.3)continue;
  const x=i%f.w,y=(i/f.w)|0;
  if(s.id==='reddoor'&&zoneSurf(s,x/f.sx,y/f.sy).glassZone)continue;
  const k=Math.max(f.m[i+1],f.m[i-1],f.m[i+f.w],f.m[i-f.w]);
  a.data[i*4+3]=Math.round(255*clamp((f.bite[i]-119)/66)*clamp((k-.06)*3))
 }
 g.putImageData(a,0,0);f.chips=c
}
function skip172(s){
 const f=v120Field;
 if(!f?.chips||f.id!==s.id||s.wet||demo||pen.ink==='oil'||pen.multi||pen.metal||INK[pen.ink].chrome||INK[pen.ink].etch||INK[pen.ink].solid)return;
 const [x,y,w,h]=sBox(),g=stk.x;
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';
 g.globalAlpha=.49*(1-.52*clamp(stroke.pk||0))*(1-.26*clamp((stroke.lv||0)-.5));
 g.drawImage(f.chips,x*f.sx/dpr,y*f.sy/dpr,w*f.sx/dpr,h*f.sy/dpr,x,y,w,h);g.restore()
}

function v120Invalidate(){waxForget644();fasteners172=null;if(v120Field?.chips)freeC(v120Field.chips);if(v120Field?.micro230)for(const k of ["cut","fiber","pits","gloss"])freeC(v120Field.micro230[k]);light139=null;if(v120Field&&v120Field.mask)freeC(v120Field.mask);field134=null;v120Field=null;clearTimeout(v120Timer);v120Lips=[];for(const z of v120Occlusion)freeC(z.cv);v120Occlusion=[];v120Timer=setTimeout(v120BuildField,100)}
function v120BuildField(){v120Timer=0;if(typeof down!=='undefined'&&down){v120Timer=setTimeout(v120BuildField,160);return}buildForm();dirty=true;
 const s=bands[0]&&bands[0].s;if(!s||!bg.c.width||s.id==='sticker'||s.id==='tmap')return;
 const w=Math.max(8,Math.round(W*Math.min(1,720/Math.max(W,H)))),h=Math.max(8,Math.round(H*Math.min(1,720/Math.max(W,H))));
 let c;try{c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bg.c,0,0,w,h);const a=g.getImageData(0,0,w,h).data,auto134=build134(s,a,w,h);field134=auto134;light139=scene139(s,a,w,h);lForce=true;if(!v120Material(s)[0])return;
 const notice=s.id==='night'?_notice230:null,nx=notice?notice.x0*w/W:0,nr=notice?notice.x1*w/W:0,ny=notice?notice.y0*h/H:0,nb=notice?notice.y1*h/H:0;
 const l=new Float32Array(w*h),m=new Float32Array(w*h),bite=wall138(s)?new Uint8Array(w*h):null;for(let i=0;i<l.length;i++)l[i]=a[i*4]*.299+a[i*4+1]*.587+a[i*4+2]*.114;
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
 // Printed words are not embossing or pits that should punch through new ink.
 if(notice&&y>=ny&&y<=nb&&x>=nx&&x<=nr)continue;
 const i=y*w+x,near=(l[i-1]+l[i+1]+l[i-w]+l[i+w])*.25,wide=(l[i-2]+l[i+2]+l[i-w*2]+l[i+w*2])*.25;
 m[i]=clamp((l[i]-wide)*.035+(l[i]-near)*.018,-1,1);
 if(bite){const j=i*4;bite[i]=Math.round(255*tooth138(a[j],a[j+1],a[j+2],m[i],Math.abs(l[i]-near)))}}
 v120Field={id:s.id,w,h,m,bite,sx:w/W,sy:h/H};chipMask172(s,v120Field);microBuild230(s,v120Field,a,l);}catch(_){}finally{if(c)freeC(c)}}
=======
let v120Field=null,v120Timer=0,v120Lips=[],v120Occlusion=[];
function v120Invalidate(){v120Field=null;clearTimeout(v120Timer);v120Lips=[];for(const z of v120Occlusion)freeC(z.cv);v120Occlusion=[];v120Timer=setTimeout(v120BuildField,100)}
function v120BuildField(){v120Timer=0;if(typeof down!=='undefined'&&down){v120Timer=setTimeout(v120BuildField,160);return}
 const s=bands[0]&&bands[0].s;if(!s||!bg.c.width||!v120Material(s)[0])return;
 const w=Math.max(8,Math.round(W*Math.min(1,720/Math.max(W,H)))),h=Math.max(8,Math.round(H*Math.min(1,720/Math.max(W,H))));
 let c;try{c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bg.c,0,0,w,h);const a=g.getImageData(0,0,w,h).data,l=new Float32Array(w*h),m=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=a[i*4]*.299+a[i*4+1]*.587+a[i*4+2]*.114;
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x,near=(l[i-1]+l[i+1]+l[i-w]+l[i+w])*.25,wide=(l[i-2]+l[i+2]+l[i-w*2]+l[i+w*2])*.25;
 m[i]=clamp((l[i]-wide)*.035+(l[i]-near)*.018,-1,1)}
 v120Field={id:s.id,w,h,m,sx:w/W,sy:h/H};}catch(_){}finally{if(c)freeC(c)}}
>>>>>>> Stashed changes
function v120Relief(s,x,y){const p=v120Field;if(!p||p.id!==s.id||s.glassZone)return 0;const u=Math.round(x*p.sx),v=Math.round(y*p.sy);return u>1&&v>1&&u<p.w-2&&v<p.h-2?p.m[v*p.w+u]*v120Material(s)[0]:0}
/* V123: conservative material response, one film solver. Image contrast is not actual geometry. */
/* V124: full-squeeze film keeps its pressure history, releasing separate reservoirs along the actual painted underside. */
/* V125: cheap material, nib and wet-transfer refinements. No new per-stamp pixel reads. */
let v125Lamp=0,v125Haptic=false,v125WaterDebt=0;
function v125Surface(s){return {rough:clamp(s.rough||0),abs:clamp(s.absorb||0),rep:clamp(s.repel||0)}}
function v125DryK(s){const a=clamp(s.absorb||0),r=clamp(s.repel||0);return clamp((1-.12*a+.10*r),.65,1.48)}
function v125Contact(s,rel,pressure,speed,soft){const d=clamp(Math.abs(rel)),p=clamp(pressure),v=clamp(speed/3),grip=clamp((s.rough||0)*.7+(s.repel||0)*.15);
 return clamp(1-(.055+.14*v)*grip*(1-.65*p)-(soft?.04:.10)*d*(1-.6*p),.78,1)}
function v125Wick(s,rel,dye){const a=clamp(s.absorb||0);return dye?Math.min(.12,Math.abs(rel)*(.03+.13*a)+a*.055):0}
function v125Mix(w,a,dye,rough){return clamp(w*(.16+.28*(1-clamp(a)))*(dye?1:.65)*(1-.35*clamp(rough)),0,.44)}
function v125WearFactor(rough,rel,pressure,speed){return 1+.30*clamp(rough)+.23*clamp(Math.abs(rel))+.15*clamp(pressure)*clamp(speed/3)}
function v125NibRoll(base,vx,vy,lean){if(Math.hypot(vx||0,vy||0)<.12)return 0;const r=Math.atan2(vy,vx)-base*Math.PI/180;return Math.sin(r*2)*(3+4*clamp(lean||0))}
function v125Budget(base,quality,isDrawing){return isDrawing?Math.max(7,Math.round(base*(1-.16*Math.min(3,quality)))):base}
function v125LightX(x){return clamp((x||0)+v125Lamp*.65,-1,1)}
function v124Floor(level){return Math.pow(clamp((level-1.02)/.48),1.18)}
function v124Dense(level){return clamp((level-1.12)/.38)}
function v124Carry(i,j,moved,existing){if(!fsq||moved<=0)return;const wet=Math.max(0,existing)*(fw[j]||0);fsq[j]=((fsq[i]||0)*moved+(fsq[j]||0)*wet)/Math.max(.00001,moved+wet)}
<<<<<<< Updated upstream
/* HOW BIG A RUN IS comes from the ink that is there, never from chance: `supply` (0-1, runSupply575) is how much wet ink stands above the
   spot and drains to it. Hard pressure, a stamp-down, a slow turn, a crossing and a stem that leads down to it all raise it. */
function v124Stage(gx,gy,sid,supply){let h=(Math.imul(gx+1,73856093)^Math.imul(gy+1,19349663)^Math.imul(sid+1,83492791))>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;const k=supply==null?(h%1000)/1000:clamp(supply+((h%1000)/1000-.5)*.12)/* no two edges are quite the same */,t=((h>>>10)%1000)/1000;
 /* the owner's reference photos: a close fringe of short runs, some in between, and a few that go right down the wall */if(k<.46)return {kind:'short',fraction:.20+.16*t,delay:180+950*t,loss:1.85+.55*t,tau:.68+.18*t,r:.42+.20*t};
 if(k<.80)return {kind:'medium',fraction:.52+.22*t,delay:100+650*t,loss:.95+.35*t,tau:.91+.18*t,r:.55+.22*t};
 return {kind:'long',fraction:.85+.15*t,delay:60+320*t,loss:.22+.30*t,tau:1.35+.45*t,r:.62+.30*t}}
function v124Volume(total,stage,canSlide){const max=Math.min(40,total),min=.1*VK;if(max<min)return 0;const aim=Math.min(max,Math.max(min,max*stage.fraction));for(let n=0;n<=4;n++){const v=aim+(max-aim)*n/4;if(canSlide(v))return v}return 0}
function v124Root(x,y,ddx,ddy,w){let sid=0;for(let k=0;k<=12&&!sid;k+=2){for(const side of [0,-2,2]){const xx=x-ddx*k-ddy*side,yy=y-ddy*k+ddx*side;sid=v126Visible(xx,yy)?v126InkAt(xx,yy):0;if(sid){x=xx;y=yy;break}}}if(!sid)return null;const hit=(a,b)=>v126Own(a,b,sid),G=gDir(),pos=localDripExit(x,y,sid,w||R(),G,hit);if(!pos)return null;const gm=Math.hypot(G.x,G.y)||1,ix=pos[0]-G.x/gm*1.5,iy=pos[1]-G.y/gm*1.5;return {sid,x:hit(ix,iy)?ix:pos[0],y:hit(ix,iy)?iy:pos[1]}}
// Along a flooded edge a few runs win and draw in the paint on either side of
// them. The room each one claims varies, so they bunch and leave gaps instead of
// following the film grid one cell at a time.
function runRoom512(x,y,sid,w){
 let h=(Math.imul(Math.floor(x/11)+7,73856093)^Math.imul(Math.floor(y/23)+3,19349663)^Math.imul((sid|0)+1,83492791))>>>0;h=Math.imul(h^(h>>>15),0x45d9f3b)>>>0;
 const a=(h%997)/997,b=((h>>>11)%991)/991;
 return {room:Math.max(8,w*(.72+2.0*a*a)),shift:(b-.5)*C*.95}
}
=======
function v124Stage(gx,gy,sid){let h=(Math.imul(gx+1,73856093)^Math.imul(gy+1,19349663)^Math.imul(sid+1,83492791))>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;const k=(h%1000)/1000,t=((h>>>10)%1000)/1000;
 if(k<.37)return {kind:'short',fraction:.28+.18*t,delay:180+950*t,loss:1.85+.55*t,tau:.68+.18*t,r:.42+.20*t};
 if(k<.80)return {kind:'medium',fraction:.52+.22*t,delay:100+650*t,loss:.95+.35*t,tau:.91+.18*t,r:.55+.22*t};
 return {kind:'long',fraction:.85+.15*t,delay:60+320*t,loss:.48+.24*t,tau:1.15+.25*t,r:.62+.30*t}}
function v124Volume(total,stage,canSlide){const max=Math.min(40,total),min=.1*VK;if(max<min)return 0;const aim=Math.min(max,Math.max(min,max*stage.fraction));for(let n=0;n<=4;n++){const v=aim+(max-aim)*n/4;if(canSlide(v))return v}return 0}
function v124Root(x,y,ddx,ddy,w){let sid=0;for(let k=0;k<=12&&!sid;k+=2){for(const side of [0,-2,2]){const xx=x-ddx*k-ddy*side,yy=y-ddy*k+ddx*side;sid=v126Visible(xx,yy)?v126InkAt(xx,yy):0;if(sid){x=xx;y=yy;break}}}if(!sid)return null;const hit=(a,b)=>v126Own(a,b,sid),G=gDir(),pos=localDripExit(x,y,sid,w||R(),G,hit);if(!pos)return null;const gm=Math.hypot(G.x,G.y)||1,ix=pos[0]-G.x/gm*1.5,iy=pos[1]-G.y/gm*1.5;return {sid,x:hit(ix,iy)?ix:pos[0],y:hit(ix,iy)?iy:pos[1]}}
>>>>>>> Stashed changes
function v124Gap(level,normal){const k=v124Dense(level);return normal*(1-k)+Math.min(normal,Math.max(4,C*.73))*k}
function v128Wear(p,d,pressure,rough,vx,vy,angle){
 if(p.metal||p.dauber||p.tip==='needle'||p.tip==='roller'||!(d>0))return;
 const force=clamp((pressure-.5)*2);
 if(!force)return;
 const a=angle*Math.PI/180;
 const side=(vy*Math.cos(a)-vx*Math.sin(a))/Math.max(.1,Math.hypot(vx,vy));
<<<<<<< Updated upstream
 const wear=(p.v128Bias||0)+side*Math.min(45,d)*force*(.3+rough)*broadWear500(p,playOn)/6500;
=======
 const wear=(p.v128Bias||0)+side*Math.min(45,d)*force*(.3+rough)/6500;
>>>>>>> Stashed changes
 p.v128Bias=clamp(wear,-1,1)
}
function v128Rates(bias){
 const rate=new Float32Array(8);
 for(let j=0;j<8;j++){
  const side=(j-3.5)/3.5;
  rate[j]=(.75+.45*Math.abs(side)+.18*Math.sin(j*2.4))*(1+.35*side*bias)
 }
 return rate
}
function v128Mix(k,oldWet,s,dye,opaque){
 const pickup=v125Mix(oldWet,s.absorb,dye,s.rough);
 // Keep both pure endpoints and weight wet dye more heavily than covering paint.
 return clamp(k+k*(1-k)*(opaque?.62:-1.15*pickup))
}
function v128Pickup(s,wet,dye,metal){
 if(metal)return .36;
 return .88+.58*v125Mix(wet,s.absorb,dye,s.rough)
}
function v128Tooth(rel,rough){
 return clamp((Math.abs(rel)-.075)*2)*(.4+.6*clamp(rough))
}
function v123Flood(level){return Math.pow(clamp((level-.90)/.60),1.18)}
function v123RunGap(level){return 1-.37*v123Flood(level)}
function v123Transfer(rel,pressure,soft){return 1-Math.min(.26,Math.abs(rel)*(.25+.10*(1-soft))*(1-.48*clamp(pressure)))}
function v123NibScale(tip,squeeze,metal,spd,pressure){const k=clamp(spd/2.8),p=clamp(pressure);if(metal||tip==='needle')return 1;if(tip==='chisel')return 1+.045*k;if(tip==='roller')return 1+.035*p-.035*k;if(squeeze&&tip==='round')return 1+.095*p*(1-k)-.045*k;return 1+.045*p-.025*k}
function v123BuffCurve(pass){const t=Math.max(0,pass-1);return {first:Math.exp(-t*1.05),retain:Math.exp(-t*.43),dilute:1-Math.exp(-t*.65)}}
function v123DyeSeparation(rgb){const lo=Math.min(...rgb),hi=Math.max(...rgb),sat=(hi-lo)/255;if(sat<.08)return rgb.slice();return rgb.map(v=>clamp(v+(v-(hi+lo)*.5)*.20,0,255))}
function v123AgeExposure(patch,rain,vertical,uv,water){return {sun:(.78+.30*vertical)*(.76+.50*patch)*(.22+.78*uv),wash:water*(.035+.13*rain)*(.60+.40*patch)}}
function v123TextureScale(w,h,heavy){return Math.min(1,Math.sqrt((heavy?260000:720000)/Math.max(1,w*h)))}
function v120DripEligible(d){return !d.soft&&!d.wash&&!d.et&&!d.led}
function v120Contact(d,s){if(!v120DripEligible(d))return 1;const a=Math.abs(v120Relief(s,d.x,d.y));return 1-.45*a*(d.wet?.5:1)}
/* Geometry coordinates measured on the actual portrait and landscape photographs.
   Vents have a face accepting ink, an upper lip retaining it, and a dark opening behind it. */
function v120BuildFeatures(b,im){if(b.s.id!=='gbox')return;const q=photoRect(b.s.id,im,b.w,b.h),land=im.width>im.height;
 const ww=land?800:450,hh=land?600:800,xs=land?[[203,237],[566,601]]:[[90,131],[317,360]],ys=land?[68,77,86,95,486,495,504,513]:[65,76,87,98,714,725,736,747];
 const mapX=x=>b.x+q.x+x/ww*q.w,mapY=y=>b.y+q.y+y/hh*q.h;
 for(const [a,z] of xs)for(const y of ys){const x0=mapX(a),x1=mapX(z),yt=mapY(y+1),yb=mapY(y+(land?6:7));v120Lips.push({x0,x1,y:yt});
 const L=Math.max(0,Math.floor(x0*dpr)),T=Math.max(0,Math.floor(yb*dpr)),R=Math.min(bg.c.width,Math.ceil(x1*dpr)),B=Math.min(bg.c.height,Math.ceil(mapY(y+(land?8:10))*dpr));if(R<=L||B<=T)continue;
 const cv=document.createElement('canvas');cv.width=R-L;cv.height=B-T;const g=cv.getContext('2d');g.drawImage(im,(L/dpr-b.x-q.x)*im.width/q.w,(T/dpr-b.y-q.y)*im.height/q.h,cv.width/dpr*im.width/q.w,cv.height/dpr*im.height/q.h,0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';const gr=g.createLinearGradient(0,0,0,cv.height);gr.addColorStop(0,'rgba(0,0,0,.82)');gr.addColorStop(.5,'rgba(0,0,0,.96)');gr.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);v120Occlusion.push({cv,l:L,t:T})}}
function v120Follow(d,s,x0,y0,dt,now){if(!v120DripEligible(d)||!d.em)return;
 const dx=d.x-x0,dy=d.y-y0,dist=Math.hypot(dx,dy);if(dist<.0001)return;
 if(d._v120Side){const jog=Math.sign(d._v120Side)*Math.min(Math.abs(d._v120Side),dist*.55,.7);d.x+=jog;d._v120Side-=jog;}
 /* Only sharp local wear can guide the head. Broad lighting and printed graphics never become obstacles. */
 const nx=-dy/dist,ny=dx/dist,rel=v120Relief(s,d.x,d.y),left=v120Relief(s,d.x+nx*2,d.y+ny*2),right=v120Relief(s,d.x-nx*2,d.y-ny*2),
 shift=clamp((right-left)*dist*.88,-Math.min(.85,dist*.48),Math.min(.85,dist*.48));d.x+=nx*shift;d.y+=ny*shift;
<<<<<<< Updated upstream
 if(Math.abs(rel)>.23){const catchK=clamp((Math.abs(rel)-.23)/.7);d.vol=Math.max(0,d.vol-Math.min(d.vol*.045,catchK*dist*.015));/* short local retention, never invent an obstacle from broad shading */if(catchK>.76)d.spd*=Math.exp(-.12*catchK*dist);}
=======
 if(Math.abs(rel)>.23){const catchK=clamp((Math.abs(rel)-.23)/.7);d.vol=Math.max(0,d.vol-Math.min(d.vol*.045,catchK*dist*.015));/* short local retention, never invent an obstacle from broad shading */if(!d.stl&&catchK>.76&&(!d._v123Catch||now-d._v123Catch>450)){d._v123Catch=now;d.stl=now+35+90*catchK;d.rS=d.r;d.stk=.24;}}
>>>>>>> Stashed changes
 /* Swept intersection: even a fast frame can't jump through a slat. One hit per slat/run. */
 if(s.id!=='gbox'||dy<=0)return;for(let i=0;i<v120Lips.length;i++){const L=v120Lips[i];if((d._v120Hit&&d._v120Hit[i])||y0>=L.y||d.y<L.y)continue;
 const t=(L.y-y0)/(d.y-y0),at=x0+(d.x-x0)*t;if(at<L.x0||at>L.x1)continue;
 (d._v120Hit||(d._v120Hit={}))[i]=1;d.x=at;d.y=L.y+.03;d.spd=0;d._v120Side=(at<(L.x0+L.x1)*.5?-1:1)*Math.min(6,Math.max(1.5,Math.min(at-L.x0,L.x1-at)*.35));
 const take=Math.min(d.vol*.13,.15);d.vol=Math.max(0,d.vol-take);const len=Math.min(8,Math.max(2,2+take*36),Math.max(2,(L.x1-L.x0)*.25));
 d.wq={x:at,y:L.y,hz:true,L:len,w:Math.max(.65,Math.min(1.6,d.r*.72))};d.stl=now+100+Math.min(240,100/(.3+d.vol));d.rS=d.r;d.stk=.36;
 break}}
let doorDepth=[];
function buildDoorDepth(b,im){const q=photoRect(b.s.id,im,b.w,b.h),land=im.width>im.height,iw=land?700:394,ih=land?525:700;
 const lines=land?[[324,130,324,490,4],[335,130,335,490,3],[540,130,540,490,3],[550,130,550,490,4],[279,124,592,124,4],[403,222,470,222,3],[403,259,470,259,3],[403,222,403,259,3],[470,222,470,259,3]]:[[100,181,100,651,4],[110,181,110,651,3],[288,181,288,651,3],[298,181,298,651,4],[62,173,336,173,4],[165,256,233,256,3],[165,342,233,342,3],[165,256,165,342,3],[233,256,233,342,3]];
<<<<<<< Updated upstream
 const pane=ZGLASS[land?'reddoorL':'reddoor'][1];
 const [xl,yt,xr,yb]=pane.map((v,i)=>v*(i%2?ih:iw));
 lines.push([xl,yt,xr,yt,4.5,1],[xl,yt,xl,yb,4,1],[xl,yb,xr,yb,2.4,-1],[xr,yt,xr,yb,2.2,-1]);
 for(const [a,c,e,f,t,inner] of lines){const x0=b.x+q.x+q.w*a/iw,y0=b.y+q.y+q.h*c/ih,x1=b.x+q.x+q.w*e/iw,y1=b.y+q.y+q.h*f/ih,vert=a===e,r=Math.max(.8,t*(vert?q.w/iw:q.h/ih)),l=Math.max(0,Math.floor((Math.min(x0,x1)-(vert?r:0))*dpr)),top=Math.max(0,Math.floor((Math.min(y0,y1)-(vert?0:r))*dpr)),right=Math.min(bg.c.width,Math.ceil((Math.max(x0,x1)+(vert?r:0))*dpr)),bot=Math.min(bg.c.height,Math.ceil((Math.max(y0,y1)+(vert?0:r))*dpr));if(right<=l||bot<=top)continue;
 const cv=document.createElement('canvas');cv.width=right-l;cv.height=bot-top;const g=cv.getContext('2d');g.drawImage(im,(l/dpr-b.x-q.x)*im.width/q.w,(top/dpr-b.y-q.y)*im.height/q.h,cv.width/dpr*im.width/q.w,cv.height/dpr*im.height/q.h,0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';const center=(vert?x0*dpr-l:y0*dpr-top),rr=r*dpr,gr=vert?g.createLinearGradient(center-rr,0,center+rr,0):g.createLinearGradient(0,center-rr,0,center+rr);gr.addColorStop(0,'rgba(0,0,0,0)');if(inner){
 gr.addColorStop(inner>0?.45:.36,'rgba(0,0,0,.06)');
 gr.addColorStop(.53,inner>0?'rgba(0,0,0,.55)':'rgba(0,0,0,.32)');
 gr.addColorStop(.73,inner>0?'rgba(0,0,0,.25)':'rgba(0,0,0,.04)')
 }else gr.addColorStop(.5,'rgba(0,0,0,.52)');
 gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);doorDepth.push({cv,l,top,x0,y0,x1,y1,r,vert,inner});}}
function doorContact(x,y,s){if(s.id!=='reddoor'||!doorDepth.length)return 1;let k=0;for(const p of doorDepth){if(p.inner)continue;const d=p.vert?Math.abs(x-p.x0):Math.abs(y-p.y0);if(d>=p.r)continue;if(p.vert?(y<p.y0||y>p.y1):(x<p.x0||x>p.x1))continue;k=Math.max(k,1-d/p.r)}return 1-.22*k;}
function renderBg(){_notice230=null;hardware173=[];cabinetSocket515=null;gboxVentSlots=[];v120Invalidate();doorDepth=[];grainV=(grainV||0)+1;const x=bg.x;x.clearRect(0,0,W,H);seamOn=false;coverOn=false;coverYc=1e9;coverArr=null;coverTiles=null;for(const b of bands){ensure(b.s);const p=x.createPattern(b.s.tile,'repeat');p.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));x.fillStyle=p;x.fillRect(b.x,b.y,b.w,b.h);const im=phFor(b.s.id);if(im){x.save();drawPhoto(x,im,b.x,b.y,b.w,b.h,b.s.id);v120BuildFeatures(b,im);if(b.s.id==='reddoor')buildDoorDepth(b,im);if(b.s.seamU)buildSeam(b,im);buildNeon(b);if(b.s.id==='sticker')v122BuildStickerCover(b,im,mkFor(b.s.id));else if(mkFor(b.s.id))buildCoverMask(b,im,mkFor(b.s.id));else if(b.s.coverV)buildCover(b,im);if(b.s.scan){/* flat scans carry their own grain: no repeating tile on top (its repeat showed as a grid) */}else if(b.s.id!=='stairs'){x.globalCompositeOperation='overlay';x.globalAlpha=.22;x.fillStyle=p;x.fillRect(b.x,b.y,b.w,b.h)}else{const g=stairsRailGeom(),lx=g.ox+g.w*.56,ly=g.oy+g.h_im*.20,lr=Math.max(W,H)*.48,lg=x.createRadialGradient(lx,ly,lr*.04,lx,ly,lr);lg.addColorStop(0,'rgba(255,255,248,.05)');lg.addColorStop(.35,'rgba(255,255,245,.015)');lg.addColorStop(1,'rgba(0,0,0,.20)');x.fillStyle=lg;x.fillRect(b.x,b.y,b.w,b.h);stairsLamp(x,g)}x.restore()}else if(b.s.scene)b.s.scene(x,b.x,b.y,b.w,b.h)}if(bands[0]&&bands[0].s.wet)drawWetField(x);else drawDamp210(x);/* broad light from the upper left, baked into the wall */if(lightOn&&!(bands[0]&&bands[0].s.id==='stairs'&&PHI.stairs)){if(!LIT||LIT.width!==Math.ceil(W/2))buildLit();x.drawImage(LIT,0,0,W,H)}if(ledgeLive()){if(LDG().sl){/* the handrail stands in front of the wall: it lives on its own layer above everything painted, so ink, buffs and runs all go behind it */if(!railC)railC=document.createElement('canvas');railC.width=Math.round(W*dpr);railC.height=Math.round(H*dpr);const rx=railC.getContext('2d');rx.setTransform(dpr,0,0,dpr,0,0);drawLedge(rx);railR=railRects(railC)}else drawLedge(x)}}
=======
 for(const [a,c,e,f,t] of lines){const x0=b.x+q.x+q.w*a/iw,y0=b.y+q.y+q.h*c/ih,x1=b.x+q.x+q.w*e/iw,y1=b.y+q.y+q.h*f/ih,vert=a===e,r=Math.max(.8,t*(vert?q.w/iw:q.h/ih)),l=Math.max(0,Math.floor((Math.min(x0,x1)-(vert?r:0))*dpr)),top=Math.max(0,Math.floor((Math.min(y0,y1)-(vert?0:r))*dpr)),right=Math.min(bg.c.width,Math.ceil((Math.max(x0,x1)+(vert?r:0))*dpr)),bot=Math.min(bg.c.height,Math.ceil((Math.max(y0,y1)+(vert?0:r))*dpr));if(right<=l||bot<=top)continue;
 const cv=document.createElement('canvas');cv.width=right-l;cv.height=bot-top;const g=cv.getContext('2d');g.drawImage(im,(l/dpr-b.x-q.x)*im.width/q.w,(top/dpr-b.y-q.y)*im.height/q.h,cv.width/dpr*im.width/q.w,cv.height/dpr*im.height/q.h,0,0,cv.width,cv.height);g.globalCompositeOperation='destination-in';const center=(vert?x0*dpr-l:y0*dpr-top),rr=r*dpr,gr=vert?g.createLinearGradient(center-rr,0,center+rr,0):g.createLinearGradient(0,center-rr,0,center+rr);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.52)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);doorDepth.push({cv,l,top,x0,y0,x1,y1,r,vert});}}
function doorContact(x,y,s){if(s.id!=='reddoor'||!doorDepth.length)return 1;let k=0;for(const p of doorDepth){const d=p.vert?Math.abs(x-p.x0):Math.abs(y-p.y0);if(d>=p.r)continue;if(p.vert?(y<p.y0||y>p.y1):(x<p.x0||x>p.x1))continue;k=Math.max(k,1-d/p.r)}return 1-.22*k;}
function renderBg(){v120Invalidate();doorDepth=[];grainV=(grainV||0)+1;const x=bg.x;x.clearRect(0,0,W,H);seamOn=false;coverOn=false;coverYc=1e9;coverArr=null;coverTiles=null;for(const b of bands){ensure(b.s);const p=x.createPattern(b.s.tile,'repeat');p.setTransform(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]));x.fillStyle=p;x.fillRect(b.x,b.y,b.w,b.h);const im=phFor(b.s.id);if(im){x.save();drawPhoto(x,im,b.x,b.y,b.w,b.h,b.s.id);v120BuildFeatures(b,im);if(b.s.id==='reddoor')buildDoorDepth(b,im);if(b.s.seamU)buildSeam(b,im);buildNeon(b);if(b.s.id==='sticker')v122BuildStickerCover(b,im,mkFor(b.s.id));else if(mkFor(b.s.id))buildCoverMask(b,im,mkFor(b.s.id));else if(b.s.coverV)buildCover(b,im);if(b.s.scan){/* flat scans carry their own grain: no repeating tile on top (its repeat showed as a grid) */}else if(b.s.id!=='stairs'){x.globalCompositeOperation='overlay';x.globalAlpha=.22;x.fillStyle=p;x.fillRect(b.x,b.y,b.w,b.h)}else{const g=stairsRailGeom(),lx=g.ox+g.w*.56,ly=g.oy+g.h_im*.20,lr=Math.max(W,H)*.48,lg=x.createRadialGradient(lx,ly,lr*.04,lx,ly,lr);lg.addColorStop(0,'rgba(255,255,248,.05)');lg.addColorStop(.35,'rgba(255,255,245,.015)');lg.addColorStop(1,'rgba(0,0,0,.20)');x.fillStyle=lg;x.fillRect(b.x,b.y,b.w,b.h);stairsLamp(x,g)}x.restore()}else if(b.s.scene)b.s.scene(x,b.x,b.y,b.w,b.h)}if(bands[0]&&bands[0].s.wet)drawWetField(x);/* broad light from the upper left, baked into the wall */if(lightOn&&!(bands[0]&&bands[0].s.id==='stairs'&&PHI.stairs)){if(!LIT||LIT.width!==Math.ceil(W/2))buildLit();x.drawImage(LIT,0,0,W,H)}if(ledgeLive()){if(LDG().sl){/* the handrail stands in front of the wall: it lives on its own layer above everything painted, so ink, buffs and runs all go behind it */if(!railC)railC=document.createElement('canvas');railC.width=Math.round(W*dpr);railC.height=Math.round(H*dpr);const rx=railC.getContext('2d');rx.setTransform(dpr,0,0,dpr,0,0);drawLedge(rx);railR=railRects(railC)}else drawLedge(x)}}
>>>>>>> Stashed changes
let railC=null,railR=null;
/* the strips of the rail layer that actually hold rail (it's a narrow band on a full-screen canvas): drawn instead of the whole layer */
function railRects(c){try{const w=c.width,h=c.height,BS=24,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,out=[];
 for(let y0=0;y0<h;y0+=BS){const y1=Math.min(h,y0+BS);let a=w,b=-1;for(let y=y0;y<y1;y++){const r=y*w*4;for(let x=0;x<a;x++)if(d[r+x*4+3]>2){a=x;break}for(let x=w-1;x>b;x--)if(d[r+x*4+3]>2){b=x;break}}
  if(b>=a){const L=out[out.length-1];if(L&&L.y+L.h===y0&&Math.abs(L.x-a)<16&&Math.abs(L.x+L.w-b-1)<16){const nx=Math.min(L.x,a);L.w=Math.max(L.x+L.w,b+1)-nx;L.x=nx;L.h+=y1-y0}else out.push({x:a,y:y0,w:b+1-a,h:y1-y0})}}
 return out}catch(_){return null}}
function drawLedge(x){if(isGlassPhoto())return;/* the photo's own stone cill is the ledge */const L=LDG(),m=(bands[0]&&bands[0].s.mean)||[140,140,140],c=k=>'rgb('+m.map(v=>Math.round(Math.max(0,Math.min(255,v*k)))).join(',')+')';x.save();
 if(L.sl){/* a brushed stainless handrail standing ~6cm off the wall on round-rose brackets: soft shadow on the wall (and any paint) below it, a cylinder lit from the ceiling strip lights, worn bright on top where hands slide, grubby underneath */
  const an=Math.atan(L.sl),rh=L.h,xs=L.photo?L.x0-40:-W,xe=L.photo?L.x1:W*2,ys=L.photo?L.y0-40*L.sl:ledgeY(xs),ye=L.photo?L.y1:ledgeY(xe),len=Math.hypot(xe-xs,ye-ys),off=rh*1.35;
  let sd=91173;const R=()=>(sd=(Math.imul(sd,1103515245)+12345)>>>0)/4294967296;
  const tube=(g,y0,h)=>{g.addColorStop(0,'#1c1e21');g.addColorStop(.07,'#6d7277');g.addColorStop(.17,'#d9dde0');g.addColorStop(.25,'#f2f4f5');g.addColorStop(.34,'#b9bec2');g.addColorStop(.5,'#80868b');g.addColorStop(.66,'#4a4f54');g.addColorStop(.8,'#3a3e43');g.addColorStop(.9,'#5e6368');g.addColorStop(1,'#1a1c1f');return g};
  /* 1. soft cast shadow on the wall, offset down because the rail stands proud of it */
  x.save();x.translate(xs,ys);x.rotate(an);try{x.filter='blur('+(rh*.45).toFixed(1)+'px)'}catch(_){}x.fillStyle='rgba(0,0,0,.30)';x.fillRect(0,off,len,rh*.85);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,off-rh*.2,len,rh*1.4);x.filter='none';x.restore();
  if(L.photo){x.save();try{x.filter='blur('+(rh*.45).toFixed(1)+'px)'}catch(_){}x.fillStyle='rgba(0,0,0,.26)';x.fillRect(L.x1,L.y1+off,L.x2-L.x1,rh*.85);x.filter='none';x.restore()}
  /* 2. brackets: a round rose screwed to the wall below the rail, a bent arm up into a saddle under the tube */
  const bFracs=L.photo?[0.2,0.55,0.9]:[0.22,0.55,0.85];
  for(const f of bFracs){const bx=xs+(xe-xs)*f,by=ys+(ye-ys)*f,ry=rh+rh*1.25,rr=rh*.62;
   x.save();x.translate(bx,by);
   x.save();try{x.filter='blur(2px)'}catch(_){}x.fillStyle='rgba(0,0,0,.32)';x.beginPath();x.ellipse(1.5,ry+2.5,rr*1.05,rr*.95,0,0,TAU);x.fill();x.fillRect(.5,rh*.6+3,rh*.32,ry-rh*.6);x.filter='none';x.restore();
   const fg=x.createRadialGradient(-rr*.35,ry-rr*.45,rr*.1,0,ry,rr);fg.addColorStop(0,'#e3e6e8');fg.addColorStop(.45,'#9ba0a5');fg.addColorStop(.85,'#565b60');fg.addColorStop(1,'#2a2d30');x.fillStyle=fg;x.beginPath();x.ellipse(0,ry,rr,rr*.92,0,0,TAU);x.fill();
   x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(0,ry,rr*.12,0,TAU);x.fill();
   const aw=rh*.36,ag=x.createLinearGradient(-aw/2,0,aw/2,0);ag.addColorStop(0,'#3a3e42');ag.addColorStop(.3,'#d2d6d9');ag.addColorStop(.55,'#8d9297');ag.addColorStop(1,'#2e3135');x.fillStyle=ag;
   x.beginPath();x.moveTo(-aw/2,ry);x.lineTo(-aw/2,rh*.75);x.quadraticCurveTo(-aw/2,rh*.45,-aw*1.3,rh*.5);x.lineTo(aw*1.3,rh*.5);x.quadraticCurveTo(aw/2,rh*.45,aw/2,rh*.75);x.lineTo(aw/2,ry);x.closePath();x.fill();
   x.restore()}
  /* 3. the tube */
  x.save();x.translate(xs,ys);x.rotate(an);
  x.fillStyle=tube(x.createLinearGradient(0,0,0,rh));x.beginPath();x.roundRect?x.roundRect(0,0,len,rh,rh/2):x.rect(0,0,len,rh);x.fill();
  x.save();x.beginPath();x.rect(0,0,len,rh);x.clip();
  /* light falls off along the run: brighter under the ceiling lights, duller where it dips into the shadow of the stairs */
  const sh=x.createLinearGradient(0,0,len,0);sh.addColorStop(0,'rgba(0,0,0,.28)');sh.addColorStop(.3,'rgba(0,0,0,.05)');sh.addColorStop(.55,'rgba(255,255,255,.06)');sh.addColorStop(.8,'rgba(0,0,0,.08)');sh.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=sh;x.fillRect(0,0,len,rh);
  /* the strip lights reflected along the top as a broken, slightly wavy specular */
  for(let px=0;px<len;){const sl=20+R()*90,ga=10+R()*40;x.globalAlpha=.25+R()*.45;x.fillStyle='#ffffff';x.fillRect(px,rh*(.2+R()*.04),sl,Math.max(.7,rh*.07));px+=sl+ga}x.globalAlpha=1;
  /* brushed grain running along the tube */
  for(let n=0;n<len/6;n++){const gy=R()*rh,gl=30+R()*160;x.globalAlpha=.04+R()*.06;x.fillStyle=gy<rh*.45?'#ffffff':'#000000';x.fillRect(R()*len,gy,gl,.6)}x.globalAlpha=1;
  /* grime underneath where hands don't polish it; a few dull spots and dark finger marks */
  const gg=x.createLinearGradient(0,rh*.55,0,rh);gg.addColorStop(0,'rgba(40,34,26,0)');gg.addColorStop(1,'rgba(40,34,26,.35)');x.fillStyle=gg;x.fillRect(0,rh*.55,len,rh*.45);
  for(let n=0;n<len/28;n++){x.globalAlpha=.06+R()*.1;x.fillStyle=R()<.7?'#2b2620':'#d8dcdf';x.beginPath();x.ellipse(R()*len,rh*(.35+R()*.55),2+R()*7,.5+R()*1.2,0,0,TAU);x.fill()}x.globalAlpha=1;
  x.restore();x.restore();
  /* 4. the short horizontal return into the right-hand wall, with a bent elbow joining the two */
  if(L.photo){const tx0=L.x1-2,tx1=L.x2,ty=L.y1;x.save();
   x.fillStyle=tube(x.createLinearGradient(0,ty,0,ty+rh));x.beginPath();x.roundRect?x.roundRect(tx0,ty,tx1-tx0,rh,rh/2):x.rect(tx0,ty,tx1-tx0,rh);x.fill();
   const eg=x.createRadialGradient(tx0-rh*.15,ty+rh*.3,rh*.05,tx0,ty+rh/2,rh*.6);eg.addColorStop(0,'#eef0f1');eg.addColorStop(.5,'#8a9095');eg.addColorStop(1,'#25282b');x.fillStyle=eg;x.beginPath();x.arc(tx0,ty+rh/2,rh/2,0,TAU);x.fill();
   const fr=rh*.75,fx=tx1;const rg=x.createRadialGradient(fx-fr*.3,ty+rh/2-fr*.3,1,fx,ty+rh/2,fr);rg.addColorStop(0,'#cfd3d6');rg.addColorStop(1,'#3b3f43');x.fillStyle=rg;x.beginPath();x.ellipse(fx,ty+rh/2,fr*.35,fr,0,0,TAU);x.fill();
   x.restore()}
  x.restore();return}
 let g=x.createLinearGradient(0,L.y+L.h,0,L.y+L.h+28);g.addColorStop(0,'rgba(0,0,0,.60)');g.addColorStop(.16,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,L.y+L.h,W,28);
 g=x.createLinearGradient(0,L.y,0,L.y+L.h);g.addColorStop(0,c(1.24));g.addColorStop(.14,c(1.06));g.addColorStop(.68,c(.84));g.addColorStop(1,c(.62));x.fillStyle=g;x.fillRect(0,L.y,W,L.h);
 if(lightOn){const lg=x.createLinearGradient(0,L.y,W,L.y);lg.addColorStop(0,'rgba(255,255,255,.16)');lg.addColorStop(.55,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=lg;x.fillRect(0,L.y,W,L.h)}
 x.globalAlpha=.09;for(let i=0;i<W;i+=6){const k=((i*73)%17)/17;x.fillStyle=k>.5?'#fff':'#000';x.fillRect(i,L.y+2+((i*29)%Math.max(1,L.h-4)),3+k*5,1)}x.globalAlpha=1;
 x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,L.y,W,1.4);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,L.y+1.4,W,2.6);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,L.y+L.h-1.4,W,1.4);x.restore()}
let ldgDrawn=null;function refreshLedge(){const L=LDG(),sp=ledgeSpan(),y0=Math.max(0,sp.y0-4),h=sp.y1-sp.y0+32;renderBg();
 /* the ledge moved (dock shown/hidden, full screen): paint the old one out of the wall too, keeping any ink there */
 if(ldgDrawn!=null&&Math.abs(ldgDrawn-y0)>1){const oy=ldgDrawn,t2=document.createElement('canvas');t2.width=Math.round(W*dpr);t2.height=Math.round(h*dpr);const t2x=t2.getContext('2d');t2x.drawImage(bg.c,0,oy*dpr,W*dpr,h*dpr,0,0,t2.width,t2.height);t2x.globalCompositeOperation='destination-out';t2x.drawImage(idm.c,0,oy*dpr,W*dpr,h*dpr,0,0,t2.width,t2.height);baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.drawImage(t2,0,oy*dpr);baked.x.restore();freeC(t2)}ldgDrawn=y0;const t=document.createElement('canvas');t.width=Math.round(W*dpr);t.height=Math.round(h*dpr);const tx=t.getContext('2d');tx.drawImage(bg.c,0,y0*dpr,W*dpr,h*dpr,0,0,t.width,t.height);tx.globalCompositeOperation='destination-out';tx.drawImage(idm.c,0,y0*dpr,W*dpr,h*dpr,0,0,t.width,t.height);baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.drawImage(t,0,y0*dpr);baked.x.restore();freeC(t);dirty=true}
/* STONE CILL POOL: the cill is a deep flat shelf. Runs land at the back (where it meets the window frame) and their
   paint levels out into ONE puddle: it spreads sideways and merges with its neighbours, creeps forward across the top,
   and only when it reaches the front edge does it spill over and drip down the face. Kept in photo coordinates so it
   stays put if the screen resizes. */
const CP={n:290,v:null,c:null,sp:null,in:null};let cillC=null,cillDirty=false,cillTilt=0;
function cillReset(){CP.v=CP.c=CP.sp=CP.in=null;CP.mm=CP.ev=CP.hg=CP.spl=null;CP.live=0;cillDirty=true;chanClear();SPOOL.length=0;stDirty=true;
 try{LPL.v=null;LPL.live=0;if(lplC){lplC.width=lplC.height=0}LIP=null;if(typeof falls!=='undefined')falls.length=0;if(typeof spills!=='undefined')spills.length=0}catch(_){}}/* wiping clears the ledge and cill puddles, the bead at the glass joint and any drops still hanging or falling */
/* SUBWAY STAIRS: every concrete tread is a level shelf of its own — runs from the wall hit the back of the tread, pool,
   spread and join along it, creep to the nosing, then spill over and run down the riser onto the next tread, and so on */
const SPOOL=[];let stC=null,stDirty=false;
function stairL(i){const g=stairsRailGeom();if(!g.photo)return null;const [u0,u1,v]=STAIR_STEPS[i],x0=g.ox+g.w*u0,x1=g.ox+g.w*u1,y0=g.oy+g.h_im*v;
 /* a level tread: paint pools at the wall and spreads out across it toward you; it never runs off the side in view */
 return {y:y0,top:Math.max(6,g.h_im*.055),h:10,px:x0,pw:x1-x0,q:{x:g.ox,y:g.oy,w:g.w,h:g.h_im},sk:TREAD_SK,len:g.h_im*.3}}
function stairHit(d,st,col){const L=stairL(st.idx);if(!L)return true;const P=SPOOL[st.idx]||(SPOOL[st.idx]={n:Math.max(40,Math.round(L.pw/1.4)),v:null,c:null,sp:null,in:null});
 poolHit(P,d,Math.max(L.px+1,Math.min(L.px+L.pw-1,d.x)),col,d.r,L);/* the tread just takes it: an over-full pool spreads further out toward you, off the bottom of the view */if(P.sp)P.sp.fill(0);if(P.v)for(let k=0;k<P.n;k++)P.v[k]=Math.min(P.v[k],1.25);return true}
function drawStairPools(){if(!stDirty)return;stDirty=false;if(!stC)stC=document.createElement('canvas');if(stC.width!==Math.round(W*dpr)||stC.height!==Math.round(H*dpr)){stC.width=Math.round(W*dpr);stC.height=Math.round(H*dpr)}
 const x=stC.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,stC.width,stC.height);if(!(bands[0]&&bands[0].s.id==='stairs'))return;
 for(let i=0;i<SPOOL.length;i++){const P=SPOOL[i];if(!P||!P.v)continue;const L=stairL(i);if(!L)continue;const yB=L.y,sk=L.sk,X0=L.px,X1=L.px+L.pw,dy=L.len;
  x.save();x.setTransform(dpr,0,0,dpr,0,0);/* keep it on this tread's top face */x.beginPath();x.moveTo(X0-1,yB-2);x.lineTo(X1+1,yB-2);x.lineTo(X1+1+sk*dy,yB+dy);x.lineTo(X0-1+sk*dy,yB+dy);x.closePath();x.clip();
  /* draw the puddle in the tread's own frame: 'forward' (away from the wall) is sheared down-and-left like the step */
  x.setTransform(dpr,0,dpr*sk,dpr,-dpr*sk*yB,0);drawPoolSegs(x,P,L,null,null);x.restore()}}
function cillHit(d,xw,col,re,L){return poolHit(CP,d,xw,col,re,{...L,px:L.q.x,pw:L.q.w,cill:1})}
/* one level shelf (the cill, a stair tread): runs land at the back edge, level out sideways into one puddle, creep forward, and spill over the front */
function poolHit(CP,d,xw,col,re,L){if(L.cill)return cillArrive(CP,d,xw,col,re,L);CP.t=performance.now();CP.ty=d.ty||CP.ty;if(!CP.v){CP.v=new Float32Array(CP.n);CP.c=new Array(CP.n).fill(null);CP.sp=new Float32Array(CP.n);CP.in=new Float32Array(CP.n)}
 const q={x:L.px,w:L.pw},ix=Math.round((xw-q.x)/q.w*CP.n);if(ix<0||ix>=CP.n)return true;const a0=d.al&&d.al<.97?d.al:1,c0=col[0]==='#'?col:'#808080',fc=c0;
 CP.in[ix]=Math.max(CP.in[ix],Math.min(2.5,re||d.r||1));const add=Math.max(.18,d.vol)*(0.45+0.65*a0),sg=2+Math.min(7,d.vol*5);for(let k=-Math.ceil(sg*2.5);k<=Math.ceil(sg*2.5);k++){const j=ix+k;if(j<0||j>=CP.n)continue;const w=Math.exp(-k*k/(2*sg*sg));CP.v[j]+=add*w/(sg*2.5066)*3;if(w>.25)CP.c[j]=CP.c[j]?mixHex(CP.c[j],fc,Math.min(.6,w*.5)):fc}
 /* the paint levels out: it flows from deeper to shallower neighbours, so close puddles join into one */
 for(let it=0;it<6;it++){for(let j=1;j<CP.n-1;j++){const f=(CP.v[j-1]+CP.v[j+1]-2*CP.v[j])*.18;CP.v[j]+=f}for(let j=1;j<CP.n;j++)if(!CP.c[j]&&CP.v[j]>.04)CP.c[j]=CP.c[j-1]||CP.c[j+1];for(let j=CP.n-2;j>=0;j--)if(!CP.c[j]&&CP.v[j]>.04)CP.c[j]=CP.c[j+1]}
 cillDirty=true;stDirty=true;dirty=true;markInk(xw,L.y+2,re*2,d.id,col);
 /* full to the front edge: the excess spills over and runs down the stone face */
 const FULL=1.6;let mx=-1,mv=0;for(let k=-8;k<=8;k++){const j=ix+k;if(j>=0&&j<CP.n&&CP.v[j]>mv){mv=CP.v[j];mx=j}}
 if(mv>FULL){const ex=Math.min(1.2,mv-FULL);CP.v[mx]-=ex*.7;CP.sp[mx]=Math.min(1,CP.sp[mx]+.35);const sx=q.x+(mx+.5)/CP.n*q.w,fy=L.y+L.top;ledgeLetGo(sx,fy+4+CP.sp[mx]*4,Math.max(.5,ex+.3),d.r,(CP.c[mx]&&CP.c[mx][0]==='#')?CP.c[mx]:c0);return true}
 return true}
function drawCill(){if(!cillDirty)return;cillDirty=false;if(!cillC)cillC=document.createElement('canvas');if(cillC.width!==Math.round(W*dpr)||cillC.height!==Math.round(H*dpr)){cillC.width=Math.round(W*dpr);cillC.height=Math.round(H*dpr)}
 const x=cillC.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cillC.width,cillC.height);if(!CP.v||!isGlassPhoto())return;const L0=LDG();x.setTransform(dpr,0,0,dpr,0,0);drawPoolSegs(x,CP,{...L0,px:L0.q.x,pw:L0.q.w},PHI.glass,L0.q)}
/* how far a pool has dried: wet it mirrors the sky and the frame; as the solvent goes it skins over and turns matte */
function poolDry(P){return P&&P.t?clamp((performance.now()-P.t)/(1000*(TAUS[P.ty]||1.5)*14)):0}
function drawPoolSegs(x,CP,L,IM,IR){const q={x:L.px,w:L.pw},cw=q.w/CP.n,gl=1-poolDry(CP)*.88;
 const EPS=CP.lin?.03:.1,hs=k=>{let h=(k*374761393)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))>>>0)/4294967296},
  sn=(k,sc)=>{const u=k/sc,i0=Math.floor(u),t=u-i0,t2=t*t*(3-2*t);return hs(i0*7+sc)+(hs(i0*7+7+sc)-hs(i0*7+sc))*t2},
  /* how far the paint has crept across the top: a dome by volume, made uneven by the stone — it runs on further into dips and stops short at grit */
  reach=k=>{const v=Math.max(0,CP.v[k]-EPS)/(1.6-EPS);if(v<=0)return 0;const r=L.top*.95*(CP.lin?Math.min(1,CP.v[k]/1.6):Math.sqrt(Math.min(1,v)));const cap=L.top*(.86+.12*sn(k+40,7)+.05*sn(k+90,2));return Math.min(cap,Math.max(1,r*(.78+.34*sn(k,9)+.14*sn(k,3))+(hs(k)-.5)*.9))};/* even a full cill's front edge is ragged */
 const tx=(typeof tilt!=='undefined'&&tilt)?tilt.x||0:0;cillTilt=tx;
 let j=0;while(j<CP.n){if(CP.v[j]<EPS){j++;continue}let e=j;while(e<CP.n&&CP.v[e]>=EPS)e++;
  let best=j;for(let k=j;k<e;k++)if(CP.v[k]>CP.v[best])best=k;const c=CP.c[best]||'#ffffff',X0=q.x+j*cw,X1=q.x+e*cw,yB=L.y,yF=L.y+L.top,
   deep=mixHex(c,'#000000',.3),edge=mixHex(c,'#000000',.16);
  /* damp stain soaking into the stone round it */x.save();x.globalCompositeOperation='multiply';x.globalAlpha=.22;x.fillStyle='#5a4c3a';try{x.filter='blur(3px)'}catch(_){}x.beginPath();x.moveTo(X0-4,yB);for(let k=j;k<e;k++)x.lineTo(q.x+(k+.5)*cw,yB+reach(k)+4+(CP.sp[k]?L.h*.45:0));x.lineTo(X1+4,yB);x.closePath();x.fill();x.restore();
  /* the outline: back edge tucked into the frame's shadow, an irregular creeping front */
  const P2=new Path2D(),pts=[];for(let k=e-1;k>=j;k--)pts.push([q.x+(k+.5)*cw,yB+reach(k)]);P2.moveTo(X0-1,yB-1.5);P2.lineTo(X1+1,yB-1.5);P2.quadraticCurveTo(X1+1.5,(pts[0][1]+yB)/2,pts[0][0],pts[0][1]);
  for(let k=1;k<pts.length;k++){const m0=(pts[k-1][0]+pts[k][0])/2,m1=(pts[k-1][1]+pts[k][1])/2;P2.quadraticCurveTo(pts[k-1][0],pts[k-1][1],m0,m1)}const pl=pts[pts.length-1];P2.quadraticCurveTo(X0-1.5,(pl[1]+yB)/2,X0-1,yB-1.5);P2.closePath();
  /* body: richer and darker where it's deep (the back, where the runs pour in), lighter where it's thin at the front */
  x.save();x.fillStyle=c;x.fill(P2);x.clip(P2);
   {const g=x.createLinearGradient(0,yB-1.5,0,yF);g.addColorStop(0,deep);g.addColorStop(.35,mixHex(c,'#000000',.12));g.addColorStop(.75,c);g.addColorStop(1,mixHex(c,'#ffffff',.06));x.globalAlpha=.85;x.fillStyle=g;x.fillRect(X0-3,yB-2,X1-X0+6,L.top+4);x.globalAlpha=1}
   /* deeper still right under each pour */for(let k=j;k<e;k++)if(CP.in&&CP.in[k]>0){const xx=q.x+(k+.5)*cw,rw=3+CP.in[k]*2.5,rg=x.createRadialGradient(xx,yB,0,xx,yB,rw*2.2);rg.addColorStop(0,deep+'aa');rg.addColorStop(1,deep+'00');x.fillStyle=rg;x.fillRect(xx-rw*2.2,yB-2,rw*4.4,rw*2.4)}
   /* the stone's texture faintly through the film */{const im=IM;if(im&&IR){x.globalCompositeOperation='soft-light';x.globalAlpha=.35;x.drawImage(im,IR.x,IR.y,IR.w,IR.h);x.globalCompositeOperation='source-over';x.globalAlpha=1}}
   /* a slight unevenness where it levelled */{let r=(j*7919+e*104729)>>>0;const R2=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;for(let n=0;n<(X1-X0)/7;n++){const bx2=X0+R2()*(X1-X0),by2=yB+2+R2()*L.top*.8,rw=2+R2()*6;x.globalAlpha=.06+R2()*.07;x.fillStyle=R2()<.5?mixHex(c,'#ffffff',.4):deep;x.beginPath();x.ellipse(bx2,by2,rw,rw*.3,0,0,TAU);x.fill()}x.globalAlpha=1}
   /* REFLECTIONS (move as the phone tilts): the dark window frame mirrored just in front of the back edge, and a few soft patches of grey sky further forward */
   {const g=x.createLinearGradient(0,yB,0,yB+Math.min(5,L.top*.4));g.addColorStop(0,`rgba(18,22,26,${(.32*gl).toFixed(3)})`);g.addColorStop(1,'rgba(18,22,26,0)');x.fillStyle=g;x.fillRect(X0,yB,X1-X0,Math.min(5,L.top*.4))}
   {let r2=(j*31+e*17)>>>0;const R3=()=>(r2=(Math.imul(r2,1103515245)+12345)>>>0)/4294967296;for(let n=0;n<Math.max(1,(X1-X0)/38);n++){const gx=X0+8+R3()*(X1-X0-16)+tx*22,gw=7+R3()*16,gy=yB+L.top*(.32+R3()*.16),gh=.9+R3()*.9;x.save();x.translate(gx,gy);x.scale(gw,gh);const rg=x.createRadialGradient(0,0,0,0,0,1);rg.addColorStop(0,`rgba(226,232,236,${(.62*gl).toFixed(3)})`);rg.addColorStop(.5,`rgba(226,232,236,${(.24*gl).toFixed(3)})`);rg.addColorStop(1,'rgba(226,232,236,0)');x.fillStyle=rg;x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()}}
   /* the rim is the thinnest film: the stone shows through it, so it melts into the cill — no outline */x.globalCompositeOperation='destination-out';x.globalAlpha=.45;try{x.filter='blur(1.4px)'}catch(_){}x.lineWidth=3.2;x.strokeStyle='#000';x.stroke(P2);x.filter='none';x.globalCompositeOperation='source-over';
   /* just inside it, the meniscus reads a touch darker and more saturated */x.globalAlpha=.35;x.lineWidth=2.2;x.strokeStyle=edge;x.translate(0,-.8);x.stroke(P2);x.globalAlpha=1;
  x.restore();
  /* the runs pour in: each one widens into the puddle — one liquid, no join line */
  if(CP.in)for(let k=j;k<e;k++)if(CP.in[k]>0){const xx=q.x+(k+.5)*cw,w0=Math.max(.4,Math.min(1.6,CP.in[k]*.38)),w1=w0*1.65+.6,h=Math.min(5,Math.max(2.2,w0*3.2));x.fillStyle=CP.c[k]||c;x.beginPath();x.moveTo(xx-w0,yB-h);x.bezierCurveTo(xx-w0,yB-h*.35,xx-w0*1.1,yB-.8,xx-w1*1.2,yB+1.2);x.lineTo(xx+w1*1.2,yB+1.2);x.bezierCurveTo(xx+w0*1.1,yB-.8,xx+w0,yB-h*.35,xx+w0,yB-h);x.closePath();x.fill()}
  /* SPILL: a rounded lip of paint bulges over the front edge and the drip hangs from it */
  for(let k=j;k<e;k++)if(CP.sp[k]>0){const xx=q.x+(k+.5)*cw,sp=CP.sp[k],w=3+sp*4.5,lip=3+sp*4;x.fillStyle=mixHex(c,'#000000',.08);x.beginPath();x.moveTo(xx-w*1.6,yF-2.2);x.bezierCurveTo(xx-w*1.1,yF-1,xx-w,yF+lip*.6,xx-w*.55,yF+lip*.9);x.quadraticCurveTo(xx,yF+lip*1.25,xx+w*.55,yF+lip*.9);x.bezierCurveTo(xx+w,yF+lip*.6,xx+w*1.1,yF-1,xx+w*1.6,yF-2.2);x.closePath();x.fill();
   x.save();x.globalAlpha=.3*gl;x.fillStyle='rgba(226,232,236,1)';x.beginPath();x.ellipse(xx-w*.25+tx*3,yF+lip*.35,w*.35,.8,0,0,TAU);x.fill();x.restore()}
  j=e}}
/* a puddle is never a perfect ellipse: slightly lumpy edge, a little flatter along the bottom */
function wobEllipse(c,x,y,rx,ry,ph){const n=28;c.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,k=1+.09*Math.sin(a*3+ph)+.06*Math.sin(a*5+ph*2.3)+.04*Math.sin(a*2+ph*.7),px=x+Math.cos(a)*rx*k,py=y+Math.sin(a)*ry*k*(Math.sin(a)>0?.92:1.05);i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}
function ledgeHit(d,xw,col,re){if(d&&d.dcol)col=d.dcol;/* a colour-change ink pools on the ledge in its dry colour, not as black blobs */const L0=LDG();if(L0.stone)return cillHit(d,xw,col,re,L0);if(!L0.sl&&ledPoolAdd(d,xw,col,re))return true;const L={...L0,y:ledgeY(xw)},k=Math.floor(xw/7),p=(ledP[k]||0)+d.vol,bx=baked.x;ledP[k]=p;ledP[k-1]=(ledP[k-1]||0)+d.vol*.35;ledP[k+1]=(ledP[k+1]||0)+d.vol*.35;
 /* SLOPING HANDRAIL: paint can't sit on a slope — it lands on the rail, runs down along the top of it (a thin wet
    streak following the rail), wraps round and drops off the underside further down. No pools. */
 if(L0.sl){const a0=d.al&&d.al<.97?d.al:1,c0=col[0]==='#'?col:'#808080',fc=(f=>(d.mf||1)<.98?mixHex(f,'#'+surfAt(xw,ledgeY(xw)-2).mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),1-(d.mf||1)):f)(a0<1?mixHex(c0,'#ffffff',1-a0):c0)/* the pool is the same thin film as the runs feeding it */,dir=Math.sign(L0.sl)||1,run=8+d.vol*26+Math.random()*24,xe=Math.min(W-2,Math.max(2,xw+dir*run/Math.hypot(1,L0.sl))),w0=Math.max(.8,re*.9);
  bx.save();if(a0<1)bx.globalCompositeOperation='multiply';bx.fillStyle=fc;bx.strokeStyle=fc;bx.lineCap='round';
  /* the run arriving on the rail: a small wrap over the top */bx.beginPath();bx.ellipse(xw,L.y+1,w0*1.5,w0*1.1,Math.atan(L0.sl),0,TAU);bx.fill();
  /* streak along the upper face of the rail, thinning as it goes */const n=8;for(let q=0;q<n;q++){const t0=q/n,t1=(q+1)/n,x0=xw+(xe-xw)*t0,x1=xw+(xe-xw)*t1;bx.lineWidth=Math.max(.5,w0*.9*(1-t0*.6));bx.globalAlpha=.75*(1-t0*.5);bx.beginPath();bx.moveTo(x0,ledgeY(x0)+1.5);bx.lineTo(x1,ledgeY(x1)+1.5);bx.stroke()}
  bx.globalAlpha=1;/* gathers under the rail and hangs as a drop */const yb=ledgeY(xe)+L0.h;bx.beginPath();bx.moveTo(xe-w0*1.2,ledgeY(xe)+L0.h*.4);bx.quadraticCurveTo(xe-w0*1.3,yb+w0*1.2,xe,yb+w0*1.8);bx.quadraticCurveTo(xe+w0*1.3,yb+w0*1.2,xe+w0*1.2,ledgeY(xe)+L0.h*.4);bx.closePath();bx.fill();bx.restore();
  markInk(xw,L.y,re*2,d.id,col);markInk(xe,ledgeY(xe),re*2,d.id,col);
  if(d.vol>.25||Math.random()<.6){ledgeLetGo(xe,yb+w0*.5,Math.max(.45,d.vol*.85),d.r,fc);return true}return true}
 /* STONE CILL: porous — some of the liquid soaks in, leaving a darker damp stain spreading into the stone round the pool and down the face */
 if(L0.stone){const rr=8+d.vol*10+Math.min(14,p*2),g=bx.createRadialGradient(xw,L.y+4,0,xw,L.y+4,rr*1.6);g.addColorStop(0,'rgba(40,34,26,.22)');g.addColorStop(1,'rgba(40,34,26,0)');bx.save();bx.globalCompositeOperation='multiply';bx.fillStyle=g;bx.beginPath();bx.ellipse(xw,L.y+4+rr*.35,rr*1.6,rr*1.1,0,0,TAU);bx.fill();bx.restore()}
 /* paint spreads along the lip into one continuous bead (neighbouring arrivals merge), and coats the front face with a ragged lower edge */
 const sm=surfAt(xw,L.y-2).mean,a0=d.al&&d.al<.97?d.al:1,c0=col[0]==='#'?col:'#808080',fc=(f=>(d.mf||1)<.98?mixHex(f,'#'+surfAt(xw,ledgeY(xw)-2).mean.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),1-(d.mf||1)):f)(a0<1?mixHex(c0,'#ffffff',1-a0):c0)/* the pool is the same thin film as the runs feeding it */,
  rx=L0.stone?re*2.2+Math.min(40,d.vol*6+p*5.5):re*1.7+Math.min(22,d.vol*4.5+p*3.2),ry=L0.stone?Math.max(1.4,re)+Math.min(3.6,p*.7):Math.max(1.1,re*.9)+Math.min(2.8,p*.5);/* the pool grows as more runs arrive at the same spot — a deep flat stone cill holds a much wider pool *//* the pool grows as more runs arrive at the same spot */
 /* the run lands on the lip and spreads sideways into a thin bead (soft ends, no hard box), then rolls over the
    front edge as short rounded drops — not a sheet with a cut hem */
 bx.save();
 bx.fillStyle='rgba(0,0,0,.32)';bx.beginPath();bx.ellipse(xw+1,L.y+ry*.95+1.2,rx*1.02,Math.max(1.2,ry*.7),0,0,TAU);bx.fill();
 const mulL=a0<1||(d.ink&&d.ink.comp==='multiply');if(mulL)bx.globalCompositeOperation='multiply';bx.fillStyle=fc;wobEllipse(bx,xw,L.y-ry*.2,rx,ry,d.ph||0);bx.fill();/* a small rounded foot where the run sits on the lip, joined to the run above */bx.beginPath();bx.moveTo(xw-re,L.y-ry*2.4);bx.quadraticCurveTo(xw-re,L.y-ry*.6,xw-rx,L.y-ry*.2);bx.lineTo(xw+rx,L.y-ry*.2);bx.quadraticCurveTo(xw+re,L.y-ry*.6,xw+re,L.y-ry*2.4);bx.closePath();bx.fill();if(DYEINK[d.ty]&&!d.wet&&!L0.stone&&c0[0]==='#'){const P2=dpr,pw=Math.max(4,Math.ceil((rx*2.4+4)*P2)),ph=Math.max(4,Math.ceil((ry*4+6)*P2)),px0=Math.max(0,Math.floor((xw-rx*1.2-2)*P2)),py0=Math.max(0,Math.floor((L.y-ry*2.6-2)*P2));const pc=document.createElement('canvas');pc.width=pw;pc.height=ph;const px=pc.getContext('2d');px.setTransform(P2,0,0,P2,-px0,-py0);const lO=Math.min(1,d.ov||0),lDk=lum(hex(c0))<.3,lDeep=dyeDeep(c0,1.45+((lDk?.72:.55)+.25*lO)*.7);px.fillStyle=lDeep;px.beginPath();px.ellipse(xw,L.y-ry*.2,rx,ry,0,0,TAU);px.fill();px.beginPath();px.moveTo(xw-re,L.y-ry*2.4);px.quadraticCurveTo(xw-re,L.y-ry*.6,xw-rx,L.y-ry*.2);px.lineTo(xw+rx,L.y-ry*.2);px.quadraticCurveTo(xw+re,L.y-ry*.6,xw+re,L.y-ry*2.4);px.closePath();px.fill();bleedL.push({c:pc,x:px0,y:py0,t0:(d.st0||performance.now())+500,dur:8600,a:.95,comp:mulL?'multiply':null})}
 /* POOL: paint gathers on the lip and drapes over the front face — the more that arrives at a spot the deeper the drape
    hangs — with a soft, lobed lower edge (each lobe a drop about to fall), then it drips off the bottom */
 {const fw2=rx*.85,hem=L0.stone&&p<2.4?Math.min(L.h*.25,1.5+p*1.4):Math.min(L.h*1.05,L.h*.5+p*4+Math.random()*2),nl=Math.max(1,Math.min(4,Math.round(fw2/(re*2.2+2))));
  const drawPoolMask=(cx)=>{wobEllipse(cx,xw,L.y-ry*.2,rx,ry,d.ph||0);cx.fill();cx.beginPath();cx.moveTo(xw-re,L.y-ry*2.4);cx.quadraticCurveTo(xw-re,L.y-ry*.6,xw-rx,L.y-ry*.2);cx.lineTo(xw+rx,L.y-ry*.2);cx.quadraticCurveTo(xw+re,L.y-ry*.6,xw+re,L.y-ry*2.4);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(xw-fw2-ry,L.y-ry*.2);cx.quadraticCurveTo(xw-fw2,L.y,xw-fw2,L.y+hem*.35);for(let k2=0;k2<nl;k2++){const x0=xw-fw2+fw2*2*k2/nl,x1=xw-fw2+fw2*2*(k2+1)/nl,dep=hem*(k2===((nl/2)|0)?1:.6+.35*Math.abs(Math.sin(k2*2.1+d.ph)));cx.lineTo(x0,L.y+dep*.75);cx.bezierCurveTo(x0,L.y+dep*1.05,x1,L.y+dep*1.05,x1,L.y+dep*.75)}cx.quadraticCurveTo(xw+fw2,L.y,xw+fw2+ry,L.y-ry*.2);cx.closePath();cx.fill()};
  bx.beginPath();bx.moveTo(xw-fw2-ry,L.y-ry*.2);bx.quadraticCurveTo(xw-fw2,L.y,xw-fw2,L.y+hem*.35);
  for(let k2=0;k2<nl;k2++){const x0=xw-fw2+fw2*2*k2/nl,x1=xw-fw2+fw2*2*(k2+1)/nl,dep=hem*(k2===((nl/2)|0)?1:.6+.35*Math.abs(Math.sin(k2*2.1+d.ph)));bx.lineTo(x0,L.y+dep*.75);bx.bezierCurveTo(x0,L.y+dep*1.05,x1,L.y+dep*1.05,x1,L.y+dep*.75)}
  bx.quadraticCurveTo(xw+fw2,L.y,xw+fw2+ry,L.y-ry*.2);bx.closePath();bx.fill();
  /* Stamp exact pool & lobed drape into live tilt-reactive highlight layers (no static white patch shining over it) */
  if(!d.soft&&!d.wash&&!d.et){
   const wkKey=d.wk||d.ty||'stain',wObj=WET[wkKey]?wetC(wkKey):null;
   if(wObj){const wx=wObj.x;wx.save();wx.fillStyle='#fff';wx.globalAlpha=Math.min(1,.88*a0);drawPoolMask(wx);wx.restore();wObj.active=true;wObj.t0=performance.now();wObj.until=Math.max(wObj.until||0,performance.now()+(TAUS[wkKey]||1.5)*4800)}
   if(wgOn2&&GLW){const gx=GLW.getContext('2d');gx.save();gx.setTransform(dpr,0,0,dpr,0,0);gx.fillStyle='#fff';gx.globalAlpha=Math.min(1,.85*a0);drawPoolMask(gx);gx.restore()}
   if(satOn&&SAT&&!L0.stone){const sx=SAT.getContext('2d');sx.save();sx.setTransform(dpr,0,0,dpr,0,0);sx.fillStyle='#fff';sx.globalAlpha=Math.min(1,.82*a0);drawPoolMask(sx);sx.restore()}
   if(glossOn&&glL.c.width&&!L0.stone){const glx=glL.x;glx.save();glx.fillStyle='#fff';glx.globalAlpha=Math.min(1,.85*a0);drawPoolMask(glx);glx.restore();glDirty=true}
   if((d.ink&&(d.ink.chrome||d.ink.future||METAL[c0]))||(d.props&&d.props.pearl)){const _prlL=!!(d.props&&d.props.pearl),mxL=need(metal).x;mxL.save();mxL.fillStyle='#fff';mxL.globalAlpha=((d.ink&&d.ink.chrome?1:_prlL?.62:d.ink&&d.ink.future?.2:.66))*a0;drawPoolMask(mxL);mxL.restore();metalOn=true;shineDirty=true}
   lForce=true;slForce=true;
  }
 }
 bx.restore();
 markInk(xw,L.y,rx,d.id,col);{const ix=idm.x;ix.save();ix.fillStyle=`rgb(${d.id*20},0,0)`;ix.fillRect(xw-rx,L.y-ry,rx*2,L.h+ry);ix.restore()}
 const ovf=L0.stone?2.4:.9;/* the stone cill is deep and flat: it fills up and spreads before it spills over the edge */if(p>ovf){/* the pool is over the brim: the excess runs over the lip as a thread, then drips as it slows (see ledgeSpill) */ledgeSpill(xw,L.y+L.h*.95,p-ovf,d.r,col);ledP[k]=ovf;if(ledP[k-1]>ovf)ledP[k-1]=ovf;if(ledP[k+1]>ovf)ledP[k+1]=ovf;return true}
 return true}
const C=8;let GW=1,GH_=1,water=new Float32Array(1),waterOn=false;const waterCv=document.createElement('canvas'),wctx=waterCv.getContext('2d');const mist=[];
let wg=new Float32Array(1),wt=new Float32Array(1),wgOn=false;
function markWet(x,y,r,amt,tau){for(let gy=Math.max(0,Math.floor((y-r)/C));gy<=Math.min(GH_-1,Math.floor((y+r)/C));gy++)for(let gx=Math.max(0,Math.floor((x-r)/C));gx<=Math.min(GW-1,Math.floor((x+r)/C));gx++){const dx=gx*C+C/2-x,dy=gy*C+C/2-y;if(dx*dx+dy*dy<(r+C*.5)*(r+C*.5)){const i=gy*GW+gx;if(amt>=wg[i]){wg[i]=amt;wt[i]=tau}}}wgOn=true}
let washG=new Float32Array(1),buffPass=new Float32Array(1),inkG=new Uint8Array(1),colG=[];
function markInk(x,y,r,ti,col,fresh){for(let gy=Math.max(0,Math.floor((y-r)/C));gy<=Math.min(GH_-1,Math.floor((y+r)/C));gy++)for(let gx=Math.max(0,Math.floor((x-r)/C));gx<=Math.min(GW-1,Math.floor((x+r)/C));gx++){const dx=gx*C+C/2-x,dy=gy*C+C/2-y;if(dx*dx+dy*dy<(r+C*.5)*(r+C*.5)){const i=gy*GW+gx;inkG[i]=ti;colG[i]=col;buffPass[i]=0;if(fresh){washG[i]=0}}}}
