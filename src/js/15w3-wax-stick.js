// THE PAINT STICK (the owner's screen recording of real ones on a painted panel, rusty steel, a train window and a sprayed wall). It is solid paint, rubbed on
// like a crayon: it only catches the high spots of the wall. The middle of the line is nearly solid, the edges break up into the grain, one side more than the
// other, and a quick hand skips. On glass there is no grain to catch, so it goes on nearly even and a little see-through. A second line fills the gaps the
// first one left. Nothing is wet, so nothing runs. The point wears down flat as it is used, and the line gets wider (pen.sw).
const waxStick637=()=>!!(pen&&pen.id==='stick13'&&INK[pen.ink].solid&&!pen.multi);
const waxTooth637=s=>s?s.id==='glass'||s.id==='shop'||s.id==='tmap'||s.id==='mirror'||s.glassZone?.16:clamp(.40+2.0*(s.rough||0)+.5*(s.absorb||0),.40,1):.45;/* how much grain there is to catch on */
/* The line widens as the point wears flat. On a phone only a little (648, the owner: "the pen stick shouldn't be as big"): in his video of real tags the line is
   about a fourteenth of the letter, worn or not. An iPad's letters are twice the size, so there it keeps the full range. */
function stickWear648(sw,wide){const k=Math.sqrt(clamp(sw));return wide?.42+.58*k:.48+.30*k}
const WAXN637=256,waxField637=[],waxTile637=new Map();
// the grain: the same for every line on a wall, mixed with a part that differs from line to line (v), so crossings fill in
function waxGrain637(v){
 if(waxField637[v])return waxField637[v];const N=WAXN637,u=Math.max(1,MM*dpr),rnd=q=>{let k=q*7919+101;return()=>(k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296},oct=(F,mm,amp,r)=>{const g=Math.max(3,Math.min(N/1.6,Math.round(N/(mm*u)))),G=Float32Array.from({length:g*g},r);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*g,fy=y/N*g,x0=fx|0,y0=fy|0,a=sm(fx-x0),b=sm(fy-y0),x1=(x0+1)%g,y1=(y0+1)%g;F[y*N+x]+=amp*((G[y0*g+x0]*(1-a)+G[y0*g+x1]*a)*(1-b)+(G[y1*g+x0]*(1-a)+G[y1*g+x1]*a)*b)}};
 const F=new Float32Array(N*N),a=rnd(3),b=rnd(20+v);oct(F,.55,.17,a);oct(F,.22,.34,a);oct(F,.12,.30,a);oct(F,.26,.16,b);oct(F,.12,.28,b);const S=Float32Array.from(F).sort(),O=new Float32Array(N*N);
 /* turned into ranks, so "cover 70%" really covers 70% */for(let i=0;i<N*N;i++){let l=0,h=N*N;while(l<h){const m=(l+h)>>1;S[m]<F[i]?l=m+1:h=m}O[i]=l/(N*N)}return waxField637[v]=O}
function waxPat637(col,v,lv){/* lv: tenths of the wall that take paint */
 if(lv>=10)return col;const k=col+v+'|'+lv+'|'+dpr+'|'+MM.toFixed(2);let p=waxTile637.get(k);if(p)return p;const N=WAXN637,F=waxGrain637(v),c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),I=x.createImageData(N,N),d=I.data,C=hex(col),t=lv/10;
 for(let i=0,o=0;i<N*N;i++,o+=4){d[o]=C[0];d[o+1]=C[1];d[o+2]=C[2];d[o+3]=255*clamp((t-F[i])/.10+.5)}x.putImageData(I,0,0);p=stk.x.createPattern(c,'repeat');freeC(c);try{p.setTransform(new DOMMatrix().scale(1/dpr))}catch(_){}
 waxTile637.set(k,p);if(waxTile637.size>72)waxTile637.delete(waxTile637.keys().next().value);return p}
// how much of the wall takes paint at q, the distance out from the middle of the line (0 to 1)
function waxCover637(q,tooth,fast,press,drift,solid){if(solid)return clamp(1.14-(.38+.35*tooth)*clamp((q-.84)/.20)-.10*fast*tooth*clamp((q-.6)/.3));/* warm and well rubbed in: solid right across, only the rim is dry */const mid=1.10-.32*tooth-.30*fast*(.3+tooth)-.24*(.5-press)*tooth+.22*drift*tooth,w=.14+.52*tooth,edge=clamp((q-(1-w))/w);return clamp(mid-(.34+.50*tooth)*edge)}
const WAXRING637=[1.04,.96,.87,.77,.65,.50];
/* Two kinds of line (642, the owner's second clip of a real stick on a white panel): some lie flat and solid at one even width, crisp down one side with a
   fine dry fringe down the other; the rest are the classic grainy ones. Drawn from a bag of four, two of each, so a tag always gets a mix. */
let waxKind642=null,waxBag642=[];
function waxSolid642(){if(playOn)return pen&&pen._waxSolid642||0;if(waxKind642===null){if(!waxBag642.length)waxBag642=[1,1,0,0].map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);waxKind642=waxBag642.pop()}return waxKind642}
/* A phone's graphics chip hates changing picture for every dab (641: six small textured discs a dab, over two thousand a line, and it lagged on every
   wall). Dabs are only noted down here. Once a frame, just before the screen is drawn, the stretch since the last frame is laid as a few wide lines. */
function waxStamp637(x,y,s,spd,col){
 const r=R()*curScale;if(typeof col!=='string'||col[0]!=='#')col='#888888';if(!stroke)return;let W=stroke.wax637;if(!W)W=stroke.wax637={v:Math.random()*2|0,x,y,d:0,k:0,n:Math.random()*900,q:[],solid:demo?0:waxSolid642()};
 const step=Math.hypot(x-W.x,y-W.y);W.d+=step;W.x=x;W.y=y;W.k+=(sm(clamp((spd/screenPace610()-.25)/1.5))-W.k)*.14;
 W.col=col;W.tooth=waxTooth637(s);W.press=clamp(pressNow);W.q.push(x,y,r);W.len=(W.len||0)+step;
 /* a crumb now and then */if(!demo&&Math.random()<.035*W.tooth*(1+W.k)){const a=Math.random()*TAU,q=r*(1.1+Math.random()*.5);(W.cr||(W.cr=[])).push(x+Math.cos(a)*q,y+Math.sin(a)*q,(.12+.16*Math.random())*Math.max(1.6,MM))}
 if(W.len>r*.9)waxLay641(W)}
/* What makes it read as rubbed paint and not as speckle (643, the owner: "still feels a bit not quite right"; checked against close-ups of his clips):
   the low spots of the wall hold a thin film of the colour, only the deepest stay bare; one line goes from solid to dry and back, solid where the stick
   lands and turns, drier along a long pull; and the paint sits heavier in a lane or two along the line, towards one side. */
let waxFilm643=null;
/* THE LIVE LINE STAYS ON THE GRAPHICS CHIP (647, the owner: "the paint stick still has lag on shop window"). The shared line layer is read back every time any
   line is finished, and phones then keep it on the slow side and send the whole of it across for every frame. The stick's own layers are only ever drawn, never
   read; the line is copied to the shared layer once, when the pen lifts. */
let waxLive647=null;const waxOnly647=c=>c.getContext('2d',{willReadFrequently:false});
function waxFresh647(c){if(!c)c=document.createElement('canvas');if(c.width!==stk.c.width||c.height!==stk.c.height){c.width=stk.c.width;c.height=stk.c.height}else{const f=waxOnly647(c);f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,c.width,c.height)}return c}
const liveLine647=()=>!demo&&stroke&&stroke.wax637&&stroke.wax637.live?waxLive647:stk.c;
function waxHand647(){const W=stroke&&stroke.wax637;if(demo||!W||!W.live)return;W.live=0;const x=stk.x;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(waxLive647,0,0);x.restore()}
/* THE REAL WALL UNDER THE STICK (644, his idea agreed: "would the stick react to different surface material and how?"). The wall photo is read once, while the
   hand is still, and its low spots (rust, scratches, chips, grout, slat joints: darker than what is round them) are kept as three masks, deepest first.
   Every stretch of line misses the deepest; a dry stretch misses more; a quick one also skips just past a ridge. Glass, perspex and paper have no low spots. */
const WAXFLAT644={glass:1,shop:1,tmap:1,mirror:1,sticker:1};
let waxWall644={key:'',m:null,t:0};
const waxKey644=()=>cur&&bg.c.width?cur.id+'|'+bg.c.width+'x'+bg.c.height+'|'+grainV:'';
function waxForget644(){const w=waxWall644;if(w.m)for(const c of w.m)freeC(c);w.m=null;w.key='';clearTimeout(w.t);w.t=0}
function waxLook644(){/* asked from the frame loop: only with a stick in the hand, and never while it is writing */
 const w=waxWall644;if(w.t||down||demo||!waxStick637()||!cur)return;if(w.key===waxKey644())return;w.t=setTimeout(()=>{w.t=0;if(down||!waxStick637())return;try{waxRead644()}catch(_){waxWall644.key=waxKey644()}},260)}
// how far each point lies below its surroundings, as a share of the local brightness, so a dark wall reads as well as a pale one
function waxDepth644(L,w,h,n){const blur=(F,k)=>{const G=new Float32Array(w*h),O=new Float32Array(w*h);for(let y=0;y<h;y++){let a=0,c=0;for(let x=-k;x<w;x++){if(x+k<w){a+=F[y*w+x+k];c++}if(x-k-1>=0){a-=F[y*w+x-k-1];c--}if(x>=0)G[y*w+x]=a/c}}for(let x=0;x<w;x++){let a=0,c=0;for(let y=-k;y<h;y++){if(y+k<h){a+=G[(y+k)*w+x];c++}if(y-k-1>=0){a-=G[(y-k-1)*w+x];c--}if(y>=0)O[y*w+x]=a/c}}return O},B=blur(L,n),D=new Float32Array(w*h);for(let i=0;i<w*h;i++)D[i]=(B[i]-L[i])/(B[i]+26);return D}
// where to cut for each mask: at most this share of the wall, and never the faint noise of a flat one
function waxCuts644(D){const S=[];for(let i=0;i<D.length;i+=17)S.push(D[i]);S.sort((a,b)=>b-a);const at=q=>S[Math.floor(S.length*q)];const deep=Math.min(.27,Math.max(.16,at(.035)))/* a real joint always counts, however many there are */,mid=Math.min(deep*.7,Math.max(.075,at(.11)));return [deep,mid,Math.min(mid*.7,Math.max(.032,at(.27)))]}
function waxRead644(){
 const key=waxKey644();waxForget644();waxWall644.key=key;if(WAXFLAT644[cur.id]||waxTooth637(cur)<.3)return;
 const k=Math.min(.75,Math.sqrt(1e6/(bg.c.width*bg.c.height))),w=Math.round(bg.c.width*k),h=Math.round(bg.c.height*k),t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(bg.c,0,0,w,h);const d=x.getImageData(0,0,w,h).data,L=new Float32Array(w*h);freeC(t);
 for(let i=0;i<w*h;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const D=waxDepth644(L,w,h,Math.max(3,Math.round(MM*dpr*k*.9))),T=waxCuts644(D),M=[];
 try{const Z=glassZones(),q=w/W;if(Z)for(const z of Z)for(let y=Math.max(0,Math.floor(z[1]*q));y<Math.min(h,Math.ceil(z[3]*q));y++)D.fill(0,y*w+Math.max(0,Math.floor(z[0]*q)),y*w+Math.min(w,Math.ceil(z[2]*q)))}catch(_){}
 for(const c of T){const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d'),I=mx.createImageData(w,h),o=I.data;for(let i=0;i<w*h;i++)o[i*4+3]=255*clamp((D[i]-c)/(c*.35)+.5);mx.putImageData(I,0,0);M.push(m)}
 waxWall644.m=M}
/* A NEW LINE RUBS INTO THE OLD ONES (645, the owner: "the paint stick would move the other lines in the newest direction and wouldn't really show the overlap").
   The wax is soft: the tip picks up what it crosses, in lanes across its width, and drags it on along its own way until it runs out. It is loaded there, so
   it goes on solid. Known from the ink grid (which colour lies in which cell), never read back from the screen. */
const WAXLANE645=[-.66,-.46,-.23,0,.21,.44,.67];
function waxTake645(W,Q,r){/* what the tip passed over in this stretch */
 const id=Object.keys(INK).indexOf('solid')+1,n=Q.length,L=W.lanes||(W.lanes=WAXLANE645.map(()=>({c:null,a:0}))),nx=W.nx||0,ny=W.ny||0,step=W.len||0;let hit=0;
 L.forEach((l,i)=>{const o=WAXLANE645[i]*r,k=inkCell(Q[n-3]+nx*o,Q[n-2]+ny*o),c=inkG[k]===id?colG[k]:null;
  if(typeof c==='string'&&c[0]==='#'){hit++;if(l.c!==c){l.c=c;l.a=Math.min(l.a,.2)}const m=[.72,.32,.52,.22][(i*5+(W.n|0))%4];l.a=Math.min(m,l.a+m*step/(r*[.7,1.9,1.2,2.6][(i*3+(W.n>>2))%4]))}else l.a*=Math.exp(-step/(r*(1.0+1.7*((i*7+(W.n|0))%4))))});
 hit/=L.length;if(hit>.55&&(W.load||0)<.35&&W.d>r*2){/* the ridge it ploughs up breaks off in crumbs */const q=W.cr||(W.cr=[]);for(let i=0,m=Math.random()*3|0;i<m;i++){const sd=Math.random()<.5?-1:1,o=sd*r*(.9+.35*Math.random()),f=r*(Math.random()-.2);q.push(Q[n-3]+nx*o+ny*f,Q[n-2]+ny*o-nx*f,(.14+.20*Math.random())*Math.max(1.6,MM))}}W.load=Math.max(hit,(W.load||0)*Math.exp(-step/(r*4)));return W.load}
/* Laid as grain, full strength, on a layer of its own over the line: see-through strokes pile up where two stretches meet, and on the line itself each
   stretch covered the end of the last one, which left bands. The grain is drawn out along the hand's way, and only stays where the line itself has taken. */
let waxSmear645=null;const WAXSTEP645=[1,2,3,4,5,6];
function waxStreak645(col,v,lv,ang,long=3.4){/* one picture a colour and strength, turned for each use: a new one for every angle would be sent to the graphics chip all through a curve */
 const k='~'+col+v+'|'+lv+'|'+dpr+'|'+MM.toFixed(2);let p=waxTile637.get(k);if(!p){p=stk.x.createPattern(waxSoft645(col,v,lv),'repeat');waxTile637.set(k,p);if(waxTile637.size>72)waxTile637.delete(waxTile637.keys().next().value)}
 try{p.setTransform(new DOMMatrix().rotate(Math.round(ang/(Math.PI/18))*10).scale(long/dpr,.95/dpr))}catch(_){}return p}
/* the dry side of a real line ends in short bristly teeth lying across it, the other side is crisp (his video of nothing but stick tags) */
function waxTeeth645(x,W,A,Q,b){
 const nx=W.nx,ny=W.ny;if(nx===undefined||W.tooth<.3)return;const l=Math.hypot(nx,ny)||1,d=(nx+ny)/l/1.414,side=d>0?-1:1,k=Math.abs(d);if(k<.25)return;const r=W.r,n=Q.length,o=side*r*.99/l,ox=nx*o,oy=ny*o,tr=Math.atan2(-nx,ny);
 x.save();x.lineCap='butt';x.strokeStyle=waxStreak645(W.col,W.v,k>.6?6:4,tr+1.1*side,2.1);x.lineWidth=r*(.22+.12*k)*(1-.25*b);x.beginPath();x.moveTo(A[0]+ox,A[1]+oy);for(let j=0;j<n;j+=3)x.lineTo(Q[j]+ox,Q[j+1]+oy);x.stroke();x.restore()}
const waxTiles645=new Map();function waxSoft645(col,v,lv){const k=col+v+'|'+lv;let c=waxTiles645.get(k);if(c)return c;const N=WAXN637,F=waxGrain637(v);c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),I=x.createImageData(N,N),d=I.data,C=hex(col),t=lv/10;for(let i=0,o=0;i<N*N;i++,o+=4){d[o]=C[0];d[o+1]=C[1];d[o+2]=C[2];d[o+3]=255*clamp((t-F[i])/.16+.5)}x.putImageData(I,0,0);waxTiles645.set(k,c);if(waxTiles645.size>18){const o=waxTiles645.keys().next().value;freeC(waxTiles645.get(o));waxTiles645.delete(o)}return c}
function waxDrag645(Z,W,A,Q){
 const n=Q.length,r=W.r,ang=Math.atan2(-(W.nx||0),W.ny||0);let x0=A[0],y0=A[1],x1=A[0],y1=A[1];for(let i=0;i<n;i+=3){x0=Math.min(x0,Q[i]);y0=Math.min(y0,Q[i+1]);x1=Math.max(x1,Q[i]);y1=Math.max(y1,Q[i+1])}const e=r*1.1+2,D=dpr;
 const bx=Math.floor((x0-e)*D),by=Math.floor((y0-e)*D),w=Math.ceil((x1+e)*D)-bx,h=Math.ceil((y1+e)*D)-by;let S=waxPad644;if(!S)S=waxPad644=document.createElement('canvas');if(S.width<w||S.height<h){S.width=Math.max(S.width,Math.ceil(w/64)*64);S.height=Math.max(S.height,Math.ceil(h/64)*64)}
 const x=waxOnly647(S);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);x.setTransform(D,0,0,D,-bx,-by);x.lineCap='butt';x.lineJoin='round';let any=0;
 for(let i=0;i<W.lanes.length;i++){const l=W.lanes[i];if(!l.c||l.a<.10)continue;const same=l.c===W.col;/* one colour: only the faint streaks of wax pushed along */const o=WAXLANE645[i]*r,ox=(W.nx||0)*o,oy=(W.ny||0)*o,k=Math.min(same?3:5,Math.floor(l.a*7));any=1;
  x.strokeStyle=waxStreak645(same?mixHex(W.col,lum(hex(W.col))<.25?'#ffffff':'#000000',.045):mixHex(W.col,l.c,.52),W.v,WAXSTEP645[k],ang);x.lineWidth=Math.max(1,r*(.20+.09*((i*3+(W.n|0))%3)));x.beginPath();x.moveTo(A[0]+ox-(W.ny||0)*.3,A[1]+oy+(W.nx||0)*.3);for(let j=0;j<n;j+=3)x.lineTo(Q[j]+ox,Q[j+1]+oy);x.stroke()}
 if(!any)return;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(liveLine647(),bx,by,w,h,0,0,w,h);Z.setTransform(1,0,0,1,0,0);Z.drawImage(S,0,0,w,h,bx,by,w,h)}
function waxOver645(x){if(demo||!stroke?.wax637?.smear||!waxSmear645)return;x.drawImage(waxSmear645,0,0)}
let waxPad644=null;
// lay one stretch on a scrap, take the low spots out of it, then put it on the line: what an earlier pass left there stays
function waxPress644(X,box,cuts,draw,M){
 const D=dpr,x0=Math.floor(box[0]*D),y0=Math.floor(box[1]*D),w=Math.ceil(box[2]*D)-x0,h=Math.ceil(box[3]*D)-y0;if(w<1||h<1)return;
 let S=waxPad644;if(!S)S=waxPad644=document.createElement('canvas');if(S.width<w||S.height<h){S.width=Math.max(S.width,Math.ceil(w/64)*64);S.height=Math.max(S.height,Math.ceil(h/64)*64)}
 const s=waxOnly647(S);s.setTransform(1,0,0,1,0,0);s.globalAlpha=1;s.globalCompositeOperation='source-over';s.clearRect(0,0,w,h);s.setTransform(D,0,0,D,-x0,-y0);s.lineCap=s.lineJoin='round';draw(s);
 s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='destination-out';if(M){const kx=M[0].width/stk.c.width,ky=M[0].height/stk.c.height;
 for(const [i,a,ox,oy] of cuts){if(a<.05)continue;s.globalAlpha=Math.min(1,a);/* only the part of the mask that is on the wall */const u0=Math.max(0,x0-ox),v0=Math.max(0,y0-oy),u1=Math.min(stk.c.width,x0+w-ox),v1=Math.min(stk.c.height,y0+h-oy);if(u1<=u0||v1<=v0)continue;s.drawImage(M[i],u0*kx,v0*ky,(u1-u0)*kx,(v1-v0)*ky,u0+ox-x0,v0+oy-y0,u1-u0,v1-v0)}}
 X.save();X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.drawImage(S,0,0,w,h,x0,y0,w,h);X.restore()}
function waxMiss644(b,k,ex,ey,r,rough=0){/* which masks a stretch misses, how strongly, and how far past the ridge it lands */
 const c=[[0,1,0,0],[1,clamp((.95-b)/.35),0,0],[2,clamp((.62-b)/.45)*(1-.55*rough),0,0]]/* the grain itself is already heavy on concrete */;if(k>.3&&b<.9){const l=r*dpr*.22*k;c.push([0,1,Math.round(ex*l),Math.round(ey*l)],[1,clamp((k-.3)*1.3)*(1-b*.6),Math.round(ex*l),Math.round(ey*l)])}return c}
function waxBody643(W,r){const c=Math.exp(-W.d/(r*4.5)),slow=1-W.k,n=noise522(W.d/(r*7),3,W.n|0),long=sm(clamp((W.d/r-14)/50));
 return W.solid?clamp(.80+.55*(n-.28)+.3*c-.12*W.k):clamp(.14+.85*(n-.40)+.80*c+.16*(slow-.5)-.12*long)}
function waxLay641(W){
 const Q=W.q,n=Q.length;if(!n)return;const r=W.r=W.r?W.r+(Q[n-1]-W.r)*.22:Q[n-1]*.90/* the width eases in: a jump left a little ball where a line starts */,drift=(noise522(W.d/(r*5),1,W.n|0)-.5)*2,A=W.at||[Q[0]-.01,Q[1]],b=demo?waxBody643(W,r):Math.max(waxBody643(W,r),.92*waxTake645(W,Q,r));
 if(!W.film){W.film=1;waxFilm643=waxFresh647(waxFilm643)}if(!demo&&W.live===undefined){W.live=1;waxLive647=waxFresh647(waxLive647)}
 const X=W.live?waxOnly647(waxLive647):stk.x,G=waxOnly647(waxFilm643);if(W.live)X.setTransform(stk.x.getTransform());G.setTransform(X.getTransform());
 const lay=(x,ox,oy,w,lv)=>{x.strokeStyle=waxPat637(W.col,W.v,lv);x.lineWidth=Math.max(.8,w);x.beginPath();x.moveTo(A[0]+ox,A[1]+oy);for(let i=0;i<n;i+=3)x.lineTo(Q[i]+ox,Q[i+1]+oy);x.stroke()},
  top=W.tooth>.3?9.5:10,cover=q=>{const g=waxCover637(q,W.tooth,W.k,W.press,drift),f=waxCover637(q,W.tooth,W.k,W.press,drift,1);return g+(f-g)*b},half=v=>Math.round(20*v)/2;
 X.save();for(const x of [X,G]){x.globalCompositeOperation='source-over';x.globalAlpha=1;x.lineCap=x.lineJoin='round'}let was=0,wet=0,hx=0,hy=0;const over=[],under=[],lean=.24+.34*b;
 for(const q of WAXRING637){const c=cover(q),lv=Math.min(b>.7?10:top,half(c)),fl=Math.min(10,half(c+.30)),ox=(1-q)*r*lean,oy=(1-q)*r*lean*.86;
  if(q<1&&fl>=1&&fl>wet){wet=fl;under.push([ox,oy,r*q*2,fl])}
  if(lv<1||lv<=was)continue;/* the ring outside it already laid this much */was=lv;over.push([ox,oy,r*q*2,lv])}
 /* the heavier lanes run with the hand */{const e=[Q[n-3]-A[0],Q[n-2]-A[1]],l=Math.hypot(e[0],e[1]);if(l>.3){hx=e[0]/l;hy=e[1]/l;const k=W.nx===undefined?1:Math.min(1,l/(r*1.2));W.nx=(W.nx||0)*(1-k)-e[1]/l*k;W.ny=(W.ny||0)*(1-k)+e[0]/l*k}
  if(W.nx!==undefined&&was<9.5)for(let i=0;i<2;i++){const at=(i?-.42:.5)*(W.n%2<1?1:-1)*r,lv=Math.min(9.5,half(cover(.55)+(i?.10:.20)*(.4+1.2*noise522(W.d/(r*3.5),7+i,W.n|0))));if(lv>was)over.push([W.nx*at,W.ny*at,r*(i?.34:.52),lv])}}
 {const wall=waxWall644.m&&waxWall644.key===waxKey644(),put=(x,L)=>{for(const q of L)lay(x,...q)};
  if(demo){put(G,under);put(X,over);waxTeeth645(X,W,A,Q,b)}else{let x0=A[0],y0=A[1],x1=A[0],y1=A[1];for(let i=0;i<n;i+=3){x0=Math.min(x0,Q[i]);y0=Math.min(y0,Q[i+1]);x1=Math.max(x1,Q[i]);y1=Math.max(y1,Q[i+1])}const e=r*1.3+2,box=[x0-e,y0-e,x1+e,y1+e];
   const M=wall?waxWall644.m:null;waxPress644(G,box,M?[[0,.85,0,0]]:[],x=>put(x,under),M);waxPress644(X,box,M?waxMiss644(b,W.k,hx,hy,r,sm(clamp((W.tooth-.6)/.4))):[],x=>{put(x,over);waxTeeth645(x,W,A,Q,b)},M)}
  if(!demo&&W.lanes&&W.lanes.some(l=>l.a>=.10&&l.c)){if(!W.smear){W.smear=1;waxSmear645=waxFresh647(waxSmear645)}const z=waxOnly647(waxSmear645);waxDrag645(z,W,A,Q)}}
 if(W.cr){X.fillStyle=W.col;X.beginPath();for(let i=0;i<W.cr.length;i+=3){X.moveTo(W.cr[i]+W.cr[i+2],W.cr[i+1]);X.arc(W.cr[i],W.cr[i+1],W.cr[i+2],0,TAU)}X.fill();W.cr=null}
 X.restore();W.at=[Q[n-3],Q[n-2]];W.q=[];W.len=0}
// the film goes under the grain, live and at the lift alike
function waxUnder643(x){if(demo||!stroke?.wax637?.film||!waxFilm643)return;const a=x.globalAlpha;x.globalAlpha=a*.46;x.drawImage(waxFilm643,0,0);x.globalAlpha=a}
const waxFlush641=()=>{const W=stroke&&stroke.wax637;if(W&&W.q.length)waxLay641(W)};
{const show=compose;compose=function(){waxFlush641();waxLook644();show()};const done=end0;end0=function(){waxFlush641();waxHand647();done()}}
/* the grain for a colour is worked out while the hand is still, a piece at a time, not in the middle of the first line */
let waxWarm641=0;function waxReady641(){clearTimeout(waxWarm641);if(!waxStick637())return;const L=[];for(let v=0;v<2;v++)for(let lv=9.5;lv>1.5;lv-=.5)L.push([v,lv]);const col=color,
 next=()=>{if(!waxStick637()||color!==col)return;if(!down){const q=L.shift();if(!q)return;waxPat637(curCol(),q[0],q[1])}waxWarm641=setTimeout(next,down?300:24)};waxWarm641=setTimeout(next,120)}
{const lay=applyInk;applyInk=function(x,ink,s){lay(x,ink,s);if(waxStick637()&&!demo)x.globalAlpha=1/* a full coat: anything less showed every overlap as a paler patch (645) */}}
