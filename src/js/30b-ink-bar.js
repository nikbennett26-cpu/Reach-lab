/* INK BAR (7.99.299): the gauges live in the top bar instead of a row of their own.
   A see-through ink tank shows ink left (fill height) and mixing (unshaken paint splits, the pigment sinks; tap the tank
   to shake it), a small nib shows tip wear (it rounds off), and the bar's bottom edge is the squeeze / flow bar - drag it.
   It reads the same pen values the old bars did; the old #status row stays in the page (hidden) so nothing that
   updates it breaks. */
(function(){
 const tb=document.querySelector('.bar.top');if(!tb)return;
 const tank=document.createElement('button');tank.id='inkTank';tank.type='button';tank.setAttribute('aria-label','Ink tank');
 tank.innerHTML='<i class="tf"></i><i class="ts"></i><i class="tm"></i>';
 const nib=document.createElementNS('http://www.w3.org/2000/svg','svg');nib.id='nibG';nib.setAttribute('viewBox','0 0 14 20');nib.setAttribute('aria-hidden','true');
 nib.innerHTML='<path d="M2 1H12V10L7 19L2 10Z"/>';
 const edge=document.createElement('div');edge.id='sqEdge';edge.setAttribute('role','slider');edge.setAttribute('aria-label','Squeeze');
 edge.innerHTML='<i class="ef"></i><i class="et"></i>';
 const pb=document.getElementById('penBtn');
 if(pb&&pb.parentElement===tb){tb.insertBefore(tank,pb);tb.insertBefore(nib,pb)}else{tb.prepend(nib);tb.prepend(tank)}
 tb.appendChild(edge);document.body.classList.add('inkbar');
 const hx=c=>{if(typeof c!=='string'||c[0]!=='#')return[136,136,136];if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[1,3,5].map(i=>parseInt(c.substr(i,2),16)||0)};
 const mixW=(rgb,k)=>'rgb('+rgb.map(v=>Math.round(v+(255-v)*k)).join(',')+')';
 const tf=tank.querySelector('.tf'),ts=tank.querySelector('.ts'),tm=tank.querySelector('.tm'),ef=edge.querySelector('.ef'),et=edge.querySelector('.et'),np=nib.querySelector('path');
 let last='';
 function sync(){try{
  const empty=(pen.empty||pen.fillReq)&&!pen.fill,life=empty?0:clamp(pen.life??1),col=hx(typeof color==='string'?color:(pen.colors&&pen.colors[0])),
   mix=pen.shake?clamp(pen.mix??1):1,can=!!(pen.squeeze||pen.valve)&&!empty,
   fw=(document.getElementById('flowI')||{}).style?.width||'0%',fc=(document.getElementById('flowI')||{}).className||'',
   wear=pen.metal?0:clamp(Math.max(pen.fray||0,pen.round||0,pen.mush||0,pen.sw||0)),dry=clamp(pen.tipDry||0);
  const key=[empty,life.toFixed(3),col,mix.toFixed(2),can,fw,fc,wear.toFixed(2),dry.toFixed(2),!!pen.metal].join('|');if(key===last)return;last=key;
  const c='rgb('+col.join(',')+')',sep=pen.shake?(1-mix):0;
  /* settled pigment sinks to the bottom, the thin carrier above it goes pale */
  tf.style.height=life*100+'%';tf.style.background=sep>.02?mixW(col,.55*sep+.1):c;
  ts.style.height=(life*Math.min(1,.25+.4*sep)*100)+'%';ts.style.opacity=sep>.02?1:0;ts.style.background=c;
  tm.style.bottom=life*100+'%';tm.style.opacity=life>.02&&life<.995?1:0;tm.style.background=mixW(col,.35);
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
  if(pen.shake){pen.mix=1;tank.classList.remove('shk');void tank.offsetWidth;tank.classList.add('shk');showMix();save();toast('Shaken')}else toast(`Ink left ${Math.round((pen.life??1)*100)}%`)});
 /* drag the bottom edge to squeeze, the same scale as the old Squeeze bar */
 let drag=null;const setT=cx=>{const r=edge.getBoundingClientRect(),t=clamp((cx-r.left)/Math.max(1,r.width));
  if(pen.squeeze){pen.sat=+Math.min(satCap(),(fineSq()?Math.pow(t,1.6):t)*satCap()).toFixed(2);showFlow()}else if(pen.valve){pen.flow=+(0.1+t*1.4).toFixed(2);showFlow()}};
 edge.addEventListener('pointerdown',e=>{if(edge.classList.contains('off'))return;e.stopPropagation();e.preventDefault();drag=e.pointerId;try{edge.setPointerCapture(e.pointerId)}catch(_){}setT(e.clientX)});
 edge.addEventListener('pointermove',e=>{if(drag===e.pointerId){e.stopPropagation();setT(e.clientX)}});
 const end=e=>{if(drag!==null&&(e.pointerId===drag)){drag=null;save()}};edge.addEventListener('pointerup',end);edge.addEventListener('pointercancel',end);
 edge.addEventListener('click',e=>{e.stopPropagation();if(edge.classList.contains('off'))toast('Felt nib — steady flow')});
})();
