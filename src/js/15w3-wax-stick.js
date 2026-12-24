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
 const F=new Float32Array(N*N),a=rnd(3),b=rnd(20+v);oct(F,.62,.24,a);oct(F,.26,.34,a);oct(F,.13,.22,a);oct(F,.34,.20,b);oct(F,.15,.30,b);const S=Float32Array.from(F).sort(),O=new Float32Array(N*N);
 /* turned into ranks, so "cover 70%" really covers 70% */for(let i=0;i<N*N;i++){let l=0,h=N*N;while(l<h){const m=(l+h)>>1;S[m]<F[i]?l=m+1:h=m}O[i]=l/(N*N)}return waxField637[v]=O}
function waxPat637(col,v,lv){/* lv: tenths of the wall that take paint */
 if(lv>=10)return col;const k=col+v+'|'+lv+'|'+dpr+'|'+MM.toFixed(2);let p=waxTile637.get(k);if(p)return p;const N=WAXN637,F=waxGrain637(v),c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),I=x.createImageData(N,N),d=I.data,C=hex(col),t=lv/10;
 for(let i=0,o=0;i<N*N;i++,o+=4){d[o]=C[0];d[o+1]=C[1];d[o+2]=C[2];d[o+3]=255*clamp((t-F[i])/.05+.5)}x.putImageData(I,0,0);p=stk.x.createPattern(c,'repeat');try{p.setTransform(new DOMMatrix().scale(1/dpr))}catch(_){}
 waxTile637.set(k,p);if(waxTile637.size>44)waxTile637.delete(waxTile637.keys().next().value);return p}
// how much of the wall takes paint at q, the distance out from the middle of the line (0 to 1)
function waxCover637(q,tooth,fast,press,drift){const mid=1.10-.32*tooth-.30*fast*(.3+tooth)-.24*(.5-press)*tooth+.22*drift*tooth,w=.14+.52*tooth,edge=clamp((q-(1-w))/w);return clamp(mid-(.34+.50*tooth)*edge)}
const WAXRING637=[1.04,.96,.87,.77,.65,.50];
function waxStamp637(x,y,s,spd,col){
 const X=stk.x,r=R()*curScale;if(typeof col!=='string'||col[0]!=='#')col='#888888';let W=stroke&&stroke.wax637;if(stroke&&!W)W=stroke.wax637={v:Math.random()*3|0,x,y,d:0,k:0,n:Math.random()*900};
 if(W){W.d+=Math.hypot(x-W.x,y-W.y);W.x=x;W.y=y;W.k+=(sm(clamp((spd/screenPace610()-.25)/1.5))-W.k)*.14}
 const tooth=waxTooth637(s),drift=W?(noise522(W.d/(r*5),1,W.n|0)-.5)*2:0,fast=W?W.k:0,press=clamp(pressNow);
 X.save();for(const q of WAXRING637){const lv=Math.round(10*waxCover637(q,tooth,fast,press,drift));if(lv<1)continue;X.fillStyle=waxPat637(col,W?W.v:0,lv);X.beginPath();/* the stick leans, so one side presses harder */X.arc(x+(1-q)*r*.24,y+(1-q)*r*.20,Math.max(.4,r*q),0,TAU);X.fill()}
 /* a crumb now and then */if(W&&!demo&&Math.random()<.035*tooth*(1+fast)){const a=Math.random()*TAU,q=r*(1.1+Math.random()*.5);X.fillStyle=col;X.beginPath();X.arc(x+Math.cos(a)*q,y+Math.sin(a)*q,(.12+.16*Math.random())*Math.max(1.6,MM),0,TAU);X.fill()}X.restore()}
{const lay=applyInk;applyInk=function(x,ink,s){lay(x,ink,s);if(waxStick637()&&!demo)x.globalAlpha=waxTooth637(s)<.3?.84:.95}}
