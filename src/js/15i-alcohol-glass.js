const alcoholGlassPalette192=new Map();
function alcoholGlassActive192(s,ink,col){
 if(!pen||pen._alcoholGlass192===0||pen.multi||!s||s.wet||s.id!=='glass'&&s.id!=='shop'||typeof col!=='string'||!/^#[0-9a-f]{6}$/i.test(col)||METAL[col.toLowerCase()]||METAL[(typeof color==='string'?color:'').toLowerCase()])return false;
 if(ink===INK.alcohol)return true;
 return (ink===INK.stain||ink===INK.bleed||ink===INK.flow)&&(/^std-alcohol-/.test(pen.fill||'')||pen.fill==='std-black'||pen.fill==='std-black-vio'||pen.props?.base==='alcohol');
}
function alcoholGlassPal192(col){
 const key=col.toLowerCase();let q=alcoholGlassPalette192.get(key);if(q)return q;
 const rgb=hex(key),hi=Math.max(...rgb),lo=Math.min(...rgb),chroma=(hi-lo)/Math.max(1,hi);
 const css=v=>'#'+v.map(c=>Math.round(clamp(c,0,255)).toString(16).padStart(2,'0')).join('');
 const tau=1.25+.85*(1-hi/255);
 const rgbT=chroma>.08&&hi>=24?rgb.map(c=>255*Math.exp(-tau*(.058+1.14*Math.pow(1-c/hi,1.03)))):rgb;
 q={filter:css(rgbT),pool:css(rgbT.map(c=>c*.68)),light:chroma*clamp(hi/140)};
 if(alcoholGlassPalette192.size>=128)alcoholGlassPalette192.delete(alcoholGlassPalette192.keys().next().value);
 alcoholGlassPalette192.set(key,q);return q
}
function alcoholGlassColor192(s,ink,col){
 return alcoholGlassActive192(s,ink,col)?alcoholGlassPal192(col===curCol()?_curCol0():col).filter:col
}
function alcoholGlassComposite192(x,ink,s){
 if(!alcoholGlassActive192(s,ink,curCol()))return false;
 const f=clamp(mixF()*primeF()),p=clamp(stroke?.pmax??.5);
 x.globalCompositeOperation='multiply';x.globalAlpha=.72+.16*f+.045*p;return true
}
let alcoholGlassScratch192=null;
function alcoholGlassLift192(x,ink,s){
 const col=_curCol0();if(!alcoholGlassActive192(s,ink,col))return false;
 // Clip a restrained backscatter to the fresh coat only. At crossings, let absorption accumulate.
 const {light}=alcoholGlassPal192(col);
 if(!stroke||!light||!stk.c.width||!idm.c.width)return true;
 const [X,Y,w0,h0]=sBox(),w=Math.min(w0,stk.c.width-X,idm.c.width-X),h=Math.min(h0,stk.c.height-Y,idm.c.height-Y);
 if(w<1||h<1)return true;
 let c=alcoholGlassScratch192;if(!c)c=alcoholGlassScratch192=document.createElement('canvas');
 if(c.width<w||c.height<h||c.width>stk.c.width||c.height>stk.c.height){c.width=Math.min(stk.c.width,Math.max(w,Math.ceil(w/64)*64));c.height=Math.min(stk.c.height,Math.max(h,Math.ceil(h/64)*64))}
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
 g.drawImage(stk.c,X,Y,w,h,0,0,w,h);g.globalCompositeOperation='destination-out';g.drawImage(idm.c,X,Y,w,h,0,0,w,h);
 const shade=s.mean?clamp((.65-lum(s.mean))/.58):1;
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='screen';x.globalAlpha=.36*light*shade;
 x.drawImage(c,0,0,w,h,X,Y,w,h);x.restore();return true
}
function alcoholGlassPools192(s,ink){
 if(!stroke?.pools?.length)return;
 const col=_curCol0(),pools=stroke.pools;
 if(!alcoholGlassActive192(s,ink,col))return;
 const x=stk.x,R0=R();x.save();x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='source-atop';
 x.globalAlpha=.22;x.fillStyle=alcoholGlassPal192(col).pool;
 x.beginPath();for(const q of pools.slice(0,40)){
  const [px,py,r0]=Array.isArray(q)?q:[q.x,q.y,q.r];
  const r=Math.min(R0*1.05,r0*.63);if(!(r>.25))continue;
  x.moveTo(px+r,py);x.ellipse(px,py,r,r*.81,0,0,Math.PI*2)
 }x.fill();x.restore()
}
