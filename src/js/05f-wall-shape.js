
/* THE REAL SHAPE OF EACH WALL, marked off its own photo. The app used to guess shape from light and dark, so a rust stain, a sticker's
   lettering or the lamp's glow steered a run as if it were a groove, and a bolt disappeared as soon as it was painted over.
   Everything is in the photo's own pixels, keyed by wall and photo size (a phone and an iPad can have different photos):
   bolt [x,y,radius], v upright gap [x,y0,y1,width], h level gap [y,x0,x1,width], rib an old dried run [x,y0,y1,width],
   box a raised plate or vent slat [x0,y0,x1,y1], edge the edge of a strip [x0,y0,x1,y1,width] */
const boltCol=(x,r,...ys)=>ys.map(y=>[x,y,r]);
const WALLSHAPE={
 'unit|900x1600':{bolt:[...boltCol(276.5,6,119,288,458,629,801,973,1144,1316,1487),...boltCol(301,6,119,287,459,630,801,1144,1315,1487),...boltCol(600,6,119,285,458,632,801,973,1143,1314),...boltCol(624.5,6,119,286,458,629,801,973,1143,1315,1487),[130,108,6],[452,108,6],[770,107,6],[130,1515,6],[453,1513,6],[773,1512,6]],
  v:[[290,93,1525,5],[612,93,1525,5]],h:[[93,0,900,6],[1525,0,900,6]]},
 'gbox|900x1600':{bolt:[[376,219,12],[376,1432,12]],v:[[22,78,1565,8],[421,78,1565,8],[472,78,1565,8],[874,78,1565,8]],h:[[78,22,421,7],[78,472,874,7],[1565,22,421,7],[1565,472,874,7]],
  box:[...[138,161,185,209].flatMap(y=>[[178,y-9,262,y+9],[635,y-8,718,y+10]]),...[1434,1459,1483,1505].flatMap(y=>[[180,y-9,265,y+9],[633,y-9,718,y+9]]),[0,193,90,231],[806,192,900,231],[0,1413,90,1452],[805,1413,900,1452]],
  rib:[[618,360,1312,6],[646,440,1190,5],[677,440,920,5],[684,430,1400,6],[751,480,598,5]]},
 'gbox|1600x1200':{bolt:[[745,204,10],[745,976,10]],v:[[100,97,1072,7],[782,97,1072,7],[824,97,1074,7],[1506,97,1072,7]],h:[[97,100,782,6],[97,824,1506,6],[1074,100,782,6],[1075,824,1506,6]],
  box:[...[144,160,177,194].flatMap(y=>[[405,y-6,475,y+7],[1133,y-6,1202,y+7]]),...[979,996,1014,1031].flatMap(y=>[[407,y-6,476,y+7],[1133,y-6,1202,y+7]]),[70,172,159,224],[1451,173,1538,224],[70,951,159,1002],[1448,950,1536,1003]],
  rib:[[943,340,892,5],[965,330,820,4],[995,330,480,4],[1001,330,1050,5],[1055,350,416,4]]},
 'rbox|1400x1400':{bolt:[[48,244,11],[48,296,10],[48,1210,11],[48,1262,10],[955,530,10]],v:[[928,140,1400,9]],h:[[150,0,924,6]],box:[[885,255,943,318],[921,310,978,376],[887,1178,945,1244],[921,1236,980,1301],[870,714,933,816]]},
 'night|941x1672':{bolt:[...boltCol(79.7,5.5,264,392,528,763),...boltCol(113.7,5.5,238,392,562,747,982,1139,1319,1471),...boltCol(832.5,5.5,269,428,575,758,948,1123,1311,1476),...boltCol(866.5,5.5,379,572,760,998,1314,1466)],v:[[97,130,1520,5],[849.5,260,1520,5]]},
 'night|2781x1672':{bolt:[...boltCol(1000,7,262,393,476,524,757,940,1318),...boltCol(1034,7,236,393,562,749,981,1140,1319,1469),...boltCol(1752,7,271,427,576,758,949,1122,1310,1469),...boltCol(1787,7,377,568,758,999,1192,1313,1481)],v:[[1016,140,1525,6],[1769,250,1525,6]]},
 'unit|2048x1536':{h:[164,221,279,336,394,452,511,569,627,684,742,800,858,917,974,1032,1089,1147,1204,1262,1320,1378,1438].map(y=>[y+1,48,1996,6])},
 /* the box van: its back shutter (phones), every joint traced across the photo as it really runs, and its flat side (iPad and wide screens) with only the scrapes that catch paint */
 'van|852x1846':{hs:[[138,168,852,169.5,3],[138,211.5,852,213,3],[138,243,852,243,3],[138,275.5,852,275.5,3],[138,307.5,852,307.5,3],[138,340,852,341.5,3],[138,371,852,371,3],[138,399,852,399,3],[138,431,852,431,3],[138,463,852,463,3],[138,495,852,495,3],[138,525,852,525,3],[138,556.5,852,555,3],[138,587,852,587,3],[138,617,852,618.5,3],[138,655.5,852,657,3],[138,690.5,852,685,3],[138,722,852,713,3],[138,756,852,741,3],[138,785,852,770,3],[138,797.5,852,797.5,3],[138,829,852,828,3],[138,860.5,852,857.5,3],[138,890.5,852,888,3],[138,921,852,918.5,3],[138,951.5,852,947.5,3],[138,976.5,852,974,3],[138,1007,852,1005,3],[138,1037.5,852,1035,3],[138,1068,852,1064.5,3],[138,1098.5,852,1094.5,3],[138,1129.5,852,1126,3],[138,1160,852,1154.5,3],[138,1189.5,852,1184,3],[138,1218.5,852,1212.5,3],[138,1238,852,1240,3],[138,1256,852,1256,3],[138,1289,852,1284,3]],edge:[[274,573,357,511,2],[335,908,424,818,2]]},
 'van|1448x1086':{edge:[[191,370,235,347,1.6],[580,457,624,446,1.6],[323,488,347,486,1.6],[1047,406,1086,404,1.6],[1198,264,1286,227,1.6],[1190,486,1280,486,1.6],[362,691,418,690,1.6],[410,722,500,721,1.6],[865,426,985,427,1.6],[317,652,370,650,1.6],[622,745,677,744,1.6],[267,576,315,570,1.6]]},
 'tube|1100x1956':{bolt:[[222,88,8],[250,264,8],[265,432,8],[211,489,8],[342,489,8],[616,489,8],[896,489,8],[270,562,8],[273,861,8],[278,1156,8],[283,1492,8],[281,1790,8],[288,1867,8],[348,1862,8],[615,1862,8],[884,1862,8],[962,565,8],[957,860,8],[954,1153,8],[948,1487,8],[945,1785,8],[967,436,8]],
  edge:[[94,470,979,470,7],[94,509,979,509,7],[252,510,265,1842,7],[291,510,304,1842,7],[946,510,930,1841,7],[979,510,960,1841,7],[95,1844,960,1844,7],[95,1879,960,1879,7],[197,56,249,468,7],[238,56,285,468,7]]},
 'tube|2320x1600':{bolt:[[370,434,9],[495,434,9],[858,433,9],[1222,433,9],[1585,433,9],[1946,434,9],[427,501,9],[431,777,9],[436,1051,9],[441,1322,9],[505,1389,9],[862,1389,9],[1224,1389,9],[1580,1386,9],[1935,1385,9],[447,1394,9],[2009,502,9],[2005,776,9],[2001,1045,9],[1996,1314,9],[366,78,9],[401,231,9],[421,382,9],[2015,384,9]],
  edge:[[205,416,2025,416,8],[205,451,2025,451,8],[206,1373,2009,1366,8],[206,1403,2009,1400,8],[411,454,425,1371,8],[446,454,462,1371,8],[1994,454,1979,1366,8],[2024,454,2009,1400,8],[341,50,407,415,8],[376,50,441,415,8]]}};
/* these are flat sheets: their marks and scratches are only marks */
const WALLFLAT=new Set(['plastic','wplastic']);
/* the iPad's night wall is a wider picture with the phone photo in its middle: its shapes are marked on the wide one */
function shapeWide(s,im){const b=bands[0],q=s.id==='night'&&photoRect('night',im,b.w,b.h);return q&&q.ipadFullWall?{k:q.w/im.width,x:b.x+q.x-(2781-im.width)/2*q.w/im.width,y:b.y+q.y}:null}
function wallShape(s){const im=s&&bands&&bands[0]&&phFor(s.id);return im&&shapeWide(s,im)?WALLSHAPE['night|2781x1672']:im?WALLSHAPE[s.id+'|'+im.width+'x'+im.height]||null:null}
/* draw the shapes in the photo's own space, then lay that picture out exactly as the photo itself is laid out */
function shapeLayer(s,w,h,draw){const b=bands[0],im=phFor(s.id),wide=shapeWide(s,im);
 if(wide){const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d',{willReadFrequently:true});g.scale(w/W,h/H);g.translate(wide.x,wide.y);g.scale(wide.k,wide.k);g.lineCap='butt';draw(g);return o}
 const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
 const x=c.getContext('2d');x.scale(c.width/im.width,c.height/im.height);x.lineCap='butt';draw(x);
 const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d',{willReadFrequently:true});g.scale(w/W,h/H);drawPhoto(g,c,b.x,b.y,b.w,b.h,s.id);freeC(c);return o}
/* What steers a run: + is raised, - is sunk, in the same units the photo reading used. null: read the photo as before */
function shapeRelief(s,w,h){
 if(!bands[0]||bands[0].s!==s&&bands[0].s.id!==s.id||W<2)return null;if(WALLFLAT.has(s.id))return new Float32Array(w*h);
 const out=c=>{const d=c.getContext('2d').getImageData(0,0,w,h).data,m=new Float32Array(w*h);for(let i=0;i<w*h;i++)m[i]=clamp((d[i*4]-d[i*4+2])/255*d[i*4+3]/255*2.5,-2.5,2.5);freeC(c);return m};
 /* red raises, blue sinks; wide faint strokes first so a groove has shoulders */
 const soft=(x,col,wd,path)=>{for(const [k,a] of [[3.2,.22],[2,.35],[1,.9]]){x.strokeStyle=`rgba(${col},${a})`;x.lineWidth=wd*k;x.beginPath();path();x.stroke()}};
 if(s.id==='passage'){joint142(W/2,H/2);const g=grid142;if(!g||g.b!==bands[0])return null;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.scale(w/W,h/H);
  const wd=clamp(g.k*3,1.4,3.4);for(const y of g.ys)soft(x,'0,0,255',wd,()=>{x.moveTo(0,y);x.lineTo(W,y)});g.xs.forEach((L,i)=>{const a=i?g.ys[i-1]:null,b=g.ys[i];if(a==null||b==null||!L)return;for(const v of L)soft(x,'0,0,255',wd,()=>{x.moveTo(v,a);x.lineTo(v,b)})});return out(c)}
 const S=wallShape(s);if(!S)return null;
 return out(shapeLayer(s,w,h,x=>{
  for(const [v,a,b,wd] of S.v||[])soft(x,'0,0,255',wd,()=>{x.moveTo(v,a);x.lineTo(v,b)});for(const [v,a,b,wd] of S.h||[])soft(x,'0,0,255',wd,()=>{x.moveTo(a,v);x.lineTo(b,v)});for(const [a,b,c,d,wd] of S.hs||[])soft(x,'0,0,255',wd,()=>{x.moveTo(a,b);x.lineTo(c,d)});
  for(const [v,a,b,wd] of S.rib||[])soft(x,'150,0,0',wd,()=>{x.moveTo(v,a);x.lineTo(v,b)});
  for(const [a,b,c,d] of S.box||[]){x.fillStyle='rgba(190,0,0,.9)';x.fillRect(a,b,c-a,d-b)}
  for(const [u,v,r] of S.bolt||[])for(const [k,a] of [[1.7,.3],[1.3,.5],[.9,1]]){x.fillStyle=`rgba(255,0,0,${a})`;x.beginPath();x.arc(u,v,r*k,0,TAU);x.fill()}}))}
/* PAINTED-OVER SHAPES STILL SHOW. The photo's own light and shade on a bolt, a hinge, a vent or a seam's lip, taken against the wall round it,
   is laid back over the ink there. One picture per wall layout; the ink only cuts it out. */
let formC=null,formKey='',formOut=null,formAt=-1e9,formTO=0;
function buildForm(){const s=bands&&bands[0]&&bands[0].s,S=s&&wallShape(s),key=S?[s.id,W,H,bg.c.width,grainV].join():'';if(key===formKey)return formC;formKey=key;if(formC)freeC(formC);formC=null;if(!S||!bg.c.width)return null;
 try{const w=bg.c.width,h=bg.c.height,mk=shapeLayer(s,w,h,x=>{const line=(a,b,c,d,wd)=>{for(const [k,al] of [[1.9,.35],[1.25,.75]]){x.globalAlpha=al;x.lineWidth=wd*k;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}x.globalAlpha=1};x.strokeStyle=x.fillStyle='#fff';
   for(const [v,a,b,wd] of S.v||[])line(v,a,v,b,wd*1.7);for(const [v,a,b,wd] of S.h||[])line(a,v,b,v,wd*1.7);for(const [v,a,b,wd] of S.rib||[])line(v,a,v,b,wd*1.5);for(const e of S.edge||[])line(...e);for(const [a,b,c,d,wd] of S.hs||[])line(a,b,c,d,wd*1.7);
   for(const [a,b,c,d] of S.box||[])for(const [p,al] of [[5,.4],[2.5,.6],[0,1]]){x.globalAlpha=al;x.beginPath();x.rect(a-p,b-p,c-a+2*p,d-b+2*p);x.fill()}
   for(const [u,v,r] of S.bolt||[])for(const [k,al] of [[1.75,.35],[1.45,.6],[1.15,1]]){x.globalAlpha=al;x.beginPath();x.arc(u,v,r*k,0,TAU);x.fill()}x.globalAlpha=1});
  /* the wall's own tone round each part, read at a quarter size and leaving the parts themselves out */
  const mx=mk.getContext('2d'),M=mx.getImageData(0,0,w,h),D=M.data,A=bg.x.getImageData(0,0,w,h).data,n=w*h,u=Math.ceil(w/4),v=Math.ceil(h/4),L=new Float32Array(u*v),K=new Float32Array(u*v),lum4=z=>A[z]*.3+A[z+1]*.59+A[z+2]*.11;
  for(let y=0;y<v;y++)for(let x=0;x<u;x++){const z=(Math.min(h-1,y*4+2)*w+Math.min(w-1,x*4+2))*4,k=1-D[z+3]/255;K[y*u+x]=k;L[y*u+x]=lum4(z)*k}
  const r=Math.max(2,Math.round(13*dpr/4)),bl=texCov(L,u,v,r),bk=texCov(K,u,v,r);
  for(let i=0;i<n;i++){const z=i*4,a=D[z+3]/255;if(a<.02)continue;const l=lum4(z),g=(((i/w|0)>>2)*u)+((i%w)>>2),base=bk[g]>.02?bl[g]/bk[g]:l,q=(l+7)/(base+7);
   if(q<1){D[z]=D[z+1]=D[z+2]=8;D[z+3]=255*a*clamp((1-q-.03)*1.05,0,.78)}else{D[z]=D[z+1]=D[z+2]=255;D[z+3]=255*a*clamp((q-1.03)*.42,0,.42)}}
  mx.putImageData(M,0,0);formTiles=findFormTiles(D,w,h);formC=mk}catch(_){formC=null}return formC}
/* The shapes cover a sliver of the wall, so only the patches that hold one are ever touched, and only where there is ink: laying the
   whole screen twice a frame for a few bolts was over half the cost of drawing. Patches are in the wall canvas's own pixels. */
let formTiles=[];
function findFormTiles(D,w,h){
 const n=64,out=[];for(let ty=0;ty<h;ty+=n)for(let tx=0;tx<w;tx+=n){let x0=w,y0=h,x1=-1,y1=-1;const yb=Math.min(h,ty+n),xb=Math.min(w,tx+n);
  for(let y=ty;y<yb;y++)for(let x=tx,z=(y*w+tx)*4+3;x<xb;x++,z+=4)if(D[z]>5){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1>=0)out.push([x0,y0,x1-x0+1,y1-y0+1])}
 return out
}
function inkOnTile(t){
 const D=dpr;if(stroke&&!demo&&tool==='draw'&&t[0]<=(stroke.x1+4)*D&&t[0]+t[2]>=(stroke.x0-4)*D&&t[1]<=(stroke.y1+4)*D&&t[1]+t[3]>=(stroke.y0-4)*D)return true;
 const a=Math.max(0,Math.floor(t[0]/D/C)-1),b=Math.min(GW-1,Math.floor((t[0]+t[2])/D/C)+1),c=Math.max(0,Math.floor(t[1]/D/C)-1),d=Math.min(GH_-1,Math.floor((t[1]+t[3])/D/C)+1);
 for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)if(inkG[y*GW+x])return true;return false
}
function drawWallForm(x){const f=formC;if(!f||!bands[0]||!formKey.startsWith(bands[0].s.id+','))return;const BW=baked.c.width,BH=baked.c.height,now=performance.now();if(!BW||f.width!==BW||f.height!==BH)return;
 const due=!formOut||formOut.width!==BW||formOut.height!==BH||formOut._k!==formKey||now-formAt>=(down?140:90);if(!due&&!formTO)formTO=setTimeout(()=>{formTO=0;dirty=true},150);
 if(due){formAt=now;if(!formOut)formOut=document.createElement('canvas');if(formOut.width!==BW||formOut.height!==BH){formOut.width=BW;formOut.height=BH}formOut._k=formKey;
  const g=formOut.getContext('2d'),live=stroke&&!demo&&tool==='draw';formOut._on=formTiles.filter(inkOnTile);
  for(const [a,b,w,h] of formOut._on){g.save();g.beginPath();g.rect(a,b,w,h);g.clip();g.globalCompositeOperation='copy';g.drawImage(idm.c,a,b,w,h,a,b,w,h);if(live){g.globalCompositeOperation='source-over';g.drawImage(liveLine647(),a,b,w,h,a,b,w,h)}g.globalCompositeOperation='source-in';g.drawImage(f,a,b,w,h,a,b,w,h);g.restore()}}
 if(!formOut._on||!formOut._on.length)return;
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;for(const [a,b,w,h] of formOut._on)x.drawImage(formOut,a,b,w,h,a,b,w,h);x.restore()}
