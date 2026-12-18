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
 if(r.load>.003){
  d.vol-=r.load;
  const bias=.75+u*.54;
  d.groutWick181={x:a==='y'?at:seam,y:a==='y'?seam:at,hz:a==='y',
    left:r.length*bias,right:r.length*(2-bias),wide:Math.max(.46,half*(dye?.73:.59)),
    alpha:clamp(.30+r.load*(dye?1.45:1.62),.33,dye?.76:.67),dye};
 }
 d.spd*=dye?.83:.89;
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
