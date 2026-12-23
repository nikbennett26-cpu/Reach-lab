// Surface condition, separate from the whole-wall water and buffing modes.
const dampSurfaces210=new Set(['shop','glass','night','gbox','rbox','unit','van','reddoor','plastic','alley']);
const dampSet210=new Set();
try{const a=JSON.parse(localStorage.getItem('hsDamp210')||'[]');if(Array.isArray(a))for(const id of a)if(dampSurfaces210.has(id))dampSet210.add(id)}catch(_){}
let dampReplay210=null,dampCache210=null,dampReplayWash211=true,dampReplayLong212=true;
const dampModern211=()=>dampReplay210===null||dampReplayWash211;
const dampLong212=()=>dampReplay210===null||dampReplayLong212;
function dampMode210(){
 return !!(cur&&!compare&&!bands[0]?.s.wet&&dampSurfaces210.has(cur.id)&&
  (dampReplay210===null?dampSet210.has(cur.id):dampReplay210))
}
function syncDamp210(){
 const b=$('#damp210');if(!b)return;
 b.hidden=!dampSurfaces210.has(cur.id)||!!compare;
 b.disabled=!!bands[0]?.s.wet;
 const on=dampMode210();
 b.setAttribute('aria-pressed',String(on));
 b.textContent='Damp patches: '+(on?'on':'off');
}
function toggleDamp210(){
 if(!dampSurfaces210.has(cur.id)||compare||bands[0]?.s.wet)return;
 if(playOn||playTail)stopPlayback(false);
 const on=!dampSet210.has(cur.id);if(on)dampSet210.add(cur.id);else dampSet210.delete(cur.id);
 try{localStorage.setItem('hsDamp210',JSON.stringify([...dampSet210]))}catch(_){}
 renderBg();syncDamp210();dirty=true;closeSheets();
 toast(on?'Damp patches on · try crossing a patch':'Damp patches off');
}
// Broad, uneven banks of moisture, with truly dry space between them.
// Units are viewport-relative so portrait and landscape both leave a
// dry–damp–dry route across the main patch.
const dampBeds211={
 shop:[[.52,.46,.344,.33],[.62,.65,.214,.30],[.38,.29,.17,.15]],
 glass:[[.52,.43,.342,.32],[.58,.65,.23,.26]],
 night:[[.48,.46,.336,.319],[.57,.62,.22,.28],[.72,.34,.15,.13]],
 gbox:[[.46,.46,.336,.34],[.59,.66,.23,.24]],
 rbox:[[.50,.46,.338,.33],[.62,.61,.23,.28]],
 van:[[.56,.42,.33,.33],[.60,.62,.22,.20]],
 unit:[[.56,.44,.347,.345],[.52,.68,.25,.24],[.31,.38,.16,.17]],
 reddoor:[[.48,.45,.344,.34],[.57,.64,.20,.25]]
};
function dampShape210(id,u,v,modern){
 if(u<0||u>1||v<0||v>1)return 0;
 const lobes=modern?(dampBeds211[id]||dampBeds211.rbox):id==='night'?[[.49,.47,.21,.115],[.54,.50,.13,.115],[.77,.68,.122,.082]]
  :[[.55,.47,.203,.13],[.59,.52,.112,.103],[.35,.67,.108,.107]];
 let a=0;
 for(const [x,y,w,h] of lobes){
  const q=(u-x)/w,r=(v-y)/h,d=Math.hypot(q+.28*r,r);
  const lip=.11*Math.sin(52*u+43*v)+.075*Math.sin(111*v-37*u)+.045*Math.sin(181*u+127*v);
  a=Math.max(a,sm(clamp((1.04+lip-d)/.63)));
 }
 const grain=.84+.11*Math.sin(u*87-v*38)*Math.sin(v*104+u*52)+.05*Math.sin(u*196+v*153);
 return clamp((a*grain-.045)/.955);
}
function dampField210(){
 if(!dampMode210()||!W||!H)return null;
 const id=cur.id,im=phFor(id),modern=dampModern211();
 if(dampCache210?.id===id&&dampCache210.W===W&&dampCache210.H===H&&dampCache210.im===im&&dampCache210.modern===modern)return dampCache210;
 const cols=Math.ceil(W/3)+1,rows=Math.ceil(H/3)+1;
 const c=document.createElement('canvas'),shade=document.createElement('canvas'),glint=document.createElement('canvas');
 for(const k of [c,shade,glint]){k.width=cols;k.height=rows}
 const m=c.getContext('2d'),sh=shade.getContext('2d'),g=glint.getContext('2d'),
  A=m.createImageData(cols,rows),B=sh.createImageData(cols,rows),G=g.createImageData(cols,rows),a=new Float32Array(cols*rows),
  z=id==='shop'?material206Geometry(cur)?.z?.[0]:null;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const u=(i+.5)/cols,v=(j+.5)/rows,x=u*W,y=v*H,p=j*cols+i,k=p*4;
  let b=dampShape210(id,u,v,modern);
  if(z)b*=sm(clamp(material206Dist(z,x,y,0)/9));
  if(!b)continue;
  a[p]=b;A.data[k+3]=Math.round(255*b);
  B.data[k]=8;B.data[k+1]=15;B.data[k+2]=20;B.data[k+3]=Math.round(255*b*(modern?(id==='night'?.27:.22):(id==='night'?.19:.14)));
  // A soft broken reflection, not a row of uniformly bright beads.
  const thread=sm(clamp((Math.sin(u*208+v*13)-.47)*1.8))*(.4+.6*Math.sin(v*39+u*8)**2);
  G.data[k]=195;G.data[k+1]=220;G.data[k+2]=221;G.data[k+3]=Math.round(255*b*(modern?(id==='night'?.078+.084*thread:id==='shop'||id==='glass'?.13+.15*thread:.053+.108*thread):(id==='night'?.057+.05*thread:.095+.10*thread)));
 }
 m.putImageData(A,0,0);sh.putImageData(B,0,0);g.putImageData(G,0,0);
 return dampCache210={id,im,modern,W,H,c,shade,glint,cols,rows,a};
}
function dampAt210(x,y){
 const p=dampField210();if(!p||x<=0||x>=W||y<=0||y>=H)return 0;
 const fx=clamp(x/W*p.cols-.5,0,p.cols-1.001),fy=clamp(y/H*p.rows-.5,0,p.rows-1.001),
  i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,k=j*p.cols+i,a=p.a;
 return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+p.cols]*(1-u)+a[k+p.cols+1]*u)*v;
}
function drawDamp210(x){
 const p=dampField210();if(!p)return;
 x.save();x.imageSmoothingEnabled=true;x.drawImage(p.shade,0,0,W,H);x.globalCompositeOperation='screen';x.drawImage(p.glint,0,0,W,H);x.restore();
}
function dampHandling210(ty,ink,props){
 if(!ink||ink.chrome||ink.solid||ink.etch||ink.future||props?.photoDark)return null;
 if(ink.dye||DYEINK[ty]||alcoholDye197(ty,props))return {soft:1,thin:.42,veil:.88,slip:.18};
 if(ty==='water'||props?.base==='water')return {soft:.59,thin:.20,veil:.54,slip:.12};
 return {soft:.36,thin:.135,veil:.34,slip:.072};
}
// Use the completed nib's real footprint (including taper, texture and
// stylus pressure). Only the ink film responds, not input or ownership.
function dampFinish210(S,ink){
 if(!S||demo||tool!=='draw'||!dampMode210())return;
 const k=dampHandling210(pen.ink,ink,pen.props);if(!k)return;
 const path=S.pts||[];let hit=false;
 for(let i=0;i+1<path.length&&!hit;i+=2)hit=dampAt210(path[i],path[i+1])>.009;
 if(!hit)return;
 const P=dpr,r=Math.min(14,Math.max(3,R())),pad=14,
  X=Math.max(0,Math.floor((S.x0-pad)*P)),Y=Math.max(0,Math.floor((S.y0-pad)*P)),
  w=Math.min(stk.c.width-X,Math.ceil((S.x1+pad)*P)-X),h=Math.min(stk.c.height-Y,Math.ceil((S.y1+pad)*P)-Y);
 if(w<2||h<2)return;
 const f=dampField210(),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),T=stk.x,G=gDir(),gr=G.flat?0:clamp(G.m/.82),gm=Math.hypot(G.x,G.y)||1,
  d=(k.soft===1?3.5+r*.46:2+r*.27)*k.soft*gr*P,dx=G.x/gm*d,dy=G.y/gm*d;
 x.filter='blur('+((.8+r*.19)*k.soft*P).toFixed(2)+'px)';
 x.globalAlpha=.72;x.drawImage(stk.c,X,Y,w,h,dx*.32,dy*.32,w,h);
 x.globalAlpha=.52;x.drawImage(stk.c,X,Y,w,h,dx,dy,w,h);
 x.globalAlpha=.24;x.drawImage(stk.c,X,Y,w,h,dx*1.65,dy*1.65,w,h);x.filter='none';
 x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(f.c,-X,-Y,W*P,H*P);
 T.save();T.setTransform(1,0,0,1,0,0);T.beginPath();T.rect(X,Y,w,h);T.clip();
 T.globalCompositeOperation='destination-out';T.globalAlpha=k.thin*(dampModern211()?.52:1);T.drawImage(f.c,0,0,W*P,H*P);
 T.globalCompositeOperation='destination-over';T.globalAlpha=k.veil;T.drawImage(c,X,Y);
 T.restore();c.width=c.height=0;
 if(dampModern211()){
  const col=curCol();if(!/^#[0-9a-f]{6}$/i.test(col))return;
  // Use the ordinary progressive curtain engine, with local sources only.
  // Keep the new visual randomness out of subsequent nib/drying decisions.
  const old=_rngS;try{wetDyeCurtain(S.s,ink,col,col,{...k,long:dampLong212()})}finally{_rngS=old}
 }
}
function dampRunSlip210(d){
 if(d.soft||d.et||d.wash||d.led||!dampMode210())return 1;
 const k=dampHandling210(d.ty,d.ink,d.props);return k?1+k.slip*dampAt210(d.x,d.y):1;
}
