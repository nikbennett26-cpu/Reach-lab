// THE PAINT STICK (the owner's screen recording of real ones on a painted panel, rusty steel, a train window and a sprayed wall). It is solid paint, rubbed on
// like a crayon: it only catches the high spots of the wall. The middle of the line is nearly solid, the edges break up into the grain, one side more than the
// other, and a quick hand skips. On glass there is no grain to catch, so it goes on nearly even and a little see-through. A second line fills the gaps the
// first one left. Nothing is wet, so nothing runs. The point wears down flat as it is used, and the line gets wider (pen.sw).
const waxStick637=()=>!!(pen&&pen.id==='stick13'&&INK[pen.ink].solid&&!pen.multi);
const waxTooth637=s=>s?s.id==='glass'||s.id==='shop'||s.id==='tmap'||s.id==='mirror'||s.glassZone?.16:clamp(.40+2.0*(s.rough||0)+.5*(s.absorb||0),.40,1):.45;/* how much grain there is to catch on */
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
 waxTile637.set(k,p);if(waxTile637.size>48)waxTile637.delete(waxTile637.keys().next().value);return p}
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
function waxBody643(W,r){const c=Math.exp(-W.d/(r*4.5)),slow=1-W.k,n=noise522(W.d/(r*7),3,W.n|0),long=sm(clamp((W.d/r-14)/50));
 return W.solid?clamp(.80+.55*(n-.28)+.3*c-.12*W.k):clamp(.02+.85*(n-.40)+.80*c+.16*(slow-.5)-.12*long)}
function waxLay641(W){
 const Q=W.q,n=Q.length;if(!n)return;const r=W.r=W.r?W.r+(Q[n-1]-W.r)*.22:Q[n-1]*.90/* the width eases in: a jump left a little ball where a line starts */,drift=(noise522(W.d/(r*5),1,W.n|0)-.5)*2,X=stk.x,A=W.at||[Q[0]-.01,Q[1]],b=waxBody643(W,r);
 let F=waxFilm643;if(!F)F=waxFilm643=document.createElement('canvas');if(!W.film){W.film=1;if(F.width!==stk.c.width||F.height!==stk.c.height){F.width=stk.c.width;F.height=stk.c.height}else{const f=F.getContext('2d');f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,F.width,F.height)}}
 const G=F.getContext('2d');G.setTransform(X.getTransform());
 const lay=(x,ox,oy,w,lv)=>{x.strokeStyle=waxPat637(W.col,W.v,lv);x.lineWidth=Math.max(.8,w);x.beginPath();x.moveTo(A[0]+ox,A[1]+oy);for(let i=0;i<n;i+=3)x.lineTo(Q[i]+ox,Q[i+1]+oy);x.stroke()},
  top=W.tooth>.3?9.5:10,cover=q=>{const g=waxCover637(q,W.tooth,W.k,W.press,drift),f=waxCover637(q,W.tooth,W.k,W.press,drift,1);return g+(f-g)*b},half=v=>Math.round(20*v)/2;
 X.save();for(const x of [X,G]){x.globalCompositeOperation='source-over';x.globalAlpha=1;x.lineCap=x.lineJoin='round'}let was=0,wet=0;const lean=.24+.34*b;
 for(const q of WAXRING637){const c=cover(q),lv=Math.min(b>.7?10:top,half(c)),fl=Math.min(10,half(c+.30)),ox=(1-q)*r*lean,oy=(1-q)*r*lean*.86;
  if(q<1&&fl>=1&&fl>wet){wet=fl;lay(G,ox,oy,r*q*2,fl)}
  if(lv<1||lv<=was)continue;/* the ring outside it already laid this much */was=lv;lay(X,ox,oy,r*q*2,lv)}
 /* the heavier lanes run with the hand */{const e=[Q[n-3]-A[0],Q[n-2]-A[1]],l=Math.hypot(e[0],e[1]);if(l>.3){const k=W.nx===undefined?1:Math.min(1,l/(r*1.2));W.nx=(W.nx||0)*(1-k)-e[1]/l*k;W.ny=(W.ny||0)*(1-k)+e[0]/l*k}
  if(W.nx!==undefined&&was<9.5)for(let i=0;i<2;i++){const at=(i?-.42:.5)*(W.n%2<1?1:-1)*r,lv=Math.min(9.5,half(cover(.55)+(i?.10:.20)*(.4+1.2*noise522(W.d/(r*3.5),7+i,W.n|0))));if(lv>was)lay(X,W.nx*at,W.ny*at,r*(i?.34:.52),lv)}}
 if(W.cr){X.fillStyle=W.col;X.beginPath();for(let i=0;i<W.cr.length;i+=3){X.moveTo(W.cr[i]+W.cr[i+2],W.cr[i+1]);X.arc(W.cr[i],W.cr[i+1],W.cr[i+2],0,TAU)}X.fill();W.cr=null}
 X.restore();W.at=[Q[n-3],Q[n-2]];W.q=[];W.len=0}
// the film goes under the grain, live and at the lift alike
function waxUnder643(x){if(demo||!stroke?.wax637?.film||!waxFilm643)return;const a=x.globalAlpha;x.globalAlpha=a*.46;x.drawImage(waxFilm643,0,0);x.globalAlpha=a}
const waxFlush641=()=>{const W=stroke&&stroke.wax637;if(W&&W.q.length)waxLay641(W)};
{const show=compose;compose=function(){waxFlush641();show()};const done=end0;end0=function(){waxFlush641();done()}}
/* the grain for a colour is worked out while the hand is still, a piece at a time, not in the middle of the first line */
let waxWarm641=0;function waxReady641(){clearTimeout(waxWarm641);if(!waxStick637())return;const L=[];for(let v=0;v<2;v++)for(let lv=9.5;lv>1.5;lv-=.5)L.push([v,lv]);const col=color,
 next=()=>{if(!waxStick637()||color!==col)return;if(!down){const q=L.shift();if(!q)return;waxPat637(curCol(),q[0],q[1])}waxWarm641=setTimeout(next,down?300:24)};waxWarm641=setTimeout(next,120)}
{const lay=applyInk;applyInk=function(x,ink,s){lay(x,ink,s);if(waxStick637()&&!demo)x.globalAlpha=stroke?.wax637?.solid?.97:waxTooth637(s)<.3?.84:.95}}
