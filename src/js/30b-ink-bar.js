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
 const edge=document.createElement('div');edge.id='sqEdge';edge.setAttribute('role','slider');edge.setAttribute('aria-label','Squeeze');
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
 function drawTank(){const r=tank.getBoundingClientRect(),W=Math.max(1,r.width-2),H=Math.max(1,r.height-2),dp=Math.min(3,devicePixelRatio||1);
  if(tc.width!==Math.round(W*dp)||tc.height!==Math.round(H*dp)){tc.width=Math.round(W*dp);tc.height=Math.round(H*dp);tc.style.width=W+'px';tc.style.height=H+'px'}
  const x=tx;x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H);if(TK.life<=.003)return;
  const c=TK.col,full='rgb('+c.join(',')+')',sep=TK.sep,lv=H-TK.life*H,sl=Math.tan(TK.ang),N=14;
  const surf=(px,k)=>lv+(px-W/2)*sl*k+TK.amp*Math.sin(px*.45+TK.ph)*k;
  const fill=(k,top,col)=>{x.beginPath();x.moveTo(0,H);for(let i=0;i<=N;i++){const px=W*i/N;x.lineTo(px,Math.min(H,top(px,k)))}x.lineTo(W,H);x.closePath();x.fillStyle=col;x.fill()};
  fill(1,surf,sep>.02?mixW(c,.55*sep+.1):full);
  if(sep>.02){const sh=TK.life*H*Math.min(1,.25+.4*sep);fill(.45,(px,k)=>H-sh+(px-W/2)*sl*k,full)}
  x.beginPath();for(let i=0;i<=N;i++){const px=W*i/N,py=surf(px,1);i?x.lineTo(px,py):x.moveTo(px,py)}x.strokeStyle=mixW(c,.4);x.lineWidth=1.4;if(TK.life<.995)x.stroke()}
 let lastT=performance.now();
 function tick(now){requestAnimationFrame(tick);if(document.hidden)return;const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  const tg=Math.max(-.55,Math.min(.55,-(typeof tilt!=='undefined'?(tilt.x||0):0)*1.1));
  const a0=TK.ang;TK.v+=((tg-TK.ang)*60-TK.v*5.5)*dt;TK.ang+=TK.v*dt;TK.amp=Math.min(2.6,TK.amp*Math.pow(.25,dt)+Math.abs(TK.v)*dt*9);TK.ph+=dt*9;
  if(Math.abs(TK.ang-a0)>.0004||TK.amp>.04||TK.dirty){TK.dirty=0;drawTank()}}
 requestAnimationFrame(tick);
 let last='';
 function sync(){try{
  const empty=(pen.empty||pen.fillReq)&&!pen.fill,life=empty?0:clamp(pen.life??1),col=hx(typeof color==='string'?color:(pen.colors&&pen.colors[0])),
   mix=pen.shake?clamp(pen.mix??1):1,can=!!(pen.squeeze||pen.valve)&&!empty,
   fw=(document.getElementById('flowI')||{}).style?.width||'0%',fc=(document.getElementById('flowI')||{}).className||'',
   wear=pen.metal?0:clamp(Math.max(pen.fray||0,pen.round||0,pen.mush||0,pen.sw||0)),dry=clamp(pen.tipDry||0);
  const key=[empty,life.toFixed(3),col,mix.toFixed(2),can,fw,fc,wear.toFixed(2),dry.toFixed(2),!!pen.metal].join('|');if(key===last)return;last=key;
  TK.life=life;TK.col=col;TK.sep=pen.shake?(1-mix):0;TK.dirty=1;
  tank.setAttribute('aria-label',empty?'Empty tank':`Ink left ${Math.round(life*100)}%`+(pen.shake?`, mixed ${Math.round(mix*100)}%`:''));
  /* the nib: a sharp point when fresh, rounding off as it wears; grey when it dries out */
  const tip=19-7*wear,sh=3*wear;np.setAttribute('d',`M2 1H12V${10-sh}C12 ${10-sh+3*wear} ${9.5+wear} ${tip} 7 ${tip}C${4.5-wear} ${tip} 2 ${10-sh+3*wear} 2 ${10-sh}Z`);
  np.style.fill=pen.metal?'#b9c0c7':dry>.2?'#7a7a7a':'#dcdcdc';
  edge.classList.toggle('off',!can);ef.style.width=can?fw:(empty?'0%':'66%');ef.className='ef '+fc;et.style.left=fw;
 }catch(_){}}
 /* keep it in step with every place that already redraws the old bars */
 const _sf=showFlow,_sm=showMix;showFlow=function(){const r=_sf.apply(this,arguments);sync();return r};showMix=function(){const r=_sm.apply(this,arguments);sync();return r};
 setInterval(()=>{if(!document.hidden)sync()},350);sync();
 /* the bottom bar takes the top bar's width so the two read as a pair */
 {const tl=document.querySelector('.tools'),fit=()=>{try{if(!tl)return;const w=tb.getBoundingClientRect().width;if(w>0){tl.style.setProperty('width',Math.round(w)+'px','important');tl.style.setProperty('max-width','calc(100vw - 8px)','important')}}catch(_){}};fit();try{new ResizeObserver(fit).observe(tb)}catch(_){}addEventListener('resize',fit);setTimeout(fit,400)}
 /* tap the tank: shake a pen that has a mixing ball, otherwise say how much is left */
 tank.addEventListener('click',e=>{e.stopPropagation();try{audio()}catch(_){}if((pen.empty||pen.fillReq)&&!pen.fill){showRefills('Pick an ink to fill '+penNm(pen));return}
  if(pen.shake){pen.mix=1;TK.v+=4;TK.amp=2.6;tank.classList.remove('shk');void tank.offsetWidth;tank.classList.add('shk');showMix();save();toast('Shaken')}else{TK.v+=2.5;toast(`Ink left ${Math.round((pen.life??1)*100)}%`)}});
 /* drag the bottom edge to squeeze, the same scale as the old Squeeze bar */
 let drag=null;const setT=cx=>{const r=edge.getBoundingClientRect(),t=clamp((cx-r.left)/Math.max(1,r.width));
  if(pen.squeeze){pen.sat=+Math.min(satCap(),(fineSq()?Math.pow(t,1.6):t)*satCap()).toFixed(2);showFlow()}else if(pen.valve){pen.flow=+(0.1+t*1.4).toFixed(2);showFlow()}};
 edge.addEventListener('pointerdown',e=>{if(edge.classList.contains('off'))return;e.stopPropagation();e.preventDefault();drag=e.pointerId;try{edge.setPointerCapture(e.pointerId)}catch(_){}setT(e.clientX)});
 edge.addEventListener('pointermove',e=>{if(drag===e.pointerId){e.stopPropagation();setT(e.clientX)}});
 const end=e=>{if(drag!==null&&(e.pointerId===drag)){drag=null;save()}};edge.addEventListener('pointerup',end);edge.addEventListener('pointercancel',end);
 edge.addEventListener('click',e=>{e.stopPropagation();if(edge.classList.contains('off'))toast('Felt nib — steady flow')});
})();

/* INTRO WRITE-ON (7.99.305): the HANDSTYLE logo is painted in stroke by stroke, like it is being written by hand,
   then STUDIO fades up. The logo PNG is revealed through an SVG mask of thick brush paths traced over its letters. */
(function(){try{
 const img=document.getElementById('introPen');if(!img||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const S=[/* H */'M75 58 L80 228','M140 32 L150 248','M32 152 L182 140',/* A */'M214 56 L172 232','M214 56 L242 230','M158 186 L258 166',
  /* N */'M266 228 L266 66','M272 66 L332 216','M332 216 L332 42',/* D */'M366 48 L370 218','M362 52 C415 62 450 100 446 150 C440 196 405 214 366 216',
  /* S */'M524 58 C488 56 458 78 462 112 C468 146 520 140 522 180 C524 212 478 218 456 186',/* T */'M498 70 L634 62','M566 74 L556 242',
  /* Y */'M580 92 L624 172','M694 46 L612 244',/* L */'M690 52 L662 214 L736 204',/* E */'M740 66 L752 226','M736 70 L828 62','M742 136 L812 126','M746 222 L842 186'];
 const ns='http://www.w3.org/2000/svg',W=876,H=340,svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','introSvg');svg.setAttribute('role','img');svg.setAttribute('aria-label','Handstyle Studio');
 const id='iw'+Math.random().toString(36).slice(2,7);
 svg.innerHTML=`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><g fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"></g><rect class="st" x="0" y="250" width="${W}" height="${H-250}" fill="#fff" opacity="0"/><rect class="all" x="0" y="0" width="${W}" height="${H}" fill="#fff" opacity="0"/></mask></defs><image href="${img.getAttribute('src')}" x="0" y="0" width="${W}" height="${H}" mask="url(#${id})"/>`;
 const g=svg.querySelector('g'),paths=S.map(d=>{const p=document.createElementNS(ns,'path');p.setAttribute('d',d);g.appendChild(p);return p});
 svg.style.cssText='display:block;width:'+(img.getBoundingClientRect().width||Math.min(380,innerWidth*.88))+'px;max-width:100%;height:auto;margin:0 auto';
 img.replaceWith(svg);
 const L=paths.map(p=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l;return l}),tot=L.reduce((a,b)=>a+b,0);
 let t=250;paths.forEach((p,i)=>{const d=Math.max(90,L[i]/tot*1900);setTimeout(()=>{p.style.transition=`stroke-dashoffset ${d}ms cubic-bezier(.45,.05,.4,1)`;p.style.strokeDashoffset=0},t);t+=d+45});
 const st=svg.querySelector('.st'),all=svg.querySelector('.all');
 setTimeout(()=>{st.style.transition='opacity .5s';st.setAttribute('opacity','1')},t);
 setTimeout(()=>{all.style.transition='opacity .3s';all.setAttribute('opacity','1')},t+500);
}catch(_){}})();
/* the intro's start button wears the ink bar: a tank of white paint and the squeeze edge */
(function(){try{const b=document.getElementById('introGo');if(!b)return;const t=b.textContent.trim();
 b.innerHTML='<span class="itk"><svg width="40" height="32" viewBox="0 0 40 32" aria-hidden="true"><path d="M0 12 Q10 9 20 12 T40 11 V32 H0Z" fill="#f8f8f5"/><path d="M0 12 Q10 9 20 12 T40 11" stroke="#ffffff" stroke-width="1.4" fill="none"/></svg></span><span class="itx"></span><span class="iar" aria-hidden="true">→</span><span class="ied" aria-hidden="true"><i></i></span>';
 b.querySelector('.itx').textContent=t;const it=document.getElementById('intro');if(it)setTimeout(()=>it.classList.add('lit'),300)}catch(_){}})();
