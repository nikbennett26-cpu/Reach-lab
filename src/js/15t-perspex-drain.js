
/* PERSPEX LETS GO (owner's photo: black squeezer ink on a perspex window). Nothing soaks in, so a wet line drains inside itself: the ink
   slides down through the stroke, thinning it into fine upright streaks that show the map, and gathers dark again at the foot. An upright
   stroke drains most because it has the furthest to fall; a flat bar stays solid and hangs a few tiny drips instead (a close row of them read as spikes: the owner had it toned down).
   One layer per stroke. It only ever thins THIS stroke: ink already there, and any line drawn later, is cut out of it. */
function perspexDrain576(ink,s){
 if(demo||!upright||!stroke||!s||s.id!=='tmap'||s.wet||ink.chrome||ink.solid||ink.etch||ink.future||pen.multi)return;
 const G=gDir(),gm=Math.hypot(G.x,G.y)||1;if(G.y/gm<.9)return;
 const lv=pen.squeeze?Math.max(stroke.lv||0,pen.sat||0):.8,wet=clamp((lv-.75)/.55)*clamp((pen.life??1)*3);if(wet<.05)return;
 const P=dpr,dye=!!DYEINK[pen.ink],r=R()*P,mm=MM*P,hang=6*mm,X=Math.max(0,Math.floor((stroke.x0-3)*P)),Y=Math.max(0,Math.floor((stroke.y0-3)*P)),
  w=Math.min(stk.c.width-X,Math.ceil((stroke.x1-stroke.x0+6)*P)),h=Math.min(stk.c.height-Y,Math.ceil((stroke.y1-stroke.y0+6)*P+hang));
 if(w<4||h<8||w*h>2600000)return;
 let A;try{A=stk.x.getImageData(X,Y,w,h).data}catch(_){return}
 const hs=(i,j)=>{let n=(Math.imul(i,374761393)+Math.imul(j,668265263)+(stroke.sid||1)*7919)>>>0;n=Math.imul(n^(n>>>13),1274126177)>>>0;return((n^(n>>>16))>>>0)/4294967296};
 const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b),p=hs(a,b),q=hs(a+1,b),c=hs(a,b+1),d=hs(a+1,b+1);return p+(q-p)*u+(c-p)*v+(p-q-c+d)*u*v};
 const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},D=mk(),dx=D.getContext('2d'),I=dx.createImageData(w,h),o=I.data,k=wet*(dye?1:.28),feet=[];
 for(let x=0;x<w;x++){let y=0;
  while(y<h){while(y<h&&A[(y*w+x)*4+3]<90)y++;if(y>=h)break;const y0=y;while(y<h&&A[(y*w+x)*4+3]>=90)y++;const L=y-y0;if(L<r*.7)continue;
   if(L>r*1.2)feet.push([x,y-1]);
   const long=clamp((L-2.2*r)/(4*r)),run=(.34+.66*long)*k;
   for(let q=y0;q<y;q++){const t=q-y0,b=y-1-q,e=sm(clamp((t-r*.55)/(r*(1.5+1.4*long))))*sm(clamp(b/(r*1.25)));if(e<.02)continue;
    /* fine threads, bunched together in places and missing in others, the way the photo has them */
    const n=.66*vn((X+x)/(.27*mm),(Y+q)/(9*mm))+.34*vn((X+x)/(.8*mm)+40,(Y+q)/(13*mm)),pat=sm(clamp((vn((X+x)/(2.6*mm)+90,(Y+q)/(8*mm))-.22)/.5)),st=sm(clamp((n-.47)/.27)),a=Math.min(.86,run*e*(.05+1.05*st*(.2+.8*pat)));
    if(a>.01)o[(q*w+x)*4+3]=a*A[(q*w+x)*4+3]}}}
 dx.putImageData(I,0,0);dx.globalCompositeOperation='source-in';dx.drawImage(bg.c,-X,-Y);
 /* the comb along the lower edge: how far each one hangs comes from the ink standing above it */
 const F=mk(),fx=F.getContext('2d');let nF=0;fx.fillStyle='#000';
 if(wet>.35&&fh){feet.sort((a,b)=>a[0]-b[0]);const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&A[(y*w+x)*4+3]>=90,side=Math.round(r*.45),up=Math.round(r*.32),flat=(x,y)=>at(x-side,y-up)&&at(x+side,y-up)&&!at(x-side,y+up)&&!at(x+side,y+up);const last=new Map();
  for(const [x,y] of feet){const lane=Math.round(y/(2.5*r)),px=last.get(lane),gap=(2.6+5.4*hs(X+(px??x)>>2,lane+31))*mm;if(px!=null&&x-px<gap||!flat(x,y))continue;
   const cx=(X+x)/P,cy=(Y+y)/P,sup=runSupply575(Math.floor(cx/C),Math.floor(cy/C),1,0,FPIN);last.set(lane,x);if(sup<.3)continue;
   const len=Math.min(hang*.95,(.35+2.1*sup*(.25+.9*hs(X+x,lane+77)))*mm*(.5+.5*wet)),hw=(.13+.11*hs(X+x,lane+5))*mm;
   fx.beginPath();fx.moveTo(x-hw*2.3,y-1.5*P);fx.quadraticCurveTo(x-hw,y+hw,x-hw*.9,y+len*.5);fx.lineTo(x-hw*.8,y+len-hw);fx.arc(x,y+len-hw,hw*.85,Math.PI,0,true);fx.lineTo(x+hw*.9,y+len*.5);fx.quadraticCurveTo(x+hw,y+hw,x+hw*2.3,y-1.5*P);fx.closePath();fx.fill();nF++}}
 if(nF){fx.globalCompositeOperation='source-in';fx.drawImage(bg.c,-X,-Y);fx.globalCompositeOperation='source-atop';fx.globalAlpha=stroke.v129Alpha??1;
  const c2=mk(),q=c2.getContext('2d');q.drawImage(bg.c,-X,-Y);q.globalAlpha=stroke.v129Alpha??1;q.globalCompositeOperation=ink.comp||'source-over';q.fillStyle=curCol();q.fillRect(0,0,w,h);{const k=mapRunOf635(curCol());if(k){/* the colour of the longer runs */const t=mk(),z=t.getContext('2d');z.drawImage(bg.c,-X,-Y);z.globalCompositeOperation='multiply';z.fillStyle=`rgb(${k.map(v=>Math.round(v*255)).join()})`;z.fillRect(0,0,w,h);q.globalAlpha=1;q.globalCompositeOperation='lighter';q.drawImage(t,0,0);freeC(t)}}fx.globalAlpha=1;fx.drawImage(c2,0,0);freeC(c2);
  fx.globalCompositeOperation='destination-out';fx.drawImage(stk.c,-X,-Y);dx.globalCompositeOperation='source-over';dx.drawImage(F,0,0)}freeC(F);
 dx.globalCompositeOperation='destination-out';dx.drawImage(idm.c,-X,-Y);
 bleedL.push({sid:stroke,drain576:1,c:D,x:X,y:Y,t0:performance.now()+350,dur:4200,a:1})
}
/* a line drawn over a draining one covers it */
function coverDrain576(){for(const L of bleedL)if(L.drain576&&L.sid!==stroke){const x=L.c.getContext('2d');x.save();x.globalCompositeOperation='destination-out';x.drawImage(stk.c,-L.x,-L.y);x.restore()}}
