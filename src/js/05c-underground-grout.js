// Underground tiles: the glaze carries a wet film; the cement joint takes
// a little liquid away. Keep this local to the mapped joint and its new thread.
function tileGroutResponse181(radius,volume,viscosity,dye){
 const r=clamp(radius,.42,3.2),v=Math.max(0,volume),m=clamp(viscosity,.45,2.3);
 const fraction=clamp((dye?.20:.12)/Math.sqrt(m),.075,.27);
 return {
  load:Math.min(v*fraction,dye?.33:.22),
  length:clamp((2.2+1.8*r+2.0*Math.sqrt(v))*(dye?1.34:1)/Math.sqrt(m),2.4,dye?12:8),
  neck:clamp((dye?.63:.72)+(m-1)*.06+Math.min(.11,v*.031),.57,.86),
  recovery:clamp(5+r*3.9+v*.65,7,21)
 }
}
function tileGroutContact181(d,a,dir,j,at,mu,u){
 const dye=!!DYEINK[d.ty],r=tileGroutResponse181(d.r,d.vol,mu,dye);
 const seam=a==='y'?j.yj:j.xj,half=j.hw;
 d.grout181={a,dir,seam,half,neck:r.neck,recovery:r.recovery};
 const fine=j.fine||1;/* small tiles have many joints: each one takes only its share, so a run still goes as far down the glaze */
 if(fine<1){r.load*=fine*.8;r.length*=.62;r.neck=1-(1-r.neck)*.62;r.recovery=Math.min(r.recovery,j.pitch*.42)}
 if(r.load>.003){
  d.vol-=r.load;
  const bias=.75+u*.54;
  d.groutWick181={x:a==='y'?at:seam,y:a==='y'?seam:at,hz:a==='y',
    left:r.length*bias,right:r.length*(2-bias),wide:Math.max(.46,half*(dye?.73:.59)),
    alpha:clamp(.30+r.load*(dye?1.45:1.62),.33,dye?.76:.67),dye};
 }
 d.spd*=Math.pow(dye?.83:.89,fine);
 return r
}
function tileGroutNeck181(d,x,y){
 const q=d.grout181;
 if(!q)return 1;
 const f=((q.a==='y'?y:x)-q.seam)*q.dir;
 if(f<-q.half)return 1;
 if(f<=q.half)return 1-(1-q.neck)*sm(clamp((f+q.half)/(q.half*2)));
 return q.neck+(1-q.neck)*sm(clamp((f-q.half)/q.recovery))
}
function tileGroutGloss181(d,x,y,px=x,py=y){
 const q=d.grout181;if(!q)return 1;
 const a=(q.a==='y'?y:x)-q.seam,b=(q.a==='y'?py:px)-q.seam;
 const nearest=a*b<=0?0:Math.min(Math.abs(a),Math.abs(b));
 return .13+.87*sm(clamp(nearest/(q.half*2.7+.95)))
}
function paintGrout181(g,q,col){
 if(!q||typeof col!=='string'||col[0]!=='#')return;
 const ink=mixHex(col,'#635847',q.dye?.26:.31);
 g.save();g.translate(q.x,q.y);if(!q.hz)g.rotate(Math.PI*.5);
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 const A=q.left,B=q.right,w=q.wide;
 const band=g.createLinearGradient(-A,0,B,0);
 for(const [t,k] of [[0,0],[.18,.18],[.37,.72],[.5,1],[.64,.83],[.83,.25],[1,0]])band.addColorStop(t,rgbaOf(ink,q.alpha*k));
 g.fillStyle=band;g.beginPath();g.moveTo(-A,0);
 g.bezierCurveTo(-A*.62,-w*.22,-A*.34,-w*.79,-w*.35,-w);
 g.bezierCurveTo(B*.26,-w*.83,B*.68,-w*.24,B,-w*.03);
 g.bezierCurveTo(B*.51,w*.32,B*.27,w*.67,w*.38,w*.75);
 g.bezierCurveTo(-A*.36,w*.64,-A*.69,w*.21,-A,0);g.fill();
 g.restore()
}
// THE TILED TUNNEL (7.99.652): small square glazed tiles with thin dark joints, and one blue course along the floor.
// Joints in photo pixels, from tools/walls/tunnel.py: pitch, first upright joint, first level joint, top of the wall, top of the blue course, foot.
const TUNNEL652={'996x2160':{p:55.915,x:27.76,y:404.7,top:359.3,blue:1861.2,foot:1961.9},'1864x1295':{p:33.276,x:3.79,y:212.8,top:185.8,blue:1079.6,foot:1139.5}};
function tiled652(id){return id==='passage'||id==='tunnel'}
function tunnelMap652(b){
 const im=phFor('tunnel'),T=im&&TUNNEL652[im.width+'x'+im.height];if(!T)return null;
 const q=photoRect('tunnel',im,b.w,b.h),k=q.w/im.width;return{T,k,ox:b.x+q.x,oy:b.y+q.y,pitch:T.p*k,foot:b.y+q.y+T.foot*k,im}
}
function joint652(b,x,y){
 let g=grid142;
 if(!g||g.b!==b||g.im!==phFor('tunnel')||g.w!==b.w||g.h!==b.h||g.x!==b.x||g.y!==b.y){
  const m=tunnelMap652(b);if(!m)return null;const {T,k,ox,oy,pitch}=m,ys=[oy+T.top*k],cols=[];
  for(let v=T.y;v<T.blue-T.p*.5;v+=T.p)ys.push(oy+v*k);ys.push(oy+T.blue*k,oy+T.foot*k);
  for(let v=ox+T.x*k-Math.ceil((ox+T.x*k-b.x)/pitch)*pitch;v<=b.x+b.w+pitch;v+=pitch)cols.push(v);
  g=grid142={b,im:m.im,w:b.w,h:b.h,x:b.x,y:b.y,k:clamp(pitch*.043,.8,2.3)/1.85,ys,stride:1000,xs:Array(ys.length+1).fill(cols),pitch}
 }
 const p=g.pitch,L=g.xs[0],jx=clamp(Math.round((x-L[0])/p),0,L.length-1);
 let jr=clamp(Math.round((y-g.ys[1])/p)+1,0,g.ys.length-1);for(const i of [jr-1,jr+1])if(i>=0&&i<g.ys.length&&Math.abs(y-g.ys[i])<Math.abs(y-g.ys[jr]))jr=i;
 return {xj:L[jx],yj:g.ys[jr],dx:x-L[jx],dy:y-g.ys[jr],jr,jc:jr*1000+jx,hw:g.k*1.85,fine:clamp(p/74,.25,1),pitch:p}
}
/* The nib rides over a thin joint, so the first coat of paint bridges only part of it and the dark joint shows through along the rest.
   A second line over the top lays its own paint there, so the joints fill coat by coat. Dyes run into the joint instead. */
function groutCut652(){
 if(!stroke||demo||!bands[0]||bands[0].s.id!=='tunnel'||DYEINK[pen.ink]||playOn&&pen._groutCut652!==1)return;
 const j=joint142(stroke.x0,stroke.y0);if(!j)return;const g=grid142,X=stk.x,x0=Math.max(0,stroke.x0),x1=Math.min(W,stroke.x1),y0=Math.max(g.ys[0],stroke.y0),y1=Math.min(g.ys.at(-1),stroke.y1),h=j.hw;
 if(!(x1>x0)||!(y1>y0))return;
 X.save();X.setTransform(dpr,0,0,dpr,0,0);X.globalCompositeOperation='destination-out';X.fillStyle='#000';X.globalAlpha=INK[pen.ink]?.solid?.55:.64;X.beginPath();
 const line=(at,a,b,n,up)=>{const T=[],B=[],lay=()=>{if(T.length>2)T.concat(B.reverse()).forEach((p,i)=>X[i?'lineTo':'moveTo'](up?p[1]:p[0],up?p[0]:p[1]));T.length=B.length=0};
  for(let v=Math.floor(a/2)*2;v<=b+2;v+=2){const o=sm(clamp((.62*noise522(v/19,n*7.3,43)+.38*noise522(v/5,n*3.1,59)-.25)*3));if(o<.04){lay();continue}
   T.push([v,at-h*o*(.6+.5*noise522(v/3.1,n,61))]);B.push([v,at+h*o*(.6+.5*noise522(v/3.7,n,67))])}lay()};
 g.ys.forEach((y,n)=>{if(y>=y0-1&&y<=y1+1)line(y,x0,x1,n,0)});X.fill();X.beginPath()/* apart: crossing shapes wound opposite ways would cancel out */;g.xs[0].forEach((x,n)=>{if(x>=x0-1&&x<=x1+1)line(x,y0,y1,n+100,1)});
 X.fill();X.restore()
}
/* A run that gets to the floor spreads along the foot of the wall and creeps a little way out over it. The floor is seen almost edge on, so the puddle is wide and flat. */
function tunnelFoot652(d){
 const b=bands&&bands[0];if(!b||b.s.id!=='tunnel'||d.foot652||d.soft||d.wash||d.et||!(d.gy>.6)||!(d.vol>.03)||typeof d.col!=='string'||d.col[0]!=='#')return;
 const m=tunnelMap652(b);if(!m||Math.abs(d.y-m.foot)>8)return;d.foot652=1;
 const e=noise522(d.x*.37,5,73),e2=noise522(d.x*.71,9,79),r=Math.max(.8,d.r||1),A=r*(2.1+1.5*e+2*Math.min(1,d.vol)),h=r*(.62+.35*e2+.5*Math.min(1,d.vol)),y=m.foot-.4,s=(e2-.5)*r*1.6;
 vanInk626({col:d.lcol&&d.lcol[0]==='#'?d.lcol:d.col},x=>{x.globalAlpha=DYEINK[d.ty]?.82:.97;
  x.beginPath();x.ellipse(d.x+s,y+h*.45,A,h*.8,0,0,TAU);x.ellipse(d.x+s+(e-.5)*A*1.3,y+h*.8,A*(.45+.3*e2),h*.7,0,0,TAU);x.fill();
  x.beginPath();x.moveTo(d.x-r*.78,y-r*1.3);x.quadraticCurveTo(d.x-r*.85,y-h*.1,d.x-r*1.9,y+h*.3);x.lineTo(d.x+r*1.9,y+h*.3);x.quadraticCurveTo(d.x+r*.85,y-h*.1,d.x+r*.78,y-r*1.3);x.closePath();x.fill()})
}
