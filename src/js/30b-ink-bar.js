/* INK BAR (7.99.299): the gauges live in the top bar instead of a row of their own.
   A see-through ink tank shows ink left (fill height) and mixing (unshaken paint splits, the pigment sinks; tap the tank
   to shake it), a small nib shows tip wear (it rounds off), and the bar's bottom edge is the squeeze / flow bar - drag it.
   It reads the same pen values the old bars did; the old #status row stays in the page (hidden) so nothing that
   updates it breaks. */
(function(){
 const tb=document.querySelector('.bar.top');if(!tb)return;
 const tank=document.createElement('button');tank.id='inkTank';tank.type='button';tank.setAttribute('aria-label','Ink tank');
 tank.innerHTML='<canvas></canvas>';
 const nib=document.createElementNS('http://www.w3.org/2000/svg','svg');nib.id='nibG';nib.setAttribute('viewBox','0 0 14 20');nib.setAttribute('aria-hidden','true');
 nib.innerHTML='<path d="M2 1H12V10L7 19L2 10Z"/>';
 const edge=document.createElement('div');edge.id='sqEdge';edge.setAttribute('role','slider');edge.setAttribute('aria-label','Squeeze');edge.tabIndex=0;edge.setAttribute('aria-orientation','horizontal');
 edge.innerHTML='<i class="ef"></i><i class="et"></i>';
 const pb=document.getElementById('penBtn');
 if(pb&&pb.parentElement===tb){tb.insertBefore(tank,pb);tb.insertBefore(nib,pb)}else{tb.prepend(nib);tb.prepend(tank)}
 tb.appendChild(edge);document.body.classList.add('inkbar');
 const hx=c=>{if(typeof c!=='string'||c[0]!=='#')return[136,136,136];if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[1,3,5].map(i=>parseInt(c.substr(i,2),16)||0)};
 const mixW=(rgb,k)=>'rgb('+rgb.map(v=>Math.round(v+(255-v)*k)).join(',')+')';
 const tc=tank.querySelector('canvas'),tx=tc.getContext('2d'),ef=edge.querySelector('.ef'),et=edge.querySelector('.et'),np=nib.querySelector('path');

 /* SLOSH: the tank is drawn on a small canvas. The ink surface follows the phone's tilt on a spring, so it swings past and
    settles, and a quick move or a shake sends a ripple across it. Only draws while something is moving. */
 const TK={life:1,col:[136,136,136],sep:0,ang:0,v:0,amp:0,ph:0,dirty:1};
 /* the tank's box is read once and re-read only when it changes size (or is shown/hidden): reading it every frame forced a page layout on every frame of drawing */let tankBox=null;try{new ResizeObserver(()=>{tankBox=null;TK.dirty=1}).observe(tank)}catch(_){}addEventListener('resize',()=>{tankBox=null;TK.dirty=1});
 function drawTank(){const r=tankBox||(tankBox=tank.getBoundingClientRect());if(r.width<2||r.height<2)return;const W=Math.max(1,r.width-2),H=Math.max(1,r.height-2),dp=Math.min(3,devicePixelRatio||1);
  if(tc.width!==Math.round(W*dp)||tc.height!==Math.round(H*dp)){tc.width=Math.round(W*dp);tc.height=Math.round(H*dp);tc.style.width=W+'px';tc.style.height=H+'px'}
  const x=tx;x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H);if(TK.life<=.003)return;
  const c=TK.col,full='rgb('+c.join(',')+')',sep=TK.sep,lv=H-TK.life*H,sl=Math.tan(TK.ang),N=14;
  const surf=(px,k)=>lv+(px-W/2)*sl*k+TK.amp*Math.sin(px*.45+TK.ph)*k;
  const fill=(k,top,col)=>{x.beginPath();x.moveTo(0,H);for(let i=0;i<=N;i++){const px=W*i/N;x.lineTo(px,Math.min(H,top(px,k)))}x.lineTo(W,H);x.closePath();x.fillStyle=col;x.fill()};
  // Unshaken paint leaves clear binder on top. Pale paint can't get paler, so there it
  // shows as the oily grey-brown it really is.
  const pale=clamp(((.3*c[0]+.59*c[1]+.11*c[2])-130)/70),oil=c.map((v,i)=>v+([112,104,84][i]-v)*Math.min(1,.45+sep));
  const top=c.map((v,i)=>v+(255-v)*(.55*sep+.1)).map((v,i)=>v+(oil[i]-v)*pale);
  fill(1,surf,sep>.02?mixW(top,0):full);
  if(sep>.02){const sh=TK.life*H*Math.min(1,.25+.4*sep);fill(.45,(px,k)=>H-sh+(px-W/2)*sl*k,full)}
  x.beginPath();for(let i=0;i<=N;i++){const px=W*i/N,py=surf(px,1);i?x.lineTo(px,py):x.moveTo(px,py)}x.strokeStyle=mixW(c,.4);x.lineWidth=1.4;if(TK.life<.995)x.stroke()}
 let lastT=performance.now();
 function tick(now){requestAnimationFrame(tick);if(document.hidden)return;const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  const tg=Math.max(-.55,Math.min(.55,-(typeof tilt!=='undefined'?(tilt.x||0):0)*1.1));
  const a0=TK.ang;TK.v+=((tg-TK.ang)*60-TK.v*5.5)*dt;TK.ang+=TK.v*dt;TK.amp=Math.min(2.6,TK.amp*Math.pow(.25,dt)+Math.abs(TK.v)*dt*9);TK.ph+=dt*9;
  if(Math.abs(TK.ang-a0)>.0004||TK.amp>.04||TK.dirty){TK.dirty=0;drawTank()}}
 requestAnimationFrame(tick);
 // What the tank tells you at a glance: green, full and ready; amber, shake it first.
 function tankState230(empty,life,shakes,mix){return empty?'':shakes&&mix<.5?'shake':life>=.9?'full':''}
 let last='';
 function sync(){try{
  const empty=(pen.empty||pen.fillReq)&&!pen.fill,life=empty?0:clamp(pen.life??1),col=hx(typeof color==='string'?showCol601(pen,color):(pen.colors&&pen.colors[0])),
   mix=pen.shake?clamp(pen.mix??1):1,can=!!(pen.squeeze||pen.valve)&&!empty,
   fw=(document.getElementById('flowI')||{}).style?.width||'0%',fc=(document.getElementById('flowI')||{}).className||'',
   wear=pen.metal?0:clamp(Math.max(pen.fray||0,pen.round||0,pen.mush||0,pen.sw||0)),dry=clamp(pen.tipDry||0);
  const key=[empty,life.toFixed(3),col,mix.toFixed(2),can,fw,fc,wear.toFixed(2),dry.toFixed(2),!!pen.metal].join('|');if(key===last)return;last=key;
  const st230=tankState230(empty,life,!!pen.shake,mix);tank.classList.toggle('full230',st230==='full');tank.classList.toggle('shake230',st230==='shake');
  TK.life=life;TK.col=col;TK.sep=pen.shake?(1-mix):0;TK.dirty=1;
  tank.setAttribute('aria-label',empty?'Empty tank':`Ink left ${Math.round(life*100)}%`+(pen.shake?`, mixed ${Math.round(mix*100)}%`:'')+(st230==='full'?', full and ready':st230==='shake'?', tap to shake':''));
  /* the nib: a sharp point when fresh, rounding off as it wears; grey when it dries out */
  const tip=19-7*wear,sh=3*wear;np.setAttribute('d',`M2 1H12V${10-sh}C12 ${10-sh+3*wear} ${9.5+wear} ${tip} 7 ${tip}C${4.5-wear} ${tip} 2 ${10-sh+3*wear} 2 ${10-sh}Z`);
  np.style.fill=pen.metal?'#b9c0c7':dry>.2?'#7a7a7a':'#dcdcdc';
  edge.classList.toggle('off',!can);edge.tabIndex=can?0:-1;edge.setAttribute('aria-disabled',String(!can));edge.setAttribute('aria-label',pen.squeeze?'Squeeze':'Ink flow');edge.setAttribute('aria-valuemin',pen.squeeze?'0':'10');edge.setAttribute('aria-valuemax',String(pen.squeeze?Math.round(satCap()*100):150));edge.setAttribute('aria-valuenow',String(Math.round((pen.squeeze?(pen.sat??0):(pen.flow??1))*100)));edge.title=can?`${pen.squeeze?'Squeeze':'Ink flow'} ${Math.round((pen.squeeze?(pen.sat??0):(pen.flow??1))*100)}%`:'Steady flow';ef.style.width=can?fw:(empty?'0%':'66%');ef.className='ef '+fc;et.style.left=fw;
 }catch(_){}}
 /* keep it in step with every place that already redraws the old bars */
 const _sf=showFlow,_sm=showMix;showFlow=function(){const r=_sf.apply(this,arguments);sync();return r};showMix=function(){const r=_sm.apply(this,arguments);sync();return r};
 setInterval(()=>{if(!document.hidden)sync()},350);sync();
 /* the bottom bar takes the top bar's width so the two read as a pair */
 {const tl=document.querySelector('.tools'),fit=()=>{try{if(!tl)return;const w=tb.getBoundingClientRect().width;if(w>0){tl.style.setProperty('width',Math.round(w)+'px','important');tl.style.setProperty('max-width','calc(100vw - 8px)','important')}}catch(_){}};fit();try{new ResizeObserver(fit).observe(tb)}catch(_){}addEventListener('resize',fit);setTimeout(fit,400)}
 /* tap the little nib for a new one (same as New nib in the pen sheet) */
 nib.style.cursor='pointer';nib.setAttribute('role','button');nib.setAttribute('aria-label','New nib');nib.removeAttribute('aria-hidden');nib.addEventListener('click',e=>{e.stopPropagation();const n=document.getElementById('newnib');if(n)n.click()});
 /* tap the tank: shake a pen that has a mixing ball, otherwise say how much is left */
 tank.addEventListener('click',e=>{e.stopPropagation();try{audio()}catch(_){}if((pen.empty||pen.fillReq)&&!pen.fill){showRefills('Pick an ink to fill '+penNm(pen));return}
  if(pen.shake){pen.mix=1;TK.v+=4;TK.amp=2.6;tank.classList.remove('shk');void tank.offsetWidth;tank.classList.add('shk');showMix();save();toast('Shaken')}else{TK.v+=2.5;toast(`Ink left ${Math.round((pen.life??1)*100)}%`)}});
 /* drag the bottom edge to squeeze, the same scale as the old Squeeze bar */
 let drag=null;const setT=cx=>{const r=edge.getBoundingClientRect(),t=clamp((cx-r.left)/Math.max(1,r.width));
  if(pen.squeeze){pen.sat=+Math.min(satCap(),(fineSq()?Math.pow(t,1.6):t)*satCap()).toFixed(2);showFlow()}else if(pen.valve){pen.flow=+(0.1+t*1.4).toFixed(2);showFlow()}};
 edge.addEventListener('keydown',e=>{if(edge.classList.contains('off'))return;const delta=({ArrowLeft:-.05,ArrowDown:-.05,ArrowRight:.05,ArrowUp:.05,PageDown:-.15,PageUp:.15})[e.key];if(delta===undefined&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const lo=pen.squeeze?0:.1,hi=pen.squeeze?satCap():1.5,v=pen.squeeze?(pen.sat??0):(pen.flow??1),next=+(e.key==='Home'?lo:e.key==='End'?hi:clamp(v+delta,lo,hi)).toFixed(2);if(pen.squeeze)pen.sat=next;else if(pen.valve)pen.flow=next;showFlow();save()});
 edge.addEventListener('pointerdown',e=>{if(edge.classList.contains('off'))return;e.stopPropagation();e.preventDefault();drag=e.pointerId;try{edge.setPointerCapture(e.pointerId)}catch(_){}setT(e.clientX)});
 edge.addEventListener('pointermove',e=>{if(drag===e.pointerId){e.stopPropagation();setT(e.clientX)}});
 const end=e=>{if(drag!==null&&(e.pointerId===drag)){drag=null;save()}};edge.addEventListener('pointerup',end);edge.addEventListener('pointercancel',end);edge.addEventListener('lostpointercapture',end);
 edge.addEventListener('click',e=>{e.stopPropagation();if(edge.classList.contains('off'))toast('Felt nib. Steady flow')});
})();

/* INTRO WRITE-ON (7.99.307): the HANDSTYLE logo is painted on stroke by stroke, like it is written by hand, then STUDIO
   fades up. Drawn on a canvas on requestAnimationFrame (smooth at 60fps): each frame adds only the new bit of each brush
   stroke to a mask, then shows the white logo through that mask - two quick blits a frame, nothing re-rasterised. */
(function(){try{
 const img=document.getElementById('introPen');if(!img)return;if(getComputedStyle(img).display==='none'){setTimeout(()=>dispatchEvent(new Event('rl-introdone')),300);return}/* the wall photo is the logo now */
 const S=[/* H */'M75 58 L80 228','M140 32 L150 248','M32 152 L182 140',/* A */'M214 56 L172 232','M214 56 L242 230','M158 186 L258 166',
  /* N */'M266 228 L266 66','M272 66 L332 216','M332 216 L332 42',/* D */'M366 48 L370 218','M362 52 C415 62 450 100 446 150 C440 196 405 214 366 216',
  /* S */'M524 58 C488 56 458 78 462 112 C468 146 520 140 522 180 C524 212 478 218 456 186',/* T */'M498 70 L634 62','M566 74 L556 242',
  /* Y */'M580 92 L624 172','M694 46 L612 244',/* L */'M690 52 L662 214 L736 204',/* E */'M740 66 L752 226','M736 70 L828 62','M742 136 L812 126','M746 222 L842 186'];
 const LW=876,LH=340,cv=document.createElement('canvas');cv.className='introCv';cv.setAttribute('role','img');cv.setAttribute('aria-label','Handstyle Studio');
 const cssW=Math.min(img.getBoundingClientRect().width||innerWidth*.9,640),dp=Math.min(2,devicePixelRatio||1),W=Math.round(cssW*dp),H=Math.round(cssW*LH/LW*dp),k=W/LW;
 cv.width=W;cv.height=H;cv.style.cssText=`display:block;width:${cssW}px;height:${cssW*LH/LW}px;margin:0 0 22px 50%;transform:translateX(-50%)`;
 const go=()=>{try{go2()}catch(_){/* anything odd: show the plain logo */try{if(cv.isConnected)cv.replaceWith(img)}catch(__){}dispatchEvent(new Event('rl-introdone'))}};
 const go2=()=>{
  /* the logo, whitened once */
  const off=document.createElement('canvas');off.width=W;off.height=H;const ox=off.getContext('2d');ox.drawImage(img,0,0,W,H);ox.globalCompositeOperation='source-in';ox.fillStyle='#f6f5f0';ox.fillRect(0,0,W,H);
  const vx=cv.getContext('2d');
  /* stroking with the logo as the paint reveals it exactly under the brush: each frame only draws the new bit */
  vx.lineCap='round';vx.lineJoin='round';vx.lineWidth=46*k;vx.strokeStyle=vx.createPattern(off,'no-repeat');const sy=Math.round(258*k);
  /* sample every stroke into points once */
  const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg'),pe=document.createElementNS(ns,'path');sv.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');sv.appendChild(pe);document.body.appendChild(sv);/* Safari only measures paths that are in the page */
  const ST=S.map(d=>{pe.setAttribute('d',d);const L=pe.getTotalLength(),n=Math.max(2,Math.ceil(L/5)),pts=[];for(let i=0;i<=n;i++){const q=pe.getPointAtLength(L*i/n);pts.push([q.x*k,q.y*k])}return{pts,L,done:0}});sv.remove();if(!ST.every(q=>q.L>0&&isFinite(q.L)))throw 0;
  /* tagged, not drawn: one fast, steady hand. Each stroke runs at the same speed, the pen hops to the next one in the time
     it takes to travel there, and the whole word takes about a second and a quarter */
  const tot=ST.reduce((a,s)=>a+s.L,0),sp=tot/1150;let t=0,px=null;for(const s of ST){const p0=s.pts[0];if(px)t+=Math.max(16,Math.min(60,Math.hypot(p0[0]-px[0],p0[1]-px[1])/k/(sp*3.2)));s.t0=t;s.d=Math.max(40,s.L/sp);t+=s.d;px=s.pts[s.pts.length-1]}const tS=t-120,END=tS+420;
  img.replaceWith(cv);const ease=u=>u+.06*Math.sin(Math.PI*u)*(1-2*u);/* nearly constant speed: a flick in, a flick out */let start=0,fin=false;
  function frame(now){if(fin)return;if(!start){start=now;window.__iwS=now}const e=now-start;
   for(const s of ST){if(e<s.t0||s.done>=s.pts.length-1)continue;const to=Math.round(ease(Math.min(1,(e-s.t0)/s.d))*(s.pts.length-1));if(to>s.done){vx.beginPath();vx.moveTo(s.pts[s.done][0],s.pts[s.done][1]);for(let i=s.done+1;i<=to;i++)vx.lineTo(s.pts[i][0],s.pts[i][1]);vx.stroke();s.done=to}}
   if(e>=tS){const sa=Math.min(1,(e-tS)/400);vx.clearRect(0,sy,W,H-sy);vx.globalAlpha=sa;vx.drawImage(off,0,sy,W,H-sy,0,sy,W,H-sy);vx.globalAlpha=1}
   if(e<END)requestAnimationFrame(frame);else{vx.clearRect(0,0,W,H);vx.drawImage(off,0,0);fin=true;dispatchEvent(new Event('rl-introdone'))}}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){vx.drawImage(off,0,0);dispatchEvent(new Event('rl-introdone'));return}
  /* start once the page has settled, so the app loading underneath doesn't steal frames */
  /* (Low Power Mode caps Safari at 30fps, so a steady 30fps counts as calm too, and it never waits more than 1.5s) */
  let calm=0,last=0,first=0;const wait=now=>{if(!first)first=now;if(last&&now-last<45)calm++;else calm=0;last=now;if(calm>=15||now-first>1500)requestAnimationFrame(frame);else requestAnimationFrame(wait)};requestAnimationFrame(wait);
  setTimeout(()=>{if(!start&&!fin){vx.drawImage(off,0,0);fin=true;dispatchEvent(new Event('rl-introdone'))}},4000);/* rAF paused (tab hidden): just show it */
 };
 if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true});
}catch(_){}})();

