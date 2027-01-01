/* THE INK CARD: one layout for Brew Lab and the pen info sheet. Every row is a short label, a five-step meter in the ink's own
   colour and a few plain words, all read from the same profile and traits every effect uses (one ink system). Two groups:
   how it sits on the wall, then how it moves. */
function inkCardHTML(o){const P=o.P||{},t=P.tr||{},mc=o.mc||'#888',L=lum(hex(mc)),fill=L<.22?'var(--ink)':mc,
 meter=v=>{const n=Math.round(clamp(v)*5);let h='<span class="icm" aria-hidden="true">';for(let k=0;k<5;k++)h+=`<i${k<n?` style="background:${fill}"`:''}></i>`;return h+'</span>'},
 pick=(v,a)=>a[Math.min(a.length-1,Math.floor(clamp(v)*a.length*.999))],row=(n,v,w)=>`<div class="icr"><span class="icl">${n}</span>${v==null?'<span class="icm"></span>':meter(v)}<span class="icw">${w}</span></div>`,
 tau=o.tau??P.dry??1,dryV=clamp(1.25-tau*.42),dryW=tau<=.65?'flash-dry':tau>=1.7?'very slow, stays tacky':tau>=1.25?'slow':tau<=.9?'fast':'medium',
 cov=P.cover??.7,st=P.stain??0,rn=P.runny??.5;
 const wall=[row('Cover',cov,pick(cov,['see-through','semi-see-through','solid'])),row('Stain',st,st>=.55?'hard, bites deep':st>=.3?'medium':'light'),row('Dry',dryV,dryW)];
 if(t.lift>0)wall.push(row('Dark wall',t.lift,'shows its colour'));if(o.buff)wall.push(row('Buff',o.buffV??null,o.buff));
 const move=[row('Runs',rn,(rn<.15?'hardly':rn<.5?'when built up':'easily')+` · ${Math.round(t.fade||4)} s`),row('Run ends',t.bead,pick(t.bead,['fine tip','small drop','round drop','fat teardrop'])),
  row('Edges',t.edge,pick(t.edge,['toothy','soft','clean'])),row('Wet cross',t.blend,pick(t.blend,['barely mixes','marbles','swirls together']))];
 if(t.sep>.04&&t.sepC)move.push(row('Colour split',t.sep*1.6,`<i class="icdot" style="background:${t.sepC}"></i>`+(t.sep<.2?'hint at the edges':'edges and run tips')));
 return `<div class="ic"><div class="ich"><i class="icsw" style="background:${mc}"></i><div><b>${o.title||''}</b>${o.sub?`<span>${o.sub}</span>`:''}</div></div><div class="icg">${wall.join('')}</div><div class="icg">${move.join('')}</div>${o.warn||''}</div>`}
function buffShort(b){const s=buffTxt(b)||'';return s.split(/ — | · /)[0]}
function mixRead(m){const t=mixType(m),I=INK[t],kd=mixKind(m),juice=juiceOf(m),P=profileOf(m);const SM=stainModel(m),stain=SM.ghost,stWhy=(SM.dom?PIGS[SM.dom].n.split(' /')[0].toLowerCase():'no dye')+' in '+m.base+' · '+(SM.P>=.75?'deep':SM.P>=.45?'medium':'shallow')+' penetration'+(SM.L>=.3?' · binder locks it in':'');const bar=v=>'▮'.repeat(Math.round(clamp(v)*5))+'▯'.repeat(5-Math.round(clamp(v)*5));const mc=mixColor(m),pr=mixProps(m);const dryTxt=pr.tauMul<=.65?'flash-dry (evaporates mid-run)':pr.tauMul>=1.7?'very slow (stays wet & tacky)':pr.tauMul>=1.25?'slow — runs longer':m.base==='paint'?'medium (opaque paint)':m.base==='water'?'medium, re-wets in water':'fast (alcohol)';const viscTxt=pr.viscMul>=1.4?'thick & syrupy':pr.viscMul<=.75?'thin & runny':'balanced';const ingTxt=[...m.pigs].map(id=>PIGS[id]?.n).filter(Boolean).join(' + ')||'No pigment (clear base)';return {t,juice,mc,pr,kd,html:inkCardHTML({mc,P,title:kd==='dye'&&m.base!=='alcohol'&&/alcohol/i.test(I.label)?I.label.replace(/alcohol/i,m.base==='oil'?'oil':m.base):I.label,sub:ingTxt+' · '+viscTxt,tau:pr.tauMul,buff:buffShort(buffOf(t,pr)),buffV:(buffOf(t,pr)||{}).lift,
  warn:(pr.corrosive>0?`<p class="icn">${pr.corrosive>=.6?'Corrosive: etches and stains the wall for good':'Hot solvent: bites into the wall'}</p>`:'')+((m.add.has('hum')||m.add.has('dot3'))?'<p class="icn">Nib stays wet with the cap off</p>':'')+(pr.matte?'<p class="icn">Matte, sheds water</p>':P.gloss?'<p class="icn">Dries glossy</p>':'')+(pr.warns&&pr.warns.length?'<div class="icwarn">'+pr.warns.join('<br>')+'</div>':'')})}}
function renderMix(){for(const b of document.querySelectorAll('#mxBase .btn'))b.setAttribute('aria-pressed',b.dataset.v===MX.base);for(const b of document.querySelectorAll('#mxAdd .btn')){b.setAttribute('aria-pressed',MX.add.has(b.dataset.v));let cl=false;if(!MX.add.has(b.dataset.v)){try{const n0=mixCompat(MX).warns.length,a2=new Set(MX.add);a2.add(b.dataset.v);cl=mixCompat(Object.assign({},MX,{add:a2})).warns.length>n0}catch(_){}}b.classList.toggle('clash',cl)}$('#mxAddTxt').innerHTML=[...MX.add].map(k=>ADD[k]).join('<br>')||'Tap to add. Each one changes how the ink behaves.';
 $('#mxPotV').textContent=MX.pot+'%';$('#mxBindV').textContent=MX.bind+'%';$('#mxThinV').textContent=MX.thin+'%';
 $('#mxSw').innerHTML=Object.entries(PIGS).map(([id,g])=>`<button class="btn" data-p="${id}" aria-pressed="${MX.pigs.has(id)}" style="display:inline-flex;align-items:center;gap:6px"><i style="width:12px;height:12px;border-radius:50%;background:${g.c};border:1px solid #666;flex:none"></i>${g.n}</button>`).join('');
 const pt=$('#mxPigTxt');if(pt)pt.innerHTML=[...MX.pigs].filter(id=>PIGS[id]).map(id=>'<b>'+PIGS[id].n+':</b> '+PIGS[id].d).join('<br>')||'Tap one or more raw colourants/pigments to mix your colour from scratch.';
 renderAmt();{const _r=mixRead(MX);$('#mxOut').innerHTML=_r.html;mxDotSet(_r)}}
function renderMine(){const mine=BOTTLES.filter(b=>b.brand==='Brew Lab'||b.brand==='Ink bench'),el=$('#mxMine');if(!el)return;
 el.innerHTML=mine.length?'<span class="lbl">Your inks</span>'+mine.map(b=>`<div class="row" style="align-items:center;justify-content:space-between;gap:10px;margin:0 0 6px"><span style="display:flex;align-items:center;gap:10px;min-width:0"><i style="width:22px;height:22px;border-radius:50%;flex:none;background:${esc(b.colors[0])};border:1px solid #444"></i><span class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.name)}</span></span><span style="display:flex;gap:6px">${b.recipe?`<button class="btn" data-edit="${esc(b.id)}">Edit</button>`:''}<button class="btn" data-del="${esc(b.id)}" aria-label="Delete ${esc(b.name)}">Delete</button></span></div>`).join(''):''}
function delMix(id){const i=BOTTLES.findIndex(b=>b.id===id);if(i<0)return;const n=BOTTLES[i].name;BOTTLES.splice(i,1);try{const mx=JSON.parse(localStorage.getItem('rlMixes')||'[]').filter(m=>m.id!==id);localStorage.setItem('rlMixes',JSON.stringify(mx))}catch(_){}
 renderMine();renderFill();toast(`${n} deleted. Pens already filled with it keep the ink until they run dry`)}
function openMix(){if(!proOn()){showPay('The Brew Lab lets you mix any colour and ink. Black and white ink are free.');return}renderMix();renderMine();openSheet('mixSheet')}
/* PARTS: how much of each colourant goes in — drives the colour, the stain and the buff, not just which ones are ticked */
function renderAmt(){const el=$('#mxAmt');if(!el)return;const ids=[...MX.pigs].filter(id=>PIGS[id]);if(ids.length<1){el.innerHTML='';return}const sh=pShares(MX);
 el.innerHTML='<span class="lbl" style="display:block;margin:2px 0 4px">Amounts (parts)</span>'+ids.map(id=>{const g=PIGS[id],v=Math.round((MX.amt[id]||1));return `<div class="amtR"><i style="background:${g.c}"></i><span>${g.n}</span><input type="range" min="1" max="10" step="1" value="${v}" data-amt="${id}" aria-label="${g.n} parts"><b data-amtv="${id}">${v} · ${Math.round((sh[id]||0)*100)}%</b></div>`}).join('')}
/* the bar that stays on screen shows the colour you are mixing, so you never have to scroll to see what you are making */function mxDotSet(r){try{const d=document.getElementById('mxDot');if(d&&r&&r.mc)d.style.background=r.mc}catch(_){}}
function amtLabels(){const sh=pShares(MX);for(const b of document.querySelectorAll('#mxAmt [data-amtv]')){const id=b.dataset.amtv;b.textContent=`${Math.round(MX.amt[id]||1)} · ${Math.round((sh[id]||0)*100)}%`}}
function bottleMix(){const r=mixRead(MX),n=($('#mxName').value||'').trim()||'My mix '+(BOTTLES.filter(b=>b.brand==='Brew Lab'||b.brand==='Ink bench').length+1);
 const _pp=[...MX.pigs].filter(id=>PIGS[id]),_eq=_pp.every(id=>(MX.amt[id]||1)===(MX.amt[_pp[0]]||1)),pList=_pp.map(id=>PIGS[id].n+(!_eq?' ×'+(MX.amt[id]||1):'')).join(' + ')||'clear base';
 const B={id:'mix'+Date.now().toString(36),brand:'Brew Lab',name:n,ink:r.t,colors:[r.mc],props:r.pr,humect:(MX.add.has('hum')||MX.add.has('dot3'))?1:0,gloss:profileOf(MX).gloss,shift:MX.add.has('shift')?1:0,shake:(r.kd==='paint'||r.kd==='metal'||MX.pigs.has('pearl'))?1:0,juice:+r.juice.toFixed(2),label:`${n} — homemade: ${MX.base} base, ${pList}, ${MX.pot}% load, ${MX.bind}% binder, ${MX.thin}% thinner${MX.add.size?', + '+[...MX.add].map(k=>({hum:'glycerin',surf:'flow agent',ret:'retarder',methl:'methanol',pen:'penetrant',vio:'violet booster',oil:'oil stain',dot3:'brake fluid',meth:'blue booster',xylene:'xylene',mek:'acetone',acid:'acid bite',fecl:'rust etch',agno3:'silver darkener',garvey:'Garvey ink',bitu:'tar',rosin:'rosin',fish:'Penetrol',silica:'gel thickener',wax:'beeswax',silic:'silicone',uv:'UV brightener',shift:'colour shift',etch:'glass etch'})[k]||k).join(', '):''}`,note:`${INK[r.t].label}${r.juice>.15?' · juicy':''}`,recipe:{base:MX.base,pot:MX.pot,bind:MX.bind,thin:MX.thin,pigs:[..._pp],amt:Object.fromEntries(_pp.map(id=>[id,MX.amt[id]||1])),add:[...MX.add]}};
 BOTTLES.unshift(B);try{const mx=JSON.parse(localStorage.getItem('rlMixes')||'[]');mx.unshift(B);localStorage.setItem('rlMixes',JSON.stringify(mx.slice(0,20)))}catch(_){}
 if(pen.empty||pen.fillReq){fillPen(pen,B);toast(`${n} bottled and loaded into the ${penNm(pen)}`)}else toast(`${n} bottled. Pick an empty marker to fill it`);
 closeSheets();if(pen.empty||pen.fillReq)setTimeout(()=>{renderFill()},0)}
function renderFill(){if(pen.empty||pen.fillReq)ensureStd();renderRack()}
/* Future Juice: thin, fast ink dries to a surface-dependent colour; pooled ink stays violet-blue */
const FJ={glass:['#b8ae4e','#bab6df'],wplastic:['#b3aa4c','#b6b2dc'],plastic:['#a9a24c','#a9a5d2']};
const futDry=s=>FJ[s.id]||FJ.glass;const shifts=[];
function poolAt(x,y,r,v){const a=v===0?.18:.004+.05*Math.pow(clamp(1-(v||0)/.9),2),p=need(pool).x;p.fillStyle=`rgba(0,0,0,${a.toFixed(3)})`;p.beginPath();p.arc(x,y,r*.85,0,TAU);p.fill()}

const inc=(t,a,b)=>{const c0=t*a,c1=t*b;return c1>=1?1:Math.max(0,(c1-c0)/(1-c0))};
function runShifts(now){for(let i=shifts.length-1;i>=0;i--){const p=shifts[i],pr=sm(clamp((now-p.t0)/p.T)),d=pr-p.done;if(d<.012&&pr<1)continue;
 const bx=baked.x;bx.save();bx.globalAlpha=inc(.97,p.done,pr);bx.drawImage(p.lay,p.x,p.y,p.w,p.h);bx.globalAlpha=inc(.6,p.done,pr);bx.drawImage(p.ed,p.x,p.y,p.w,p.h);bx.restore();p.done=pr;dirty=true;if(pr>=1)shifts.splice(i,1)}}
const CNAMES=[['Black','#121212'],['White','#f6f6f2'],['Silver','#b9bdc2'],['Red','#d62b1f'],['Blue','#1f4fbf'],['Cyan','#19b8e6'],['Yellow','#ffd400'],['Pink','#ff4fa3'],['Magenta','#c0157a'],['Green','#2a8a3a'],['Olive','#5a5a28'],['Purple','#6a3aa8'],['Orange','#f07a1a'],['Rust','#8a3418'],['Brown','#5a3420'],['Grey','#8a8d90'],['Copper black','#2b1a12'],['Violet-blue','#3b2fc0'],['Cream frost','#ece6d6'],['Neon green','#3dff6a'],['Neon yellow','#e8ff2a']];
/* nearest colour name by hue first (weighted by how saturated each side is), then lightness and saturation —
   catches sky blues, cyans, olives and browns that a plain RGB-distance match used to call "Chrome" or "Grey" */
function rgb2hls(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return[0,l,0];const d=mx-mn,s=l>.5?d/(2-mx-mn):d/(mx+mn);let h;if(mx===r)h=(g-b)/d+(g<b?6:0);else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;return[h/6,l,s]}
const CNHLS=CNAMES.map(([n,h])=>{const v=hex(h);return[n,...rgb2hls(v[0],v[1],v[2])]});
/* a pen whose colours carry different paints (RZ30): pick the paint that goes with the chosen colour; metallic and shiny are Pro */
function colInkLocked(c){return !!(pen.cInk&&pen.cInk[c])&&!proOn()}
function applyColInk(){const p=pen;if(!p||!p.cInk||!p._var)return;if(colInkLocked(color)||!p.colors.includes(color))color=p.colors[0];const v=p._var[p.cInk[color]||'oil'];if(v&&(p.ink!==v.ink||p.props!==v.props)){p.ink=v.ink;p.props=v.props}}
function cname(c){if(strongPal601(pen,c))return pen.fill==='std-black-vio'?'Violet':pen.fill==='std-alcohol-red'?'Red':'Royal blue';if(pen.cNames&&pen.cNames[c])return pen.cNames[c];if(pen.fb2&&FB2[c])return FB2[c][1];if(pen.ink==='chrome')return'Chrome';if(pen.ink==='etch')return'Frost etch';if(pen.ink==='future')return'Colour shift';
 const v=hex(c),[h,l,sat]=rgb2hls(v[0],v[1],v[2]);let best='',bd=1e9;
 for(const[n,h2,l2,s2]of CNHLS){const dh=Math.min(Math.abs(h-h2),1-Math.abs(h-h2)),satW=Math.max(sat,s2)>0?Math.sqrt(Math.min(sat,s2)):0,d=(dh*2.2)**2*satW*3+(l-l2)**2+(sat-s2)**2*1.2;if(d<bd){bd=d;best=n}}
 return best}
function renderCSheet(){const html=pen.colors.map(c=>`<button class="cs" data-c="${c}" aria-pressed="${c===color}"><i style="background:${pen.fb2&&FB2[c]?`linear-gradient(135deg,${FB2[c][0]} 50%,${c} 50%)`:c}"></i>${cname(c)}${pen.cInk&&pen.cInk[c]?(/shiny|gold|silver|bronze/i.test(cname(c))?'':pen.cInk[c]==='chrome'?' · shiny':' · metallic')+(proOn()?'':' · Pro'):METAL[c]?' · metallic':''}</button>`).join('');
 $('#cgrid').innerHTML=html;$('#colTitle').textContent='Colours';$('#colHint').textContent=`${pen.brand} ${penNm(pen)} — ${pen.colors.length} colour${pen.colors.length>1?'s':''}`+((pen.empty||pen.fillReq)&&!pen.fill?'. Fill it with an ink first.':'');const _cd=$('#colDot');if(_cd)_cd.style.background=color}
/* FIRST TIME: an empty pen can't draw, so say so plainly and put the one action that fixes it under the thumb */
function emptyCta(on){let e=document.getElementById('emptyCta');if(!e){e=document.createElement('div');e.id='emptyCta';e.innerHTML='<b>This pen is empty</b><span id="emptyTx"></span><button class="btn pri" id="emptyGo"></button>';document.body.appendChild(e);e.querySelector('#emptyGo').addEventListener('click',()=>{e.hidden=true;openInk()})}{const tx=e.querySelector('#emptyTx'),go=e.querySelector('#emptyGo');if(tx)tx.textContent=proOn()?'Pick an ink or paint to fill it.':'Pick black or white to fill it.';if(go)go.textContent='Choose ink'}const intro=document.getElementById('intro');const up=intro&&intro.offsetParent!==null;e.hidden=!on||up||(typeof down!=='undefined'&&down)}
function renderColors(){try{waxReady641()}catch(_){}try{renderPenTip()}catch(_){}try{applyColInk()}catch(_){}renderFill();renderCSheet();/* a pen with nothing brewed into it has no colour yet, so no swatch until the Brew Lab has made one */const _noCol=(pen.empty||pen.fillReq)&&!pen.fill;try{emptyCta(_noCol)}catch(_){}$('#colors').innerHTML=_noCol?'<button class="sw" style="background:#333;color:white" aria-label="Choose ink" aria-pressed="true">+</button>':`<button class="sw" style="background:${esc(showCol601(pen,color))}" data-c="${esc(color)}" aria-label="${(pen.empty||pen.fillReq)?'Choose ink type and colour':'Change colour'}: ${cname(color)}" aria-pressed="true"></button>${pen.colors.length>1?`<span class="ccount">${pen.colors.length}</span>`:''}`;
 $('#angleBox').style.display=pen.tip==='chisel'?'':'none';$('#angleV').innerHTML=angleArt(angle);const fb=$('#flip');fb.hidden=!pen.ends;$('#newnib').hidden=!!(pen.metal||INK[pen.ink].solid||pen.ink==='etch'&&pen.tip==='needle');$('#vsBox').hidden=!pen.adjust;if(pen.adjust){$('#vs').value=pen.vs;$('#vsV').textContent=['Trickle','Low','Medium','High','Flood'][pen.vs-1]}if(pen.ends)fb.querySelector('span').textContent='Flip to '+pen.ends[1-(pen.end||0)].tip;showFlow();showMix();showHint()}
function meter(id,lbl,txt,w,cls){if(!window.HSPhysicsV25){$(id).style.width=clamp(w)*100+'%';$(id).className=cls||'';$(lbl).textContent=txt;return}const el=$(id),label=$(lbl),width=clamp(w)*100+'%',c=cls||'';el.style.width=width;if(el.className!==c)el.className=c;if(label.textContent!==txt)label.textContent=txt}
function showMix(){try{paintFsMix()}catch(_){}const sb=document.querySelector('.sbar[data-bar=mix]');if(sb)sb.classList.toggle('no',!pen.shake);if(pen.shake)meter('#mixI','#mixLbl',`Mixed ${Math.round(pen.mix*100)}%`,pen.mix,pen.mix<.5?'low':'');else meter('#mixI','#mixLbl','No mixing ball',0)}
/* an empty pen has nothing to show: the status bars appear once it is loaded with an ink */
function statusVis(){const st=document.querySelector('#status');if(st)st.style.display=((pen.empty||pen.fillReq)&&!pen.fill)?'none':''}
function showFlow(){statusVis();
 if(pen.valve)meter('#flowI','#flowLbl',`Ink flow ${Math.round(pen.flow*100)}%`,pen.flow/1.5,pen.flow>1.1?'hot':pen.flow<.4?'low':'');
 else if(pen.squeeze){const sat=pen.sat??0,dm=dripMeter(),st=dm?(dm.s1==null||sat<dm.s1?'no drips':dm.s2==null||sat<dm.s2?'some drips':'full drip'):'';meter('#flowI','#flowLbl',`Squeeze ${Math.round(sat*100)}%`+(st?' · '+st:''),fineSq()?Math.pow(sat/satCap(),1/1.6):sat/satCap(),sat>1.15?'hot':sat<.45?'low':'');paintSq(dm);paintFsStrip(dm,sat);paintFsMix()}else{const _st=lastPT==='pen'&&down&&tool==='draw',_fv=_st?.7+.6*pressNow:1;meter('#flowI','#flowLbl',_st?`Felt: flow ${Math.round(_fv*100)}%`:'Felt: steady flow',.66*lifeF()*_fv,_fv>1.15?'hot':'');paintFsStrip(null)}
 meter('#lifeI','#lifeLbl',`Ink left ${Math.round(pen.life*100)}%`,pen.life,pen.life<.15?'low':'');
 if(pen.tipDry>.2)meter('#frayI','#frayLbl',pen.tipDry>.7?'Tip: dried out':'Tip: drying',1-pen.tipDry,'low');else if(pen.metal)meter('#frayI','#frayLbl','Tip: metal, no wear',1);else if(INK[pen.ink].solid){const w=pen.sw||0;meter('#frayI','#frayLbl',w<.12?'Tip: bullet point':w<.55?'Tip: wearing flat':w<.97?'Tip: nearly flat':'Tip: flat face',1-w*.6,'')}else if((pen.mush||0)>.3)meter('#frayI','#frayLbl','Tip: mushed down',1-pen.mush*.7,pen.mush>.6?'low':'');else if((pen.round||0)>.3&&pen.fray<.3)meter('#frayI','#frayLbl','Tip: corners rounded',1-pen.round*.6,pen.round>.7?'low':'');else{if(pen.fray>.7&&!saidNib++)toast('Nib\u2019s wrecked. Swap it in Pens, New nib');meter('#frayI','#frayLbl',pen.fray<.05?'Tip: fresh':pen.fray<.3?'Tip: bedded in, juicy':pen.fray<.7?'Tip: fraying':'Tip: wrecked',1-pen.fray,pen.fray>.3?'low':'')}}
var saidNib=0;
/* the full-screen squeeze strip: the same zones and scale as the Squeeze bar, upright and thin */
/* the full-screen mixing bar, on the left edge: only for pens with a mixing ball */
/* full-screen side bars are sliders: drag along the bar to set squeeze (right) or mixing (left) */
(function(){for(const id of ['fsStrip','fsMix']){const el=document.getElementById(id);if(!el)continue;let pid=null;
 const setV=e=>{const r=el.getBoundingClientRect(),t=r.width>r.height?clamp((e.clientX-r.left)/Math.max(1,r.width)):clamp(1-(e.clientY-r.top)/Math.max(1,r.height));/* on phones the bars lie flat: left is none, right is most */
  if(id==='fsMix'){if(pen.shake){pen.mix=+t.toFixed(2);showMix()}}else if(pen.squeeze){pen.sat=+Math.min(satCap(),(fineSq()?Math.pow(t,1.6):t)*satCap()).toFixed(2);showFlow()}};
 el.addEventListener('pointerdown',e=>{pid=e.pointerId;try{el.setPointerCapture(pid)}catch(_){}el.classList.add('drag');e.preventDefault();e.stopPropagation();setV(e)});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.preventDefault();e.stopPropagation();setV(e)});
 const end=e=>{if(e.pointerId!==pid)return;pid=null;el.classList.remove('drag');e.stopPropagation();try{save()}catch(_){}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}})();
function paintFsMix(){const el=document.getElementById('fsMix');if(!el)return;if(!pen.shake){el.classList.remove('on');return}el.classList.add('on');const m=clamp(pen.mix??0)*100;el.classList.toggle('low',m<50);el.querySelector('.cv').style.height=(100-m).toFixed(1)+'%';el.querySelector('.k').style.top=`calc(${(100-m).toFixed(1)}% - 2px)`;const lb=el.querySelector('.p');lb.style.top=(100-m).toFixed(1)+'%';lb.textContent=Math.round(m)+'%'}
function paintFsStrip(dm,sat){try{const el=document.getElementById('fsStrip');if(!el)return;if(!dm||!pen.squeeze){el.classList.remove('on');return}el.classList.add('on');if(!document.body.classList.contains('fs'))return;
 const ez=x=>fineSq()?Math.pow(clamp(x),1/1.6):x,p1=dm.s1==null?100:ez(dm.s1/dm.cap)*100,p2=dm.s2==null?100:ez(dm.s2/dm.cap)*100,G='#3fbf6f',A='#f2b233',Rr='#e5483b';
 {const f=n=>Math.max(0,Math.min(100,n)).toFixed(1),q1=ez(1/dm.cap)*100,q2=ez(1.3/dm.cap)*100;/* fixed scale: green to 100%, amber from 100%, melting into red by 130%, red beyond */el.querySelector('.z').style.background=`linear-gradient(0deg,${G} 0%,${G} ${f(q1-1)}%,${A} ${f(q1+1)}%,${Rr} ${f(q2)}%,${Rr} 100%)`}
 const w=clamp(ez(sat/dm.cap))*100;el.querySelector('.cv').style.height=(100-w).toFixed(1)+'%';el.querySelector('.k').style.top=`calc(${(100-w).toFixed(1)}% - 2px)`;
 const lb=el.querySelector('.p');lb.style.top=(100-w).toFixed(1)+'%';lb.textContent=Math.round(sat*100)+'%'}catch(_){}}
function showHint(){const h=[];if(pen.shake)h.push('<b>Shake</b> it before you start');if(pen.valve)h.push('<b>hold the tip still</b> on the board to prime');if(pen.squeeze)h.push('<b>hold still</b> to squeeze out more'+(upright&&INK[pen.ink].drip>.5?' (it drips)':''));if(pen.ends)h.push('<b>Flip</b> switches ends');if(pen.adjust)h.push('<b>Flow valve</b>: high flow and slow strokes drip, quick strokes stay clean');if(pen.tip==='chisel')h.push('<b>twist two fingers</b> to turn the chisel');$('#hint').innerHTML=h.join(' · ')}
const thumbs140=new WeakMap();
/* A wall's picture on its card: a wide crop of the real photo, at the height that shows best what the wall is. */
const THUMBY629={van:.8,tunnel:.06,tmap:.4,shop:.45,tube:.42,alley:.5};
function swatch(s){const im=phFor(s.id)||PHI[s.id],cache=thumbs140.get(s);if(cache&&cache.im===im&&cache.tile===s.tile)return cache.c;
 const card=!im&&(W>H&&CARD743[s.id+'L']||CARD743[s.id]);if(!im&&!card)ensure(s);const c=document.createElement('canvas'),w=c.width=336,h=c.height=176,x=c.getContext('2d');x.imageSmoothingQuality='high';
 if(card){const p=new Image();p.onload=()=>x.drawImage(p,0,0,w,h);p.src=card;thumbs140.set(s,{im,tile:s.tile,c});return c}
 if(im){const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;x.drawImage(im,(im.width-sw)/2,(im.height-sh)*(im.height>im.width?THUMBY629[s.id]??.5:.5),sw,sh,0,0,w,h)}
 else{x.drawImage(s.tile,0,0,TS*.6,TS*.6*h/w,0,0,w,h);if(s.scene)s.scene(x,0,0,w,h)}thumbs140.set(s,{im,tile:s.tile,c});return c}
const LOCK629='<svg class="lk" viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2M1.5 6h9v7h-9z"/></svg>';
/* the cards are only made when the list is open, and a picture not drawn yet is filled in a moment later, one at a time, so opening never waits */
let cardRun634=0;
function renderCards634(){const run=++cardRun634,todo=[],box=$('#surfs');box.innerHTML='';let was=-1;for(const s of SURF_UI){const g=place763(s.id);if(g!==was){was=g;const h=document.createElement('h4');h.className='sg';h.textContent=PLACES763[g]?.[0]||'Your photos';box.append(h)}const b=document.createElement('button');b.className='sc';b.dataset.id=s.id;
 b.setAttribute('aria-pressed',s===cur);const n=document.createElement('span'),lk=surfLocked(s);n.className='sn';n.textContent=s.name;if(lk){b.classList.add('locked');b.setAttribute('aria-label',s.name+', locked');n.insertAdjacentHTML('beforeend',LOCK629)}const im=phFor(s.id)||PHI[s.id],had=thumbs140.get(s);if(had&&had.im===im&&had.tile===s.tile)b.append(had.c,n);else{const c=document.createElement('canvas');c.width=336;c.height=176;b.append(c,n);todo.push([s,c])}box.append(b)}
 const next=()=>{if(run!==cardRun634||!todo.length)return;const [s,c]=todo.shift();if(c.isConnected)c.replaceWith(swatch(s));setTimeout(next,0)};if(todo.length)setTimeout(next,0)}
function renderSurfs(){if($('#surfSheet').classList.contains('open'))renderCards634();
 syncDamp210();const wt=wetSet.has(cur.id),wb=$('#wetBtn');$('#wetTxt').textContent=wt?'Wet':'Dry';wb.setAttribute('aria-pressed',wt);{const wo=$('#wetOpt');if(wo){wo.textContent='Wet surface: '+(wt?'on':'off');wo.setAttribute('aria-pressed',wt)}}
 $('#sName').innerHTML=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.500 9.700h17M3.500 14.300h17M9 5v4.700M15.500 9.700v4.600M9 14.300V19"/></svg><span class="snm">Surface</span>`;$('#sName').title=`Surface: ${cur.name}`;$('#sName').setAttribute('aria-label',`Choose surface (now ${cur.name})`);const sh=$('#surfHint');if(sh)sh.textContent=`Now on ${cur.name}. Each surface keeps its own work while you switch.`}
function renderCap(){const b=$('#capBtn');if(!b)return;b.setAttribute('aria-pressed',pen.capped);b.title=pen.capped?'Capped':'Cap off — the tip dries if left'}
function renderTop(){statusVis();renderCap();$('#penMini').innerHTML=penSVG(pen);$('#penName').textContent=`${pen.brand?pen.brand+' ':''}${penNm(pen)}`;renderPenTip()}
/* the pen card: line 1 the pen, line 2 a dot of the colour, the ink's short name and the nib (the long recipe text lives in the info sheet) */
function renderPenTip(){const el=$('#penTip');if(!el)return;const nib=`${pen.w}mm ${pen.tip==='chisel'?'chisel':pen.tip==='needle'?'needle':pen.tip==='roller'?'roller':'round'}`;
 const lab=pen.inkLabel||INK[pen.ink].label,empty=/^empty/i.test(lab)||(pen.empty&&!pen.fill),cn=(()=>{try{return cname(color)}catch(_){return ''}})(),ink=empty?'Empty':pen.fill?lab.split(/\s+[—–-]\s+|\s*\(/)[0].trim():(cn||lab.split(/\s+[—–-]\s+|\s*\(/)[0].trim()),col=typeof color==='string'?showCol601(pen,color):'#888';/* your own brew shows its name, a shop pen shows its colour */
 el.innerHTML=`<i class="pdot" style="background:${empty?'transparent':col.replace(/[^#a-zA-Z0-9(),.% ]/g,'')}"></i><span></span>`;el.lastChild.textContent=ink/* line 2 is the ink only: the pen and its nib are on line 1 */}
const boards={},recent=[];
function freeBoard(b){if(b){b.gone=1;for(const k of [0,1,4,5,6,8,'overPaint180'])if(b[k]&&b[k].getContext)freeC(b[k])}}
/* SAVED WALLS: each wall you leave keeps a copy of its picture (2-3 full screens). Keeping up to six of those as live layers ate
   graphics memory and made busy walls stutter, so every saved wall except the one you just left is packed into a compressed
   image (no graphics memory), and unpacked when you go back to it. An empty wall isn't saved at all. */
const BIDX=[0,1,4,5,6,8,'overPaint180'];
function packBoard(b){if(!b||b.packed)return;b.packed=1;for(const i of BIDX){const c=b[i];if(!c||!c.getContext||!c.toBlob)continue;try{c.toBlob(bl=>{if(!bl||b.gone||b[i]!==c)return;b[i]={blob:bl};freeC(c)},'image/png')}catch(_){}}}
/* a saved layer, now (a canvas) or once it's unpacked (fn is called with a canvas either way); `still` says the wall is still showing */
function boardLayer(b,i,fn,still){const v=b[i];if(!v){fn(null);return}if(v.getContext){fn(v);return}if(!v.blob){fn(null);return}
 createImageBitmap(v.blob).then(im=>{if(!still()){im.close&&im.close();return}const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);im.close&&im.close();try{fn(c)}finally{freeC(c)}lForce=true;slForce=true;shineDirty=true;dirty=true}).catch(()=>{})}
function snap(){const c=document.createElement('canvas'),i=document.createElement('canvas');c.width=i.width=baked.c.width;c.height=i.height=baked.c.height;c.getContext('2d').drawImage(baked.c,0,0);i.getContext('2d').drawImage(idm.c,0,0);const board=[c,i,inkG.slice(),colG.slice(),metalOn&&metal.c.width?cloneC(metal.c):null,etchOn&&etchL.c.width?cloneC(etchL.c):null,fjOn&&fjL.c.width?cloneC(fjL.c):null,v126SnapLM(),satOn&&SAT?cloneC(SAT):null];if(overOn&&overL.c.width)board.overPaint180=cloneC(overL.c);return board}
const bkey=()=>cur.id;
window.__rlSel=(id,sid)=>{if(id){pen=PENS.find(p=>p.id===id);color=pen.colors[0];pen.life=1;pen.mix=1;pen.flow=1;pen.capped=false;pen.tipDry=0;renderTop()}if(sid){const wall=SURF.find(q=>q.id===sid);if(wall)goSurface(wall)}};
function goSurface(a,b,c){artPick743++;if(glare147){freeC(glare147);glare147=null}if(playOn)stopPlayback(false);ageDrop();const r=goSurfaceInner(a,b,c);prepSnap();return r}
function goSurfaceInner(s){if(s===cur)return;if(!/^localphoto/.test(s.id))v125LastStock=s.id;for(const L of bleedL){if(L.dampWash211)L.upd(L.t0+L.dur+1);const g=baked.x;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=L.a*(L.slow?sm(clamp((performance.now()-L.t0)/L.dur)):1);if(L.comp)g.globalCompositeOperation=L.comp;g.drawImage(L.c,L.x,L.y);g.restore();freeC(L.c);if(L.free)L.free()}bleedL.length=0;wetQ.length=0;chromes.forEach(finChrome);chromes.length=0;const k0=bkey();freeBoard(boards[k0]);boards[k0]=(inkG.some(v=>v)||metalOn||etchOn||fjOn||satOn||overOn)?snap():null;if(!boards[k0])delete boards[k0];for(const id in boards)if(id!==k0)packBoard(boards[id]);recent.unshift(k0);for(const id of recent.splice(6))if(!recent.includes(id)){if(window.HSPhysicsV26)freeBoard(boards[id]);delete boards[id];}
cur=s;resetBoard();const b=boards[bkey()];if(b){const s0=s,still=()=>cur===s0&&boards[bkey()]===b;for(const [o,i] of [[baked,0],[idm,1]])boardLayer(b,i,c=>{if(!c)return;o.x.save();o.x.setTransform(1,0,0,1,0,0);o.x.drawImage(c,0,0);o.x.restore()},still);if(b[2]&&b[2].length===inkG.length){inkG.set(b[2]);colG=b[3]}if(b[7]&&b[7].length===LM.length){LM.set(b[7]);v126GapMask.fill(0);if(b[7].v126GapMask)v126GapMask.set(b[7].v126GapMask)}boardLayer(b,8,c=>{if(!c)return;const x=satC().getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(c,0,0);x.restore();satOn=true},still);boardLayer(b,4,c=>putMetal(c),still);boardLayer(b,6,c=>putFJ(c),still);boardLayer(b,5,c=>putEtch(c),still);boardLayer(b,'overPaint180',c=>putOverPaint180(c),still)}
 renderSurfs();renderReact();save();compose();dirty=false}
const sheets=['penSheet','surfSheet','moreSheet','infoSheet','colorSheet','mixSheet','paySheet'];
function openSheet(id){sheetAt646=performance.now();if(id==='surfSheet')renderCards634();{const e=$('#'+id);e.style.transform='';e.style.transition=''}$('#'+id).scrollTop=0;for(const x of sheets)$('#'+x).classList.toggle('open',x===id);$('#scrim').classList.add('on')}
(()=>{let y0=null,el=null;document.addEventListener('touchstart',e=>{const sh=e.target.closest&&e.target.closest('.sheet.open');if(!sh||sh.scrollTop>0||e.touches.length!==1||e.target.closest('button,input,select,textarea,a,[role=slider],[contenteditable]')){y0=null;el=null;return}el=sh;y0=e.touches[0].clientY},{passive:true});document.addEventListener('touchmove',e=>{if(y0===null||!el)return;const d=e.touches[0].clientY-y0;if(d>0&&el.scrollTop<=0){el.style.transition='none';el.style.transform=`translateY(${d}px)`}},{passive:true});document.addEventListener('touchend',e=>{if(y0===null||!el)return;const d=(e.changedTouches[0]||{}).clientY-y0;el.style.transition='';el.style.transform='';if(d>90)closeSheets();y0=null;el=null});document.addEventListener('touchcancel',()=>{if(el){el.style.transition='';el.style.transform=''}y0=null;el=null})})();
function closeSheets(){for(const x of sheets){const e=$('#'+x);e.classList.remove('open');/* a drag that was cancelled midway (iPad does this) leaves its inline slide-down on the panel, which keeps it on screen even though it is closed */e.style.transform='';e.style.transition=''}$('#scrim').classList.remove('on')}
function dryRem(ink,s){return ink.rem[s.absorb>.3?1:0]}
function react(s){const ink=INK[pen.ink],rgb=hex(color),bead=s.repel*ink.bead,cov=inkAlpha(ink,s)*mixF()*(1-bead*.6)*(1-s.rough*.25),m=s.mean,
 eff=ink.comp==='multiply'?m.map((v,i)=>v*rgb[i]/255):m.map((v,i)=>v+(rgb[i]-v)*cov);
 return{vis:clamp(Math.abs(lum(eff)-lum(m))*1.6),hold:1-dryRem(ink,s),bleed:clamp(ink.bleed*s.absorb),skip:clamp(s.rough*.8+bead*.5),dry:3*TAUS[pen.wet||pen.ink]*(1-s.absorb*.5)}}
function notes(s){const ink=INK[pen.ink],o=[buffTxt(buffOf(pen.ink,pen.props))+'.'],bead=s.repel*ink.bead;
 if(bead>.3)o.push(`Beads on ${s.name.toLowerCase()} — expect patchy cover; let it dry and add a second coat.`);
 if(pen.ink==='alcohol'&&lum(s.mean)<.3)o.push('Translucent dye ink — hardly shows on a dark surface.');
 if(pen.ink==='oil'&&s.repel>0)o.push('Oil-based paint grips clean non-porous surfaces well and cures permanent.');
 if(ink.bleed*s.absorb>.3)o.push(`Absorbent: ink wicks into the ${s.gx>1.5?'grain and spreads along it':'fibres and feathers'}. Hold still and watch it spread.`);
 if(s.rough>.5)o.push('Rough texture: the tip skips over low spots — slow down or re-prime for solid cover.');
 if(s.wet)o.unshift(INK[pen.ink].wrep>.4?'Wet surface: water repels this paint — it skips over the beads and thins out.':'Wet surface: the ink mixes with the water, thins and runs.');
 if(INK[pen.ink].chrome){const q=CHQ[s.id]??.3;o.unshift(q>.8?'Smooth, non-porous: the pigments align into a mirror as the solvent evaporates.':'Texture or porosity breaks the pigment alignment — expect a dull flat metallic, not a mirror.');o.push('One even pass: overlaps go dull, and touching it before it dries ruins the mirror.')}
 if(pen.ink==='stain')o.push('Hard-staining dye: it soaks in — scrubbing leaves a heavy ghost and it bleeds back up through paint as a purple-brown shadow.');
 if(pen.ink==='bleed')o.push('Bleed Thru ink: paint over it (especially oil paint) and it resurfaces through the coat.');
 if(pen.ink==='alcpaint')o.push('Alcohol-based paint: opaque like a paint marker but touch-dry in seconds.');
 if(pen.squeeze&&pen.ink!=='fluid')o.push('Squeeze body: hold longer for more paint — on an upright board it runs and drips.');
 if(pen.best&&!pen.best.includes(s.id))o.push(`${s.name} isn’t on the maker’s recommended list.`);
 if(pen.ink==='fluid'&&s.flex>.5)o.push('Correction fluid dries brittle — it will crack if this surface flexes.');
 if(pen.ink==='water'&&s.absorb<.3)o.push('Dry water-based paint still wipes off here with a damp cloth.');
 if(pen.valve)o.push('Valve tip: hold the tip still to prime it. Keep holding past full and it floods a blob.');
 return o.slice(0,4)}
const bar=v=>`<div class="bar2"><i style="width:${Math.round(v*100)}%"></i></div>`;
/* INFO CARD — how this pen's liquid behaves here (kept in step with the physics) */
function behaveHTML(){const ink=INK[pen.ink],s=cur?V(cur):null,o=[];if(!ink||!s)return'';const t=pen.ink;
 if(ink.etch)o.push(ETCHABLE[s.id]?'Goes on as a clear wet line. About 5 s after you lift, the whole tag frosts together — thin edges and runs first.':'Etch only bites glass, bus windows and glazed tiles — here it just leaves a faint residue.');
 else{
  if(!ink.solid&&!pen.dauber){const cap={alcohol:'a lot',stain:'a lot',bleed:'a lot',flow:'a lot',future:'a lot',water:'quite a bit',alcpaint:'a little',oil:'only slightly',chrome:'a little'}[t]||'a little';o.push(pen.squeeze?'Hold still to squeeze out more — it blots, and on an upright wall it runs.':`Hold the tip still and the dot keeps spreading (${cap}), sags on an upright wall and lets go as a run once it's heavy.`)}
  if(pen.squeeze&&!pen.dauber)o.push('Air gets back into the bottle: now and then it burps a splat and spray, more after a pause or when it’s nearly empty.');
  if(!ink.solid&&!ink.chrome&&(ink.drip||0)>.2&&s.absorb<.8){const dt=(TAUS[t]||1.5)*2.2*(s.wet?3:1)*(1-s.absorb*.5);o.push(`A run starts where the extra paint is heavy enough to break free, slides at a speed set by how thick the brew is, leaves a thin trail and stops when it’s spent or skinned over — on this surface after roughly ${Math.round(dt*1.5)}–${Math.round(dt*2.5)} s.`)}
  
  const f=FAM(t);if(f==='dye'||f==='stain')o.push('Over dry alcohol ink it re-dissolves the old line — drags its colour along and feathers a soft halo where you cross.');
 }
 if(pen.squeeze&&!pen.dauber){const dm=typeof dripMeter==='function'?dripMeter():null;if(dm&&dm.s1!=null)o.push(`On this wall it starts to drip from about ${Math.round(dm.s1*100)}% squeeze${dm.s2!=null?` and runs long from about ${Math.round(dm.s2*100)}%`:''} — the squeeze bar shows it green → amber → red.`)}
 if(s.wet&&!ink.solid&&!ink.etch)o.push('On a wet wall the brew is watered down and separates: runs start pale and darken towards a dense bead as the heavy pigment and resin collect at the front.');
 if(isGlassPhoto&&isGlassPhoto())o.push('Runs gather where the glass meets the frame, spill down the frame and pool on the stone cill: puddles spread, join, creep to the front edge and drop off.');
 else if(s.id!=='stairs'&&typeof ledgeLive==='function'&&ledgeLive())o.push('Runs that reach the ledge pool along it, coat its front edge and drop off once a drop gets heavy enough.');
 if(s.id==='stairs')o.push('Runs that reach the steps pool on each tread, spill over the nosing and cascade down onto the next.');
 return o.length?`<h2 style="margin-top:14px">How it behaves</h2><ul class="notes">${o.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
function renderReact(){const list=bands.map(b=>b.s),ink=INK[pen.ink],pr=pen.props;
 const chemRows=pr?`<dt>Dry rate</dt><dd>${pr.tauMul>=1.7?'Very slow (tacky)':pr.tauMul>=1.25?'Slow (runs longer)':'Fast'}${pr.skinOver?' · skins over mid-cure':''}</dd><dt>Viscosity</dt><dd>${pr.viscMul>=1.4?'Thick &amp; syrupy':pr.viscMul<=.75?'Thin &amp; runny':'Balanced'}</dd><dt>Stain &amp; buff</dt><dd>${buffTxt(buffOf(pen.ink,pr))}</dd>`:`<dt>Buff</dt><dd>${buffTxt(buffOf(pen.ink,null))}</dd>`;
 const warnHtml=pr&&pr.warns&&pr.warns.length?`<p class="warn">⚠ ${pr.warns.join('<br>⚠ ')}</p>`:'';
 $('#spec').innerHTML=`<h2>${pen.brand} ${penNm(pen)}</h2><p class="lbl">${pen.model}</p><dl><dt>Tip</dt><dd>${pen.tip}</dd><dt>Line width</dt><dd>${pen.width}</dd><dt>Loaded brew</dt><dd>${esc(pen.inkLabel||ink.label)}</dd>${chemRows}${pen.cap?`<dt>Capacity</dt><dd>${pen.cap} ml</dd>`:''}${pen.body?`<dt>Body &amp; flow</dt><dd>${pen.body}</dd>`:''}</dl><ul class="notes">${pen.facts.map(f=>`<li>${f}</li>`).join('')}</ul>${warnHtml}${(()=>{try{return INK[pen.ink]&&!INK[pen.ink].etch?inkCardHTML({mc:curCol(),P:inkProfile(),title:'This ink',sub:esc(pen.inkLabel||INK[pen.ink].label),tau:pr?pr.tauMul:1,buff:buffShort(buffOf(pen.ink,pr)),buffV:(buffOf(pen.ink,pr)||{}).lift}):''}catch(_){return''}})()}${behaveHTML()}`+
  (pen.sds?`<p class="warn">${pen.sds}</p>`:'')+
  (pen.ink==='oil'&&!pen.dauber?`<p class="warn">Solvent paint mix — shakes to suspend pigment and skins over as it cures.</p>`:'');
 const rows=list.map(s=>{const r=react(s);return`<tr><td>${s.name}</td><td data-l="Visibility">${bar(r.vis)}</td><td data-l="Holds when dry">${bar(r.hold)}</td><td data-l="Bleed">${bar(r.bleed)}</td><td data-l="Skips">${bar(r.skip)}</td><td class="num" data-l="Dry (sim)">${r.dry.toFixed(1)} s</td></tr>`}).join('');
 const nt=[...new Set(list.flatMap(notes))].slice(0,5);
 $('#react').innerHTML=`<h2>How this brew reacts</h2><p class="lbl">${penNm(pen)} on ${cur.name.toLowerCase()}</p><table><thead><tr><th>Surface</th><th>Shows</th><th>Holds dry</th><th>Bleed</th><th>Skips</th><th class="num">Dry*</th></tr></thead><tbody>${rows}</tbody></table><p class="lbl">*Simulated touch-dry time (scaled by your base, additives &amp; weather).</p><ul class="notes">${nt.map(t=>`<li>${t}</li>`).join('')}</ul>`}

/* full screen hides the tool bar: move the ledge down to the bottom edge. Only the wall's backdrop is redrawn, never the painted work (a full re-layout rebuilds and loses it) */function fsLedge(){if(NOFS)return;/* iPad: hiding the tool bar must not move the ledge */try{if(ldgDrawn==null)ldgDrawn=Math.max(0,ledgeSpan().y0-4);measureLdg();refreshLedge();dirty=true}catch(_){}}
/* on a real device full screen also gives the page more height than the wall was built for. The wall isn't rebuilt (that rescales the tag), so any strip left under the ledge takes the ledge's own colour instead of showing the black behind */
function fsGapFill(){/* V39: toolbar-only mode never moves the canvas or synthesises a wall strip. */}
function fsGapSoon(){fsGapFill();setTimeout(fsGapFill,250);setTimeout(fsGapFill,900);setTimeout(fsGapFill,2000)}
/* iPad: the screen is big enough, so no browser full screen (its bars and edge swipes tore the wall and dropped you out). The same button just hides the tool bar instead */const NOFS=true;document.documentElement.classList.add('nofs');try{$('#fsBtn').textContent='Hide toolbar';$('#fsTop').setAttribute('aria-label','Hide toolbar')}catch(_){}const fsOn=on=>{document.body.classList.toggle('fs',on);cvR=null;dirty=true;};
$('#fsBtn').addEventListener('click',()=>{closeSheets();fsOn(true)});$('#fsTop').addEventListener('click',()=>fsOn(true));const fsToolsOff=()=>{document.body.classList.remove('fs-tools');$('#fsExit').setAttribute('aria-label','Tools');const b=$('#fsTools');clearTimeout(b._t);b.dataset.arm='';b.classList.remove('arm');document.body.style.removeProperty('--fstB')};
/* full screen keeps one tool: a quick wipe. First tap arms it, a second tap within 2.5 s wipes (wiping can't be undone) */
{const b=$('#fsTools');let t=0,did=0;const start=()=>{did=0;b.classList.add('hold');t=setTimeout(()=>{did=1;b.classList.remove('hold');try{navigator.vibrate&&navigator.vibrate(20)}catch(_){}$('#wipeT').click()},650)};const end=()=>{clearTimeout(t);b.classList.remove('hold')};b.addEventListener('pointerdown',start);['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,end));b.addEventListener('click',e=>{e.stopPropagation();if(!did)toast('Hold to wipe')})}{const hb=$('#handBtn'),H=document.documentElement,set=on=>{H.classList.toggle('lefty',on);if(hb){hb.setAttribute('aria-pressed',on);hb.textContent='Left-handed: '+(on?'on':'off')}};let L=false;try{L=localStorage.getItem('rlLeft')==='1'}catch(_){}set(L);if(hb)hb.addEventListener('click',()=>{L=!L;set(L);try{localStorage.setItem('rlLeft',L?'1':'0')}catch(_){}})}/* one tap wipes, same as the Wipe tab (Undo brings it back) */
$('#fsExit').addEventListener('click',()=>{fsToolsOff();fsOn(false)});$('#fsExit').setAttribute('aria-label','Leave full screen');/* first tap opens the tools (the dot becomes the leave button), the next leaves full screen */
cv.addEventListener('pointerdown',()=>{if(document.body.classList.contains('fs-tools'))fsToolsOff()},true);
document.addEventListener('fullscreenchange',()=>{layFs=performance.now()+3500;layKeep=!!document.fullscreenElement;layout();setTimeout(()=>{try{layout()}catch(_){}},900);if(!document.fullscreenElement&&document.body.classList.contains('fs')){document.body.classList.remove('fs');fsToolsOff();}});
$('#dryNow').addEventListener('click',()=>{closeSheets();dryNow()});
(async()=>{for(let i=0;i<40&&dlNS===null;i++)await new Promise(r=>setTimeout(r,250));if(dlNS&&!document.documentElement.classList.contains('inapp')&&!(typeof isStandalone==='function'&&isStandalone()))$('#dlApp').hidden=false})();
$('#dlApp').addEventListener('click',async()=>{if(!dlNS)return;let html=null;try{const r=await fetch(location.href,{cache:'no-store'});const t=await r.text();if(/^\s*<!DOCTYPE html>/i.test(t)&&t.includes('Handstyle Studio'))html=t}catch(_){}
 if(!html){toast('Couldn’t read the app file here');return}try{await dlNS.save({filename:'handstyle-studio.html',data:new Blob([html],{type:'text/html'})});toast('App saved. Open the file in a browser to use it offline')}catch(e){if(e&&e.code!=='declined')toast('Saving isn’t available here')}});
$('#wallShare').addEventListener('click',()=>{closeSheets();shareWall()});
{const h=$('#v125Haptic'),l=$('#v125Lamp'),file=$('#v125PhotoFile');
 h.addEventListener('click',()=>{v125Haptic=!v125Haptic;h.setAttribute('aria-pressed',String(v125Haptic));h.textContent='Haptics: '+(v125Haptic?'on':'off');if(v125Haptic&&!navigator.vibrate)toast('Haptic feedback is not available on this browser')});
 l.addEventListener('input',()=>{v125Lamp=+l.value/100;lForce=true;slForce=true;shineDirty=true;glDirty=true;g3Dirty=true;dirty=true;rlWake()});
 let photos=0,loading=false;$('#v125Photo').addEventListener('click',()=>{if(photos>=3){toast('Three imported surfaces are open. Save artwork before reopening the app.');return}file.click()});
 file.addEventListener('change',async()=>{const f=file.files&&file.files[0];file.value='';if(!f||loading||photos>=3)return;if(f.size>25*1024*1024){toast('Choose an image under 25 MB');return}loading=true;const u=URL.createObjectURL(f);try{const im=await loadImg(u);if(!im||!im.width||!im.height)throw Error('decode');const sc=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const id='localphoto'+(++photos),s={id,name:'Imported photo '+photos,noGrid:1,noLedge:1,scan:1,absorb:.13,rough:.18,repel:.35,flex:0,gx:1,gen(u,v){const k=n(40,40,u,v);return[k,150+k,150+k,150+k]}};
  ensure(s);const m=document.createElement('canvas');m.width=m.height=12;const mx=m.getContext('2d');mx.drawImage(c,0,0,12,12);const a=mx.getImageData(0,0,12,12).data,avg=[0,0,0];for(let i=0;i<a.length;i+=4)for(let z=0;z<3;z++)avg[z]+=a[i+z]/144;s.mean=avg;freeC(m);PHI[id]=c;SURF.push(s);SURF_UI.push(s);closeSheets();goSurface(s);toast('This photo is only kept until you close the app. Save your artwork first');}catch(e){toast('Could not open this photo')}finally{URL.revokeObjectURL(u);loading=false}});
 const im=$('#shareImg'),box=$('#v125InspectBox'),z=$('#v125Zoom');let zoom=false;const resetZoom=()=>{zoom=false;im.style.maxWidth='100%';im.style.maxHeight='65dvh';im.style.width='';z.textContent='Zoom';box.scrollTop=box.scrollLeft=0};z.addEventListener('click',()=>{if(zoom){resetZoom();return}zoom=true;im.style.maxWidth='none';im.style.maxHeight='none';im.style.width=Math.max(box.clientWidth*2,im.naturalWidth)+'px';z.textContent='Fit'});$('#shareClose').addEventListener('click',resetZoom);
 $('#v125Export').addEventListener('click',()=>{closeSheets();if(down)return;resetZoom();let url;const guide=TRACE.on;try{TRACE.on=false;compose();url=cv.toDataURL('image/jpeg',.95)}catch(e){toast('Could not export this artwork');return}finally{TRACE.on=guide;dirty=true}shareFile={url,name:'handstyle-studio-artwork.jpg'};im.src=url;$('#shareDl').hidden=false;$('#shareView').hidden=false});
}
$('#shareClose').addEventListener('click',()=>{$('#shareView').hidden=true});
function blobToB64(blob){
 return new Promise((res,rej)=>{
  const r=new FileReader();
  r.onload=()=>{const s=String(r.result||'');const i=s.indexOf(',');res(i>=0?s.slice(i+1):s)};
  r.onerror=rej;
  r.readAsDataURL(blob);
 });
}
function bindTap(el,fn){
 if(!el)return;
 let lastFire=0;
 const run=e=>{
  if(e&&e.cancelable)e.preventDefault();
  if(e&&e.stopPropagation)e.stopPropagation();
  const t=Date.now();
  if(t-lastFire<350)return;
  lastFire=t;
  fn(e);
 };
 el.addEventListener('click',run,true);
 el.addEventListener('touchend',run,{passive:false,capture:true});
}
/* native Android save/share: stream the blob over in chunks; native writes to Gallery (Movies|Pictures/HandstyleStudio) or opens the share sheet */
let rlSaving=false;
async function nativeSave(blob,filename,mime,wantShare){
 if(rlSaving){toast('Still saving the last file…');return false}
 const B=window.AndroidBridge,CH=768*1024;
 const m=String(mime||'').split(';')[0].trim().toLowerCase()||(/\.mp4$/i.test(filename)?'video/mp4':/\.webm$/i.test(filename)?'video/webm':/\.jpe?g$/i.test(filename)?'image/jpeg':'application/octet-stream');
 const n=String(filename||'handstyle-studio-file').replace(/[\\/:*?"<>|]/g,'_');
 rlSaving=true;
 try{
  toast(wantShare?'Preparing to share…':'Saving to phone…');
  /* the app's bridge: begin() gives a job id ("" if it can't), append/cancel take that id, finish(id,share) saves in the
     background and reports back through window.__rlSaveDone(ok,message). An older app build answered "1" and kept one job */
  const id=String(B.begin(n,m)??''),old=id==='1';
  if(!id){toast('Couldn’t start saving on this phone');return false}
  for(let o=0;o<blob.size;o+=CH){
   const b64=await blobToB64(blob.slice(o,o+CH));
   if(!(old?B.append(b64):B.append(id,b64))){try{old?B.cancel():B.cancel(id)}catch(_){}toast('Saving failed. Your phone may be full');return false}
  }
  if(old){const r=String(B.finish(!!wantShare)||'0Couldn’t save');const ok=r.charAt(0)==='1',msg=r.slice(1).replace(/\//g,' › ');if(msg)toast(msg);return ok}
  const [ok,msg]=await new Promise(res=>{let t=0;const fin=(a,b)=>{clearTimeout(t);if(window.__rlSaveDone===cb)window.__rlSaveDone=null;res([!!a,String(b||'')])},cb=(a,b)=>fin(a,b);
   window.__rlSaveDone=cb;t=setTimeout(()=>fin(false,'The phone didn’t confirm the save — check your Gallery'),180000);/* a storage-permission prompt can sit open a while */
   try{B.finish(id,!!wantShare)}catch(e){fin(false,'Couldn’t save — '+(e&&e.message||e))}});
  if(msg)toast(msg.replace(/\//g,' › '));else if(ok&&!wantShare)toast('Saved to phone');
  return ok;
 }finally{rlSaving=false}
}
async function saveOrShareBlob(blob,filename,wantShare){
 if(!blob)return false;
 const mime=blob.type||'application/octet-stream';
 try{
  if(window.AndroidBridge&&typeof window.AndroidBridge.begin==='function'){
   return await nativeSave(blob,filename,mime,!!wantShare);
  }
  if(/[?&]app=android/.test(location.search)){
   toast('This version can’t save videos. Update the app and try again');
   return false;
  }
  if(dlNS&&!wantShare){
   await dlNS.save({filename,data:blob});
   toast('Saved '+filename);
   return true;
  }
  if(wantShare&&navigator.share){
   const file=new File([blob],filename,{type:mime});
   if(!navigator.canShare||navigator.canShare({files:[file]})){
    await navigator.share({files:[file],title:'Handstyle Studio'});
    return true;
   }
  }
  const u=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=u;a.download=filename;a.rel='noopener';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),8000);
  toast('Saved '+filename);
  return true;
 }catch(e){
  if(e&&e.name==='AbortError')return false;
  toast(document.documentElement.classList.contains('inapp')?'Couldn’t save: '+(e&&e.message||e):'Open this HTML in Chrome/Safari to save or share directly');
  return false;
 }
}
bindTap($('#shareSend'),async()=>{
 if(!shareFile)return;
 const blob=await (await fetch(shareFile.url)).blob();
 await saveOrShareBlob(blob,shareFile.name,true);
});
/* the Save button shows it is working: a spinner while it saves, then a green tick */
async function savePress(btn,fn){if(!btn||btn.classList.contains('busy'))return;const t0=btn.dataset.t0||(btn.dataset.t0=btn.textContent);clearTimeout(btn._st);btn.classList.remove('ok');btn.classList.add('busy');btn.textContent='Saving…';let ok=false;try{ok=await fn()}catch(_){ok=false}btn.classList.remove('busy');if(ok){btn.classList.add('ok');btn.textContent='Saved ✓';try{navigator.vibrate&&navigator.vibrate(18)}catch(_){}}else btn.textContent=t0;btn._st=setTimeout(()=>{btn.classList.remove('ok');btn.textContent=t0},2200)}
bindTap($('#shareDl'),()=>savePress($('#shareDl'),async()=>{
 if(!shareFile)return false;
 const blob=await (await fetch(shareFile.url)).blob();
 return await saveOrShareBlob(blob,shareFile.name,false);
}));
$('#colors').addEventListener('click',()=>openInk());
const pickC=close=>e=>{const b=e.target.closest('.cs');if(!b)return;if(colInkLocked(b.dataset.c)){showPay('Metallic and shiny colours are part of Pro.');return}color=b.dataset.c;renderColors();renderReact();save();if(close){closeSheets();toast(cname(color))}};
$('#cgrid').addEventListener('click',pickC(true));
$('#lean').addEventListener('input',e=>{leanSet=+e.target.value/60;leanNow=Math.max(leanSet,leanSen);$('#leanV').innerHTML=leanArt(+e.target.value/60);try{localStorage.setItem('mtbLean',e.target.value)}catch(_){}});
try{const v=+(localStorage.getItem('mtbLean')||0);leanSet=v/60;$('#lean').value=v}catch(_){}$('#leanV').innerHTML=leanArt(leanSet);
$('#angle').addEventListener('input',e=>{angle=+e.target.value;$('#angleV').innerHTML=angleArt(angle)});
/* picking a pen or an ink means you want to write: drop back to the marker tool (not buff/wipe) */
function goMarker(){try{if(tool==='draw')return;const b=document.querySelector('[data-tool="draw"]');if(b)b.click();else tool='draw'}catch(_){}}
/* Buff is an on/off mode: tap it again (or touch the pen card) and you're back to drawing */
function modeUpd(){const c=$('#modeChip');if(!c)return;const on=tool==='buff';c.hidden=!on;if(on)c.textContent='Buffing \u00b7 tap Buff to stop'}
document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',ev=>{const t=b.dataset.tool;tool=(t!=='draw'&&tool===t)?'draw':t;document.body.classList.toggle('rlNoPen',tool!=='draw');document.querySelectorAll('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tool===tool));modeUpd()}));
$('#flip').addEventListener('click',()=>{if(!pen.ends)return;audio();pen.end=1-(pen.end||0);applyEnd(pen);clack();renderRack();renderTop();renderColors();renderReact();toast(`Now using the ${pen.tip} end`)});
{const b=$('#lightBtn');const sync=()=>{b.textContent=lightOn?'Light & reflections: on':'Light & reflections: off';b.setAttribute('aria-pressed',lightOn)};sync();b.addEventListener('click',()=>{lightOn=!lightOn;try{localStorage.setItem('rlLight',lightOn?'1':'0')}catch(e){}sync();renderBg();const t=document.createElement('canvas');t.width=bg.c.width;t.height=bg.c.height;const tx=t.getContext('2d');tx.drawImage(bg.c,0,0);tx.globalCompositeOperation='destination-out';tx.drawImage(idm.c,0,0);baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.drawImage(t,0,0);baked.x.restore();freeC(t);lForce=true;g3Dirty=true;slForce=true;dirty=true})}
{const gb=$('#gravBtn');if(gb){const order=['auto','down','left','right','up'];gb.textContent=GMODES[gMode];gb.addEventListener('click',()=>{gMode=order[(order.indexOf(gMode)+1)%order.length];try{localStorage.setItem('rlGrav',gMode)}catch(e){}gb.textContent=GMODES[gMode];for(const d of drips){d.gx=undefined;d.gy=undefined}if(ledgeOn)refreshLedge();
 toast(gMode==='auto'?'Drips follow the motion sensor':gMode==='down'?'Drips run to the bottom of the screen':gMode==='left'?'Phone turned left (top of phone to the left): drips run to the right edge':gMode==='right'?'Phone turned right (top of phone to the right): drips run to the left edge':'Upside down: drips run to the top of the screen')})}}
DRYALL=1.8;
/* AGEING: slide to see the wall weeks/months on — sun fades the inks and dark dyes turn purple-brown, rain leaches
   colour down from the letters in streaks, grime builds (most near the ground). Reversible while sliding; the next
   mark you make keeps the age. */
var ageSnap=null;
function ageDrop(){v121AgeMap=null;ageHold682={};const pending=!!ageT;clearTimeout(ageT);ageT=0;v120AgeLast=-1;if(pending){const r=$('#ageR');if(r){r.value=0;$('#ageV').textContent='fresh'}}if(etchAgeA){etchAgeA=0;etvDirty=true}if(ageSnap){snapPool.push(ageSnap);ageSnap=null;const r=$('#ageR');if(r){r.value=0;$('#ageV').textContent='fresh'}}}
/* AGE THE WALL — real weathering, at full resolution (nothing blurred):
   · UV fade: pigments bleach at different rates — reds/pinks/purples go first, yellows next, blues and blacks hold
     longest (blacks drift to a brownish grey); the wall starts to show through thin colour
   · chalking: the paint surface erodes into crisp pinholes, worst at thin edges, so the wall speckles through
   · leaching: rain carries a little colour out of the bottom edges as fine 'tear' streaks
   · the wall itself, and paint flaking off it: 30a-weather.js */
let _ar=1,AGS=12345;const AR=()=>(_ar=(Math.imul(_ar,1103515245)+12345)>>>0)/4294967296,ARs=(l,i)=>{_ar=(Math.imul(l+1,2654435761)^Math.imul(i+7,40503)^AGS)>>>0;AR();AR()};
function ageHash(x,y){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
/* V121: patchy substrate-conditioned wear, no whole-tag cellular crack pattern. */
function v121Smooth(t){t=clamp(t);return t*t*(3-2*t)}
function v121Noise(x,y,k){const ix=Math.floor(x),iy=Math.floor(y),u=v121Smooth(x-ix),v=v121Smooth(y-iy),a=ageHash(ix+k,iy-k),b=ageHash(ix+1+k,iy-k),c=ageHash(ix+k,iy+1-k),d=ageHash(ix+1+k,iy+1-k);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v}
// Paint and the wall weather together, but broad opaque pools and recesses
// shield the film. On glass, soluble colour washes out without making chips.
function v216FilmShield(fill,core,rel){
 return clamp(fill*(.24+.50*core)+Math.max(0,-rel)*.52,0,.91)
}
function v216PaintLoss(a,patch,detail,edge,rel,shield,flake,pane){
 const late=v121Smooth((a-.34)/.66),crest=Math.max(0,rel);
 const risk=.47*patch+.32*detail+.24*edge+.41*crest-.24*shield;
 const peel=v121Smooth((risk-(pane?.82:.61))/.20)*late*(pane?.36:flake);
 const thin=a*(.035+.15*edge+.09*crest+.07*patch)*(1-.68*shield);
 return clamp(thin+peel*.68,0,.84)
}
function v216DyeWash(a,water,rain,patch,edge,shield,pane){
 const channels=v121Smooth((rain-.32)/.43);
 return clamp(a*water*(pane?.67:.30)*(.20+.65*channels+.15*patch)*(.62+.52*edge)*(1-.68*shield),0,.64)
}
function v216Pane(s){
 // Re-use the exact camera-wall glass contact geometry, excluding sills and
 // frames. Fall back only if a real glass surface has no geometry.
 if(s.id==='glass'){
  const band=bands[0],im=phFor('glass');if(!band||!im)return [[0,0,W,H]];
  const q=photoRect('glass',im,band.w,band.h);
  return [[band.x+q.x,band.y+q.y,band.x+q.x+q.w,band.y+q.y+q.h*778/1024]]
 }
 return material206Geometry(s)?.z||[]
}
let v121AgeMap=null;
function v121AgeField(w,h,P){const key=[w,h,P,AGS].join('|');if(v121AgeMap&&v121AgeMap.key===key)return v121AgeMap;
 const sc=Math.min(1/P,720/Math.max(w,h)),aw=Math.max(4,Math.ceil(w*sc)),ah=Math.max(4,Math.ceil(h*sc)),a=new Float32Array(aw*ah),b=new Float32Array(aw*ah),c=new Float32Array(aw*ah),seed=AGS&16383;
 for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const u=x/(sc*P),v=y/(sc*P),i=y*aw+x;
 const p0=v121Noise(u/25,v/48,seed+19),p1=v121Noise(u/9,v/16,seed+51),p2=v121Noise(u/2.8,v/4.2,seed+89),p3=v121Noise(u/1.15,v/1.45,seed+123);
 a[i]=.60*p0+.40*p1;b[i]=.57*p2+.30*p1+.13*p3;c[i]=.42*p0+.58*v121Noise(u/5,v/39,seed+157)}
 return v121AgeMap={key,aw,ah,sc,a,b,c}}
function v121MetalType(col,ty){if(typeof col==='string'){const kind=METAL[col.toLowerCase()];if(kind)return kind}return INK[ty]&&INK[ty].chrome?'chrome':null}
let etchAgeA=0,v120AgeLast=-1;
function v120AgeLabel(v){const days=v120AgeDays(v);return !days?'fresh':days===1?'1 day':days<14?days+' days':days<56?Math.round(days/7)+' weeks':days<340?Math.round(days/30)+' months':days<560?'1 year':Math.round(days/365)+' years'}
function v120AgeDays(v){return v>0?Math.max(1,Math.round(1825*Math.pow(v/100,2.4))):0}
function ageApply(v){v=clamp(v,0,100);const days=v120AgeDays(v),a=days?Math.min(1,Math.pow(days/365,.6)):0;v120AgeLast=v;if(etchAgeA!==a){etchAgeA=a;etvDirty=true}$('#ageV').textContent=v120AgeLabel(v);
 // Settle pending wet edges before the one source snapshot. Later slider
 // moves always re-render from this snapshot, never an already-aged frame.
 if(!ageSnap){if(a===0)return;if(ghostRet.t||bleedL.some(L=>L.slow))ghostFire(true);flushBleed(true,true);ageSnap=poolC(baked.c);AGS=(AR()*4294967295)>>>0;ageHold682={}}
 paintAge159(baked.x,ageSnap,days,null,inkG,colG);if(typeof DTX!=='undefined'){DTX.prev=null;DTX.dirty=false;DTX.box=null}dirty=true}
/* days: how long it has been outside. The inks have done nearly all their fading after a year; the wall and flaking paint go on for five */
var ageHold682={};
function weatherKeep682(w,h){if(typeof coverC==='undefined'||!coverC||!coverOn||coverC.width!==w)return null;try{const ch=Math.min(coverC.height,h-coverYd),y0=Math.max(0,coverYd);if(ch<=0)return null;const a=coverC.getContext('2d').getImageData(0,0,w,ch).data,k=new Uint8Array(w*h).fill(255);for(let i=0,o=y0*w;i<w*ch;i++)k[o+i]=255-Math.round(a[i*4+3]*.72);return k}catch(_){return null}}
function paintAge159(b,base159,days,mask159,inkG,colG,hold682=ageHold682){
 const a=days>0?Math.min(1,Math.pow(days/365,.6)):0;
 const w=base159.width,h=base159.height,P=dpr;b.save();b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='copy';b.globalAlpha=1;b.drawImage(base159,0,0);b.globalCompositeOperation='source-over';
 if(a<=0){b.restore();;return}
 const sid=cur?cur.id:'',ap=v120Material(cur),UV=ap[1],RAIN=ap[2],DIRT=ap[3],FLAKE=ap[4],panes=cur?v216Pane(cur):[],weathered=/^(night|reddoor|gbox|rbox|unit|alley)$/.test(sid);let D,M,G;try{D=b.getImageData(0,0,w,h);M=mask159||idm.x.getImageData(0,0,w,h).data;G=bgPix(0,0,w,h)}catch(err){b.restore();if(mask159)throw err;return}
 let RZd=null;try{if(RZ&&RZ.width===w&&RZ.height===h)RZd=RZ.getContext('2d').getImageData(0,0,w,h).data}catch(_){}const d=D.data,edges=[],IK=Object.keys(INK),CHALK=IK.map(k=>/^(alcpaint|water|oil|chrome|fluid|solid)$/.test(k)||(INK[k]&&(INK[k].solid||INK[k].chrome))?1:0),AF=v121AgeField(w,h,P),E=Math.max(1,Math.round(P*1.4)),E2=Math.max(E+1,Math.round(P*4.6));
 let AM=null,amc=null;try{if(metalOn&&metal.c.width){amc=document.createElement('canvas');amc.width=AF.aw;amc.height=AF.ah;const z=amc.getContext('2d',{willReadFrequently:true});z.drawImage(metal.c,0,0,AF.aw,AF.ah);AM=z.getImageData(0,0,AF.aw,AF.ah).data}}catch(_){}finally{if(amc)freeC(amc)}
 const Aat=(x,y)=>x<0||y<0||x>=w||y>=h?255:M[(y*w+x)*4+3];
 const CMT=new Array(inkG.length);for(let i=0;i<CMT.length;i++)CMT[i]=v121MetalType(colG[i],IK[(inkG[i]||0)-1]);
 /* 1+2: fade and chalk, pixel by pixel inside the ink */
 for(let y=0;y<h;y++){const row=y*w;for(let x=0;x<w;x++){const q=(row+x)*4;let ia=M[q+3];if(ia<8){/* preserve the antialiased edge; do not mistake a transparent blank pixel for paint */const df=Math.abs(d[q]-G[q])+Math.abs(d[q+1]-G[q+1])+Math.abs(d[q+2]-G[q+2]);if(!d[q+3]||df<24)continue;ia=-Math.min(140,df)}/* negative = fringe/haze: fades, but no pinholes */
   const fr=ia<0;if(fr)ia=-ia;let r=d[q],g=d[q+1],bl=d[q+2];const mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),l=(mx+mn)/510,sat=mx?(mx-mn)/mx:0;
   let hue=0;if(mx!==mn){hue=mx===r?((g-bl)/(mx-mn))%6:mx===g?(bl-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;hue=(hue*60+360)%360}
   /* how fast this colour bleaches */const rate=sat<.12?(l<.25?.20:.2):(hue<20||hue>290)?1.3:hue<65?.62:hue<170?.45:.36;
   const X=x/P,YP=y/P,ci=inkCell(X,YP),ii=(inkG[ci]||0)-1,ty0=IK[ii],
    ai=Math.min(AF.ah-1,Math.floor(y*AF.sc))*AF.aw+Math.min(AF.aw-1,Math.floor(x*AF.sc)),
    patch=AF.a[ai],detail=AF.b[ai],rain=AF.c[ai],dye=!!DYEINK[ty0],pane=panes.length>0&&panes.some(z=>X>=z[0]&&X<=z[2]&&YP>=z[1]&&YP<=z[3]),
    mt=CMT[ci]||(!dye&&AM&&AM[ai*4+3]>40&&sat<.3&&l>.35?'silver':null),
    kInk=dye?1.32:/^(alcpaint|oil|solid|fluid)$/.test(ty0||'')?.65:1,
    exposure=v123AgeExposure(patch,rain,1-y/h,UV,RAIN),rel=pane?0:v120Relief(cur,X,YP),
    core=(Aat(x-E2,y)+Aat(x+E2,y)+Aat(x,y-E2)+Aat(x,y+E2))/1020,
    rim=Math.min(Aat(x-E,y),Aat(x+E,y),Aat(x,y-E),Aat(x,y+E))/255,
    edge=clamp(Math.max(1-ia/255,1-rim)),shield=v216FilmShield(ia/255,core,rel);
   const f=Math.min(.84,a*rate*(.55+.45*sat)*kInk*exposure.sun*(1-.66*shield)),Y=.3*r+.59*g+.11*bl;
   r+=(Y-r)*f*.66;g+=(Y-g)*f*.66;bl+=(Y-bl)*f*.66;
   // Ageing reads as diminished film, not white paint added to a whole stroke.
   const wh=f*(dye?.019:mt?.055:.10);
   r+=(219-r)*wh;g+=(215-g)*wh;bl+=(207-bl)*wh;
   if((ty0==='stain'||ty0==='bleed')&&l<.45){const v=a*(1-l)*(1-.66*shield)*(.30+.50*UV);r+=(80-r)*v*.35;g+=(54-g)*v*.28;bl+=(116-bl)*v*.36}
   else if(sat<.12&&l<.25){const k=a*(1-shield);r+=k*7;g+=k*5;bl+=k*2}
   if(mt&&!dye){
     const ox=a*(.24+.30*patch+.14*rain)*(.52+.38*RAIN)*(1-.56*shield),base=mt==='gold'?[156,132,83]:[157,163,167],vein=(detail-.5)*8*a;
     r+=(base[0]-r)*ox+vein;g+=(base[1]-g)*ox+vein;bl+=(base[2]-bl)*ox+vein
   }
   let loss=.11*f*(.7+.3*edge);
   if(dye)loss=v216DyeWash(a,pane?Math.max(.57,RAIN):RAIN,rain,patch,edge,shield,pane);
   else if(!fr&&(CHALK[ii]||mt)){
    loss=v216PaintLoss(a,patch,detail,edge,rel,shield,FLAKE*(weathered?1:.69)*(mt?.73:1),pane);
    // A few paired pits on exposed high spots, not a dot texture across the fill.
    const pin=ageHash(Math.floor(X*.87)+19,Math.floor(YP*.88)+47),crest=Math.max(0,rel);
    if(!pane&&pin<a*a*(.010+.043*edge+.051*crest)*(1-shield)*(.25+.75*patch))
     loss=Math.max(loss,.46+.27*edge+.17*crest);
   }
   if(d[q+3]<255){d[q+3]*=1-loss}
   else{r+=(G[q]-r)*loss;g+=(G[q+1]-g)*loss;bl+=(G[q+2]-bl)*loss}
    /* PINE ROSIN VARNISH: warm ageing, with subtle localized micro-crazing. */
    if(RZd&&RZd[q+3]>60&&a>.15){const ka=clamp((a-.15)/.85),cz=1-.13*ka*v121Smooth((detail-.74)*12)*v121Smooth((patch-.55)*4);r*=cz*(1-.035*ka);g*=cz*(1-.065*ka);bl*=cz*(1-.18*ka);}
    d[q]=r;d[q+1]=g;d[q+2]=bl;
   if(x%Math.max(2,Math.round(2*P))===0&&y+2<h&&M[q+3+w*4*2]<8&&ia>150)edges.push(x,y)}}
 b.putImageData(D,0,0);
 /* 3: leaching tears from the bottom edges of the letters */
 b.lineCap='round';for(let i=0;i<edges.length;i+=2){ARs(1,i);const x=edges[i],y=edges[i+1],ci=inkCell(x/P,y/P),ty=IK[(inkG[ci]||0)-1],dye=!!DYEINK[ty],met=!!CMT[ci],carry=dye?1:met?.23:.45;const lane=AF.c[Math.min(AF.ah-1,Math.floor(y*AF.sc))*AF.aw+Math.min(AF.aw-1,Math.floor(x*AF.sc))];
  if(sid==='sticker'||lane<.37||AR()>a*.16*RAIN*carry*(.5+lane))continue;
  const q=(y*w+x)*4,L=(4+AR()*AR()*48)*a*P*(dye?1:.49),wd=(.6+AR()*.88)*P;
  const g2=b.createLinearGradient(0,y,0,y+L);g2.addColorStop(0,`rgba(${d[q]},${d[q+1]},${d[q+2]},${((.07+AR()*.15)*carry).toFixed(2)})`);g2.addColorStop(1,`rgba(${d[q]},${d[q+1]},${d[q+2]},0)`);b.strokeStyle=g2;b.lineWidth=wd;b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+(AR()-.5)*2*P,y+L*.5,x+(AR()-.5)*3*P,y+L);b.stroke()}
 /* 4: THE WALL. Dirt, rain, rust, damp and flaking paint, worked out from the wall's own picture (weather682). Frames and other parts drawn over the wall only get a light film */
 {const W2=b.getImageData(0,0,w,h),K=weatherKeep682(w,h),paint=(x,y)=>{const ii=(inkG[inkCell(x/P,y/P)]||0)-1;return ii>=0&&!DYEINK[IK[ii]]};
  hold682.map=weather682(W2.data,G,M,w,h,P,{a:weatherAge682(days),mat:WEATHER682[sid]||WEATHER682.concrete,seed:AGS,paint,keep:K,map:hold682.map});b.putImageData(W2,0,0)}
  /* and what grows over it (753) */{const S=WILD753[sid],g=wildAge753(days),im=leaves753();if(S&&g&&im){const ppc=Math.min(w,h)/72,cm=[w/ppc,h/ppc],items=hold682.grow753||(hold682.grow753=wildGrow753({id:sid,W:cm[0],H:cm[1],seed:AGS|1,zoom:1,top:()=>0,foot:()=>cm[1]}));wildDraw753(b,im,items,0,g,ppc,S.lu)}}
   b.restore();}
/* the leaves, opened a little after the start so they are there when time is turned forward */
let leafIm753=null;function leaves753(){if(!leafIm753){leafIm753=new Image();leafIm753.src='@@DATAURI:image/webp:leaves.webp@@'}return leafIm753.complete&&leafIm753.naturalWidth?leafIm753:null}setTimeout(leaves753,6000);
// Frozen, guide-free photograph. Camera and time never write to the wall.
// Work in luminance before adding grain. Limit sharpening to the local range,
// leaving flat areas and single-pixel bright runs alone.
function clarity174(p,w,h,amount,scale){
 if(!(amount>0)||w<5||h<5)return;
 const Y=new Uint8Array(w*h),step=scale>1.45?2:1,row=step*w;
 for(let j=0,i=0;j<Y.length;j++,i+=4)Y[j]=(54*p[i]+183*p[i+1]+19*p[i+2]+128)>>8;
 for(let y=step;y<h-step;y++){
  for(let x=step,j=y*w+x;x<w-step;x++,j++){
   const v=Y[j],a=Y[j-step],b=Y[j+step],c=Y[j-row],d=Y[j+row];
   const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d),span=hi-lo;
   const mean=(a+b+c+d)*.25;
   if(span<12){
    if(Math.abs(v-mean)<10){
     const k=amount*.68*(1-span/12)*(mean-v),i=j*4;
     p[i]+=k;p[i+1]+=k;p[i+2]+=k
    }
    continue
   }
   if(v<=lo||v>=hi)continue;
   const delta=v-(mean*.7+(Y[j-row-step]+Y[j-row+step]+Y[j+row-step]+Y[j+row+step])*.075);
   const k=Math.max(lo-v,-24,Math.min(hi-v,24,delta*amount*1.48*Math.min(1,(span-12)/32)));
   const i=j*4;p[i]+=k;p[i+1]+=k;p[i+2]+=k
  }
 }
}
/* CAMERA REALISM (7.99.468): paint depth + real-lens look. Runs before/after the camera pass, so every look and the PNG export get it. */
function box188(a,w,h,r){const t=new Float32Array(Math.max(w,h)),n=2*r+1;
 for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-r;i<=r;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){t[x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}for(let x=0;x<w;x++)a[o+x]=t[x]}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=a[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){t[y]=s/n;s+=a[Math.min(h-1,y+r+1)*w+x]-a[Math.max(0,y-r)*w+x]}for(let y=0;y<h;y++)a[y*w+x]=t[y]}}
// REAL LIGHT. Everything below adds light the way a sensor receives it, in linear
// units, and only goes back to picture values at the end.
let lut230=null;
function light230(){
 if(lut230)return lut230;
 const lin=new Float32Array(256),out=new Uint8ClampedArray(4097);
 for(let i=0;i<256;i++){const v=i/255;lin[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
 for(let i=0;i<4097;i++){const v=i/4096;out[i]=Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))}
 const fine=new Float32Array(1026),back=new Float32Array(2050);// finer steps for the flash, which works between picture values
 for(let i=0;i<1026;i++)fine[i]=toLin230(i/1024);
 for(let i=0;i<2050;i++)back[i]=toPic230((i/2048)**2);
 return lut230={lin,out,fine,back}
}
function toLin230(v){return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function toPic230(v){return v<=0?0:v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
// How the light falls across the wall, told apart from the wall's own colours. Light
// changes slowly; a tile border or a painted panel changes at once. So keep the slow
// changes, drop the sudden ones, and rebuild the picture from what is left.
function shade230(Y,w,h){
 const n=w*h,L=new Float32Array(n),E=new Float32Array(n),gx=new Float32Array(n),gy=new Float32Array(n);
 for(let i=0;i<n;i++)L[i]=Math.log(Math.max(.006,Y[i]));
 const keep=d=>{const q=d/.13;return d/(1+q*q*q*q)};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x<w-1)gx[i]=keep(L[i+1]-L[i]);if(y<h-1)gy[i]=keep(L[i+w]-L[i])}
 for(let k=0;k<260;k++)for(let y=0;y<h;y++)for(let x=(y+k)&1;x<w;x+=2){
  const i=y*w+x;let s=0,c=0;
  if(x>0){s+=E[i-1]+gx[i-1];c++}if(x<w-1){s+=E[i+1]-gx[i];c++}
  if(y>0){s+=E[i-w]+gy[i-w];c++}if(y<h-1){s+=E[i+w]-gy[i];c++}
  E[i]+=1.86*(s/(c+.004)-E[i])
 }
 let mean=0;for(let i=0;i<n;i++)mean+=E[i];mean/=n;
 for(let i=0;i<n;i++)E[i]=Math.exp(Math.max(-1.25,Math.min(.75,E[i]-mean)));
 return E
}
function grid230(m,G,c,step,x,y){
 const fx=Math.max(0,Math.min(m.lw-1.001,x/m.q-.5)),fy=Math.max(0,Math.min(m.lh-1.001,y/m.q-.5)),i=fx|0,j=fy|0,a=fx-i,b=fy-j,k=(j*m.lw+i)*step+c,d=m.lw*step;
 return (G[k]*(1-a)+G[k+step]*a)*(1-b)+(G[k+d]*(1-a)+G[k+d+step]*a)*b
}
// PAINT SITS IN THE WALL. A marker line is thinner than a hair, so a camera sees no
// bevel, no ridge of light and no shadow beside it. What ties it to the wall is that
// both catch the same light, the wall's own grain shows through the coat, and the
// lens draws the edge of the line as softly as everything else.
function wall188(sc){
 const W0=sc.wallSrc188;if(!W0||sc.wall188!==undefined)return sc.wall188;
 const {w,h,data}=W0,n=w*h,L=new Float32Array(n),r=Math.max(1,Math.round((sc.p||1)*1.7));
 for(let i=0,j=0;i<n;i++,j+=4)L[i]=.3*data[j]+.59*data[j+1]+.11*data[j+2];
 const B=L.slice();box188(B,w,h,r);
 const fine=new Int8Array(n);for(let i=0;i<n;i++)fine[i]=Math.max(-46,Math.min(46,L[i]-B[i]));
 const q=Math.max(4,Math.round(Math.min(w,h)/60)),lw=Math.max(2,Math.ceil(w/q)),lh=Math.max(2,Math.ceil(h/q)),lin=light230().lin;
 const Y=new Float32Array(lw*lh),V=[0,1,2].map(()=>new Float32Array(lw*lh)),mean=[0,0,0],st=Math.max(1,q>>2);
 for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){
  const t=[0,0,0];let c=0;
  for(let b=y*q;b<Math.min(h,(y+1)*q);b+=st)for(let a=x*q;a<Math.min(w,(x+1)*q);a+=st){const o=(b*w+a)*4;t[0]+=lin[data[o]];t[1]+=lin[data[o+1]];t[2]+=lin[data[o+2]];c++}
  const i=y*lw+x;for(let k=0;k<3;k++){V[k][i]=t[k]/Math.max(1,c);mean[k]+=V[k][i]/(lw*lh)}
  Y[i]=.2126*V[0][i]+.7152*V[1][i]+.0722*V[2][i]
 }
 const E=sc.lit819?new Float32Array(lw*lh).fill(1)/* the sun, torch or night of the painting app is already on the paint */:shade230(Y,lw,lh),veil=new Float32Array(lw*lh);
 // Stray light inside the lens: a wide, weak copy of the scene laid over everything.
 const total=Math.max(.002,.2126*mean[0]+.7152*mean[1]+.0722*mean[2]);
 box188(Y,lw,lh,9);box188(Y,lw,lh,9);for(let i=0;i<lw*lh;i++)veil[i]=.8*Y[i]/total+.2;
 sc.wallSrc188=null;return sc.wall188={w,h,fine,E,veil,mean,q,lw,lh}
}
function depth188(src,sc,amt,w,h,flash=0){
 const c0=sc.d188;if(c0&&c0.src===src&&c0.amt===amt&&c0.flash===flash&&c0.w===w&&c0.h===h)return c0;
 if(c0&&c0.c)freeC(c0.c);sc.d188=null;
 const sw=sc.base?sc.base.width:src.width,sh=sc.base?sc.base.height:src.height,M=sc.mask,none={src,amt,flash,w,h,c:null,sc};
 if(!M){sc.d188=none;return none}
 const map=wall188(sc),out=document.createElement('canvas');out.width=w;out.height=h;
 const g=out.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);
 const im=g.getImageData(0,0,w,h),d=im.data,s0=d.slice(),n=w*h,A=new Uint8ClampedArray(n),MW=new Uint8ClampedArray(n*4),kx=(sw-1)/(w-1),ky=(sh-1)/(h-1);
 for(let y=0,i=0;y<h;y++){const oy=((y*ky+.5)|0)*sw;for(let x=0;x<w;x++,i++){const m=M[(oy+((x*kx+.5)|0))*4+3];A[i]=m;MW[i*4+3]=m}}
 const mx=map?(map.w-1)/(w-1):0,my=map?(map.h-1)/(h-1):0,k=Math.min(1,amt*1.35),row=w*4,rim=.86*Math.min(1,.25+Math.min(w,h)/700);
 const {lin,out:pic}=light230(),P=sc.p||1,VEIL=.0065,grey=map?.2126*map.mean[0]+.7152*map.mean[1]+.0722*map.mean[2]:0,fall=sc.surf225==='night'?.4:.8,/* the night wall already lights its ink */
  dusk=map&&!sc.lit819?1-(1-flash)*(1-Math.max(.70,Math.min(1,Math.pow(grey/.10,.30)))):1;/* in a dim street, paint is dim too, until the flash fires */
 const wave=[[w,5.1,.4],[h,7.7,.9],[w,2.6,2.1],[h,4.1,.2]].map(([n,f,o])=>Float32Array.from({length:n},(_,i)=>Math.sin(i/n*f+o)));
 const shine=[.5,...Object.keys(INK).map(ty=>INK[ty]?.chrome?.2:INK[ty]?.gloss?1:/oil|paint|fluid/.test(ty)?.92:DYEINK[ty]?.7:.55)];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,a=A[i],lo=Math.min(a,A[i-1],A[i+1],A[i-w],A[i+w]),hi=Math.max(a,A[i-1],A[i+1],A[i-w],A[i+w]);if(hi<24)continue;
  const j=i*4;let R=d[j],G=d[j+1],B=d[j+2];
  if(hi-lo>70){
   // The rim of the line: average it as a sensor would, so it isn't a cut-out.
   const e=rim*k,z=c=>(s0[j+c]*4+2*(s0[j-4+c]+s0[j+4+c]+s0[j-row+c]+s0[j+row+c])+s0[j-row-4+c]+s0[j-row+4+c]+s0[j+row-4+c]+s0[j+row+4+c])/16;
   R+=(z(0)-R)*e;G+=(z(1)-G)*e;B+=(z(2)-B)*e
  }
  if(a>200&&lo>150&&h>700&&x>4&&x<w-5&&y>4&&y<h-5&&s0[j-12]+s0[j-11]+s0[j-10]<210){
   // A pinprick inside dark paint is one lit pixel here, but far below what a lens
   // resolves. Fade lone dots into the coat; lines and streaks carry on past them.
   const v=(o)=>s0[o]+s0[o+1]+s0[o+2],c=v(j),n0=v(j-12),n1=v(j+12),n2=v(j-row*3),n3=v(j+row*3),n4=v(j-row*3-12),n5=v(j+row*3+12),n6=v(j-row*3+12),n7=v(j+row*3-12),top=Math.max(n0,n1,n2,n3,n4,n5,n6,n7);
   if(top<210&&c>top+14){const f=.85*k,av=o=>(s0[j-12+o]+s0[j+12+o]+s0[j-row*3+o]+s0[j+row*3+o])/4;R+=(av(0)-R)*f;G+=(av(1)-G)*f;B+=(av(2)-B)*f}
  }
  if(map&&a>24){
   const r0=s0[j-3],r1=s0[j+5],r2=s0[j-row+1],r3=s0[j+row+1],wx=x*mx,wy=y*my,t=a/255*k,lum=(.3*R+.59*G+.11*B)/255,fine=map.fine[((wy+.5)|0)*map.w+((wx+.5)|0)]*(sc.near819?.10:1)/* the painting app has the wall's shape on its paint already. This goes by light and dark in the photo, so signwriting, stickers and stains came through solid black as ghosts (848) */;
   // Grain shows as shade on pale paint and as a faint glint on dark paint.
   const grain=fine*t*(.30+.34*lum);
   const at=((((y*ky+.5)|0)/P)|0),film=sc.inks?shine[(sc.inks[inkCell((x*kx)/P,at)]||0)]??.5:.6;
   // The paint gets the light the wall gets, mirrors a few percent of the street in
   // front of it, and is seen through the same stray light in the lens.
   const e=(1+(grid230(map,map.E,0,1,wx,wy)-1)*t*fall)*(1-t+t*dusk),slope=((r1-r0)*.6+(r3-r2))*.011,/* the film's own ridges tip towards the light or away from it */
    broad=.5+.25*(wave[0][x]*wave[1][y]+wave[2][x]*wave[3][y]),/* a street is not evenly bright */
    haze=grid230(map,map.veil,0,1,wx,wy),near=Math.min(1.15,.3+.7*haze),sheen=near*t*film*.044*(1-.85*flash)*(.10+.62*broad*broad)*(1.15-.5*y/h)*Math.max(.25,Math.min(2.6,1+fine*.03+slope));
   R=pic[Math.min(4096,(lin[R+grain<0?0:R+grain>255?255:(R+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[0])+t*VEIL*haze*map.mean[0])*4096+.5|0)];
   G=pic[Math.min(4096,(lin[G+grain<0?0:G+grain>255?255:(G+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[1])+t*VEIL*haze*map.mean[1])*4096+.5|0)];
   B=pic[Math.min(4096,(lin[B+grain<0?0:B+grain>255?255:(B+grain+.5)|0]*e+sheen*(.6*grey+.4*map.mean[2])+t*VEIL*haze*map.mean[2])*4096+.5|0)]
  }
  d[j]=R;d[j+1]=G;d[j+2]=B
 }
 g.putImageData(im,0,0);return sc.d188={src,amt,flash,w,h,c:out,sc:Object.assign({},sc,{mask:MW,p:(sc.p||1)*w/sw,base:null})}
}
function post188(t,w,h,amt,fl,mono,ang,nite){fl=fl||0;
 // Seen at a slant, the far side of the wall drifts out of focus and gets a little less light.
 const lean=.42*Math.sin((ang||0)*Math.PI/180),away=x=>Math.max(0,-Math.sign(lean)*(x/(w-1)*2-1))*Math.min(1,Math.abs(lean)/.15);
 const g=t.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),p=im.data,k=Math.max(1,Math.min(w,h)/700),cx=(w-1)/2,cy=(h-1)/2,rm=Math.hypot(cx,cy),ca=.5*amt*k/rm*(nite?.7:1)/* a phone takes its colour fringes out: in his photos there are next to none (848) */,soft=new Float32Array(w),dim=new Float32Array(w),small=Math.min(1,.12+Math.min(w,h)/640);/* a small video frame is already soft */
 for(let x=0;x<w;x++){const f=away(x);soft[x]=Math.min(1,amt*(.55+.85*f)*small);dim[x]=1-.13*amt*f}
 const s0=p.slice(),s1=new Uint8ClampedArray(s0.length);
 /* lens softness: blend toward a 3x3 blur */
 for(let y=0;y<h;y++){const ym=Math.max(0,y-1)*w,y0=y*w,yp=Math.min(h-1,y+1)*w;for(let x=0;x<w;x++){const xm=Math.max(0,x-1),xp=Math.min(w-1,x+1),i=(y0+x)*4,sf=soft[x];
  for(let c=0;c<3;c++){const b=(s0[(ym+xm)*4+c]+2*s0[(ym+x)*4+c]+s0[(ym+xp)*4+c]+2*s0[(y0+xm)*4+c]+4*s0[i+c]+2*s0[(y0+xp)*4+c]+s0[(yp+xm)*4+c]+2*s0[(yp+x)*4+c]+s0[(yp+xp)*4+c])/16;s1[i+c]=s0[i+c]+(b-s0[i+c])*sf}s1[i+3]=255}}
 const bil=(xf,yf,c)=>{xf=xf<0?0:xf>w-1.001?w-1.001:xf;yf=yf<0?0:yf>h-1.001?h-1.001:yf;const x0=xf|0,y0=yf|0,fx=xf-x0,fy=yf-y0,i=(y0*w+x0)*4+c;return(s1[i]*(1-fx)+s1[i+4]*fx)*(1-fy)+(s1[i+w*4]*(1-fx)+s1[i+w*4+4]*fx)*fy};
 let seed=918273;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<h;y++){const vy=(y-cy)/rm,fall=1+.04*amt*(1-2*y/h);for(let x=0;x<w;x++){const vx=(x-cx)/rm,r2=vx*vx+vy*vy,i=(y*w+x)*4;
  /* colour fringing: red pushed out, blue pulled in, growing toward the corners */
  let R=s1[i],G=s1[i+1],B=s1[i+2];if(!mono&&r2>.12){R=bil(x+vx*ca*rm,y+vy*ca*rm,0);B=bil(x-vx*ca*rm,y-vy*ca*rm,2)}
  const vg=fl?1:(1-.38*amt*r2*(1+r2*.4))*fall*dim[x];R*=vg;G*=vg;B*=vg;
  /* gentle S-curve, then sensor noise: more in the shadows, a little colour noise */
  const l=(R*.3+G*.59+B*.11)/255,sg=(2.4+7*(1-l)*(1-l))*amt,u=rnd(),nn=(u-.5)*sg*(fl?.8:1.4)/* the flash has its own film grain, the two together were far too much (819) */,s=.1*amt*l*(1-l)*(l-.5)*255;
  p[i]=R+s+nn;p[i+1]=G+s+nn*(mono?1:.97);p[i+2]=B+s+nn*(mono?1:1.03)}}/* and what noise there is has hardly any colour: measured, .4 to .7 in his, 1.2 to 4 in ours before */
 g.putImageData(im,0,0);
 if(fl)return; // Direct flash already has tightly bounded optical scatter.
 /* bloom: a faint glow round the brightest spots (paint shine, the white plate) */
 const sc2=Math.min(1,320/Math.min(w,h)),sm=document.createElement('canvas');sm.width=Math.max(2,Math.round(w*sc2));sm.height=Math.max(2,Math.round(h*sc2));
 const m=sm.getContext('2d',{willReadFrequently:true});m.drawImage(t,0,0,sm.width,sm.height);const bd=m.getImageData(0,0,sm.width,sm.height),a=bd.data;
 for(let i=0;i<a.length;i+=4){const v=Math.max(0,(Math.max(a[i],a[i+1],a[i+2])-238)/17);/* only real highlights: white paint is white now (851) and glowed like neon from 222 */a[i]=255*v*v;a[i+1]=mono?a[i]:246*v*v;a[i+2]=mono?a[i]:228*v*v}
 m.putImageData(bd,0,0);const bl=document.createElement('canvas');bl.width=Math.max(1,sm.width>>2);bl.height=Math.max(1,sm.height>>2);const z=bl.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(sm,0,0,bl.width,bl.height);
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.24*amt;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,w,h);g.restore();sm.width=bl.width=1}
// NIGHT FLICK (915), the owner: "Build a night flick 35mm flash mode ... Treat the flash as a physical point light positioned slightly offset from the camera rather than a 2D brightness overlay".
// Every spot of the wall is lit as it is: which way it faces, how rough it is, and whether it is wall, paint or chrome. You stand in front of the spot you aim at with the camera in your hand and the
// flash up and to the right of the lens. One unit is the height of the picture. Worked out here and not on the graphics chip, because the owner's iPad refuses hidden drawing there (767, 775).
// o: power, street, grain 0 to 1, spot [u,v] of the flat picture. scene: day the piece in plain daylight, base as it is lit, mask the paint, bump how the wall is shaped (128 flat, lighter faces up), bare the clean wall, metal915 where the paint is metal.
function flickSheet915(src,w,h,cover){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 if(src.getContext)x.drawImage(src,0,0,w,h);else{const t=document.createElement('canvas');t.width=src.w;t.height=src.h;const im=new ImageData(src.w,src.h),d=im.data,a=src.data,one=a.length===src.w*src.h;if(one)for(let i=0,j=0;i<a.length;i++,j+=4){d[j]=d[j+1]=d[j+2]=a[i];d[j+3]=255}else if(cover)for(let j=0;j<a.length;j+=4){d[j]=a[j];d[j+1]=a[j+1];d[j+2]=a[j+2];d[j+3]=a[j+3]}else d.set(a);t.getContext('2d').putImageData(im,0,0);x.drawImage(t,0,0,w,h);t.width=t.height=1}
 const d=x.getImageData(0,0,w,h).data;c.width=c.height=1;return d}
/* sunbeams that are part of a day photo: where the day is much brighter against the night than it is round about. Only ever darkens */
function flickSun915({w,h,night,day,top=1}){const n=w*h,Q=new Float32Array(n),lin=light230().lin;for(let i=0,j=0;i<n;i++,j+=4)Q[i]=Math.log((.3*lin[day[j]]+.59*lin[day[j+1]]+.11*lin[day[j+2]]+.004)/(.3*lin[night[j]]+.59*lin[night[j+1]]+.11*lin[night[j+2]]+.004));const B=Q.slice();box188(Q,w,h,1);const r=Math.round(h/4);box188(B,w,h,r);box188(B,w,h,r);const o=new Uint8ClampedArray(n);o.fill(255);for(let i=0;i<Math.round(h*top)*w;i++){const x=Q[i]-B[i],t=Math.max(0,Math.min(1,(x-.30)/.45));o[i]=255*Math.max(.07,Math.exp(-1.45*Math.max(0,x)*t*t*(3-2*t)))}/* only real beams: small differences are the night's own lamps, and plain walls went patchy */return{w,h,data:o}}
function flickGround915(scene,w,h){const key=[w,h,scene.index||0].join(),all=scene.flickG||(scene.flickG={});if(all[key])return all[key];for(const k in all)if(Object.keys(all).length>1)delete all[k];
 const n=w*h,sw=scene.base.width,sh=scene.base.height,day=scene.agedDay||scene.day||scene.aged||scene.base,G={w,h,pic:flickSheet915(day,w,h)};const dusk=scene.night819&&(scene.aged||scene.base)!==day?scene.aged||scene.base:scene.night915||null;G.night=dusk?flickSheet915(dusk,w,h):null;G.sun=scene.sun915?flickSheet915(scene.sun915,w,h):null;/* the sun that is part of the photo, measured for this wall: taken out of the picture itself (916) */const S9=scene.sunMap916;if(S9?.left>0){const m=flickSheet915({w:S9.map.width,h:S9.map.height,data:S9.map.data},w,h),p=G.pic;for(let j=0;j<p.length;j++)if((j&3)<3)p[j]=p[j]*Math.pow(m[j]/128,S9.left)}
 const M=scene.mask?flickSheet915({w:sw,h:sh,data:scene.mask},w,h,true):null,cov=new Float32Array(n),H=new Float32Array(n);if(M)for(let i=0;i<n;i++)cov[i]=M[i*4+3]/255;
 /* how high the paint stands: a rounded edge on every stroke, a whole round back on a thin one or a drip */
 const r1=Math.max(1,Math.round(h*.0019)),r2=Math.max(2,Math.round(h*.0052)),a=cov.slice(),b=cov.slice();box188(a,w,h,r1);box188(a,w,h,r1);box188(b,w,h,r2);box188(b,w,h,r2);for(let i=0;i<n;i++)H[i]=.92*a[i]+.08*b[i]/* a wider rounding looks embossed: he has turned that down twice */;G.cov=cov;G.H=H;G.r=r1;
 /* chrome and the other metal paints */
 const metal=new Uint8Array(n);if(M&&scene.metal915){const t=flickSheet915(scene.metal915,w,h);for(let i=0;i<n;i++)metal[i]=cov[i]>=.35&&t[i*4]>127?255:0}
 else if(M&&scene.inks&&typeof INK!=='undefined'){const ty=Object.keys(INK),sx=sw/w,sy=sh/h,p=scene.p||1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(cov[i]<.35)continue;const k=scene.inks[inkCell(x*sx/p,y*sy/p)]||0;if(k&&INK[ty[k-1]]?.chrome)metal[i]=255}}G.metal=metal;
 G.sign=scene.sign830?flickSheet915({w:scene.size819?.[0]||sw,h:scene.size819?.[1]||sh,data:scene.sign830},w,h):null;
 /* which way the wall faces */
 G.bump=scene.bump915?flickSheet915({w:scene.size819?.[0]||sw,h:scene.size819?.[1]||sh,data:scene.bump915},w,h):null;
 /* sun and lamps that are part of the photo: evened out, by the clean wall, so the flash does the work */
 const bare=scene.bare||scene.wall915,lw=Math.max(4,Math.round(36*w/h)),lh=36,E=new Float32Array(lw*lh).fill(1);if(bare?.data){const lin=light230().lin,Y=new Float32Array(lw*lh),N=new Float32Array(lw*lh),st=Math.max(1,Math.round(bare.h/300));for(let y=0;y<bare.h;y+=st)for(let x=0;x<bare.w;x+=st){const j=(y*bare.w+x)*4,k=Math.min(lh-1,y/bare.h*lh|0)*lw+Math.min(lw-1,x/bare.w*lw|0);Y[k]+=.3*lin[bare.data[j]]+.59*lin[bare.data[j+1]]+.11*lin[bare.data[j+2]];N[k]++}let m=0;for(let i=0;i<Y.length;i++){Y[i]/=N[i]||1;m+=Y[i]/Y.length}box188(Y,lw,lh,2);box188(Y,lw,lh,2);for(let i=0;i<Y.length;i++)E[i]=Math.max(.55,Math.min(1.9,Math.pow((m+.02)/(Y[i]+.02),.55)))}G.E=E;G.lw=lw;G.lh=lh;
 return all[key]=G}
/* film grain without its lumps: every dot against the ones round it, or black paint looks bumpy (the owner: "weird blister type texture") */
let flickFine915=null;function flickGrain915(g){if(flickFine915)return flickFine915;const o=new Float32Array(65536);let m=0;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let t=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)t+=g[(y+b&255)*256+(x+a&255)];const v=g[y*256+x]-t/9*.85;o[y*256+x]=v;m+=v*v}let q=0;for(let i=0;i<65536;i++)q+=g[i]*g[i];const k=Math.sqrt(q/(m||1));for(let i=0;i<65536;i++)o[i]*=k;return flickFine915=o}
function nightFlick915(target,w,h,o,scene){
 const G=flickGround915(scene,w,h),{pic,cov,H,metal,bump,E,lw,lh,night,sun,sign}=G,lin=light230().lin,asp=w/h,peel=flashPeel225(),grit=filmGrain617(),near=(scene.near819||[]).filter(r=>r[4]!=='r'),far=scene.far819||0,wr=Math.max(.30,Math.min(.92,(scene.flashRough221??.5)*.95)),R=G.r,px=1/h;
 const D=.40,ax=o.spot[0]*asp-.045,ay=o.spot[1]+.036,lx=ax+.105,ly=ay-.085/* the burst comes out where the ring is: half way between lens and flash */,lz=D*.95,P=3.6*Math.pow(o.power,1.5),S=o.street,out=new Float32Array(3),sw=scene.size819?.[0]||1,sh=scene.size819?.[1]||1,cover=scene.cover819?.length===sw*sh?scene.cover819:null,FL=[1,.965,.895],street=[1,.56,.235];
 const spec=(nh,lh2,a2,r,nl)=>{const q=nh*nh*(a2-1)+1;return a2/(q*q)/(4*Math.max(.1,lh2)*(r+.5))*nl/3.14};
 /* how much light comes back to the camera from one dot, before the film sees it */
 const lit=(x,y)=>{const i=y*w+x,j=i*4,X=(x+.5)*px,Y=(y+.5)*px,u=(x+.5)/w,v=(y+.5)/h,c=Math.min(1,cov[i]*1.15),chrome=metal[i]>0,ex=u*(lw-1),ey=v*(lh-1),e0=Math.min(lw-2,ex|0),e1=Math.min(lh-2,ey|0),ea=ex-e0,eb=ey-e1,ek=e1*lw+e0,even=(sun?sun[j]/255:1)*((E[ek]*(1-ea)+E[ek+1]*ea)*(1-eb)+(E[ek+lw]*(1-ea)+E[ek+lw+1]*ea)*eb);
  let r=lin[pic[j]]*even,g=lin[pic[j+1]]*even,b=lin[pic[j+2]]*even;const away=v<far&&c<.1;
  /* the lean of the surface: the wall's own shape, closed up a little under paint, and the rounded edge of the paint */
  let nx=0,ny=0,kind=null,edge=0;if(bump){const z=(bump[j]-128)/128;ny=-z*.62;const l=bump[(y*w+Math.max(0,x-1))*4],q=bump[(y*w+Math.min(w-1,x+1))*4];nx=(q-l)/128*.22}else{const l=x?pic[j-4]:0,q=x<w-1?pic[j+4]:0;if(c<.1){nx=(l-q)/255*.10}}
  nx*=1-.35*c;ny*=1-.35*c;
  if(c>.02||H[i]>.02){const xa=Math.max(0,x-R),xb=Math.min(w-1,x+R),ya=Math.max(0,y-R),yb=Math.min(h-1,y+R),gx=H[y*w+xb]-H[y*w+xa],gy=H[yb*w+x]-H[ya*w+x],t=.42*Math.min(1,c*2);nx-=gx*t;ny-=gy*t;edge=Math.min(1,(gx*gx+gy*gy)*6)*Math.min(1,c*2)}
  const pk=((Math.round(Y*410)&127)*128+(Math.round(X*410)&127))*2;nx+=peel[pk]*(c>.5?.0045:.006*wr);ny+=peel[pk+1]*(c>.5?.0045:.006*wr);
  if(c<.3&&near.length&&!away)for(const t of near)if(u>=t[0]&&u<=t[2]&&v>=t[1]&&v<=t[3]){if(cover&&cover[Math.min(sh-1,v*sh|0)*sw+Math.min(sw-1,u*sw|0)])break;kind=t[4];if(kind==='b')ny+=.55*Math.sin((v-t[1])/(t[3]-t[1])*9.4);else if(kind==='h')ny+=((v-t[1])/(t[3]-t[1])-.5)*1.5;else if(kind==='v')nx+=((u-t[0])/(t[2]-t[0])-.5)*1.5;break}
  const nl0=1/Math.sqrt(nx*nx+ny*ny+1);nx*=nl0;ny*=nl0;const nz=nl0;
  let Lx=lx-X,Ly=ly-Y,Lz=lz,d2=Lx*Lx+Ly*Ly+Lz*Lz,k=1/Math.sqrt(d2);Lx*=k;Ly*=k;Lz*=k;let Vx=ax-X,Vy=ay-Y,Vz=D;k=1/Math.sqrt(Vx*Vx+Vy*Vy+Vz*Vz);Vx*=k;Vy*=k;Vz*=k;let hx=Lx+Vx,hy=Ly+Vy,hz=Lz+Vz;k=1/Math.sqrt(hx*hx+hy*hy+hz*hz);hx*=k;hy*=k;hz*=k;
  const nl=Math.max(0,nx*Lx+ny*Ly+nz*Lz),nh=Math.max(0,nx*hx+ny*hy+nz*hz),vh=Math.max(0,Vx*hx+Vy*hy+Vz*hz),off=Math.hypot(X-ax,Y-ay),q=off/.60,beam=1/(1+q*q*q*q),fr=Math.pow(1-vh,5);
  let I=P*(D*D/d2)*beam;if(away)I*=.035;/* a street away: next to nothing gets there */
  /* paint: its own colour, and a clear skin over it that throws the flash back white. Metal paint throws it back in its own colour. Wall: matt ones scatter it, steel and glass give a broad sheen */
  let sr,sg,sb,df;if(chrome){const A=spec(nh,vh*vh,.030,.42,nl),B=spec(nh,vh*vh,.16,.63,nl),s=.62*A+.50*B,m=Math.max(r,g,b,.02),f=.80;sr=(r/m*f+(1-r/m*f)*fr)*s;sg=(g/m*f+(1-g/m*f)*fr)*s;sb=(b/m*f+(1-b/m*f)*fr)*s;df=.36}
  else if(c>.02){const A=spec(nh,vh*vh,.0125,.335,nl),B=spec(nh,vh*vh,.10,.56,nl),W=spec(nh,vh*vh,wr*wr*wr*wr,wr,nl),s=(.045+.955*fr)*((.72*A*(1+2.4*edge)/* paint is thickest and wettest where it ends */+(.40+1.5*edge)*B)*c+W*(1-c));sr=sg=sb=s;df=.95}
  else{const f=kind==='b'||kind==='h'||kind==='v'?.42:kind==='g'?.10:.040,rr=kind==='g'||kind==='w'?.12:f>.2?.40:wr,s=(f+(1-f)*fr)*((rr*rr>.2?.8:.55)*spec(nh,vh*vh,rr*rr*rr*rr,rr,nl)+(1-rr)*2.1*spec(nh,vh*vh,.19,.66,nl)/* enamel, plastic and glass: a wide sheen round the burst */)*(f>.2?.8:1);sr=sg=sb=s;df=f>.2?.75:1}
  const t=I*nl*df;let fr0=r*t+I*sr,fg=g*t+I*sg,fb=b*t+I*sb;
  /* the night without the flash: his own night picture where the piece is at night, a sodium lamp up on the left everywhere else. Its light is nearly one colour */
  let ar,ag,ab;if(night){const m=S*1.25;ar=lin[night[j]]*m;ag=lin[night[j+1]]*m;ab=lin[night[j+2]]*m}else{const sx=X-asp*.16,sy=Y+.42,f=Math.min(1.5,.42/(.16+sx*sx*.55+sy*sy*.62)),N=.56*r+.42*g+.02*b,m=.40*S*f*(away?.55:1)*Math.max(.3,nz-.55*ny);ar=(N*.70+r*.30)*street[0]*m;ag=(N*.70+g*.30)*street[1]*m;ab=(N*.70+b*.30)*street[2]*m}
  const cold=.006+.006*S;/* the white of a road sign sends the flash straight back to where it came from, wherever the burst is; paint over it stops that (the owner: "we need to keep that") */if(sign&&sign[j]>11){const q=1.9*retro830(sign[j],Math.min(1,cov[i]*1.15),o.power,u,v,o.spot[0],o.spot[1],w,h);fr0+=q;fg+=q;fb+=q*.97}
  out[0]=fr0*FL[0]+ar+r*cold*.72;out[1]=fg*FL[1]+ag+g*cold*.92;out[2]=fb*FL[2]+ab+b*cold*1.25};
 /* light that spills: a soft glow round what burns out, and the red ring film leaves round it, because the light goes through, hits the back of the camera and comes again. Worked out small */
 const gw=Math.max(8,Math.round(150*asp)),gh=150,glow=[0,1,2].map(()=>new Float32Array(gw*gh)),hal=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let m=0;const i=y*gw+x;for(let k=0;k<4;k++){lit(Math.min(w-1,(x+.25+.5*(k&1))/gw*w|0),Math.min(h-1,(y+.25+.5*(k>>1))/gh*h|0));const t=Math.max(out[0],out[1],out[2]),e=Math.min(2.6,Math.max(0,t-.80))/4;if(t>0)for(let c=0;c<3;c++)glow[c][i]+=out[c]/t*e;m+=e}hal[i]=m}
 for(const c of glow){box188(c,gw,gh,2);box188(c,gw,gh,3)}const wide=hal.slice();box188(hal,gw,gh,2);box188(hal,gw,gh,3);box188(wide,gw,gh,7);box188(wide,gw,gh,7);
 const g=(target.width=w,target.height=h,target.getContext('2d',{willReadFrequently:true})),im=g.createImageData(w,h),d=im.data,mono=!!scene.mono166,back=new Float32Array(4097);for(let i=0;i<4097;i++)back[i]=toPic230(i/4096);const gs=Math.max(1,h/1500),amt=o.grain,fine=flickGrain915(grit),at=(m,x,y)=>{const a=x/w*gw-.5,b=y/h*gh-.5,i=Math.max(0,Math.min(gw-2,a|0)),j=Math.max(0,Math.min(gh-2,b|0)),p=Math.max(0,Math.min(1,a-i)),q=Math.max(0,Math.min(1,b-j)),k=j*gw+i;return(m[k]*(1-p)+m[k+1]*p)*(1-q)+(m[k+gw]*(1-p)+m[k+gw+1]*p)*q};
 for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){lit(x,y);const cu=(x/w-.5)*2,cv=(y/h-.5)*2,c2=(cu*cu+cv*cv)/2,lens=1-.62*c2*c2,hz=at(hal,x,y),hw=at(wide,x,y);let Yv=0;
  for(let c=0;c<3;c++){let v=out[c]*lens+.34*at(glow[c],x,y)+(c?c>1?.012:.055:.19)*(hz*.45+hw);v=1-Math.exp(-1.34*v);/* film rolls off: it never clips */v=v*(v+.012)/(v+.030);out[c]=v;Yv+=v*(c?c>1?.11:.59:.30)}
  if(mono)out[0]=out[1]=out[2]=Yv;const k=back[Yv*4096|0],gi=((y/gs|0)+37&255)*256+((x/gs|0)+91&255),gr=fine[gi]*amt*(.040+.21*Math.pow(1-k,2.2)*Math.min(1,.22+k*3.2)),cr=mono?0:fine[gi*7&65535]*amt*.030*(1-k);
  for(let c=0;c<3;c++){const t=back[Math.min(4096,Math.max(0,out[c]*4096|0))];d[n+c]=255*(t*(1-(c?c>1?.038:.032:.030))+(c?c>1?.020:.024:.029)+gr+(c===0?cr:c===2?-cr:0))}d[n+3]=255}
 g.putImageData(im,0,0)}
function camera159(source,target,w,h,angle,flash,grain,scene){
 /* night flick: the light is worked out on the flat wall, then the finished picture goes through the same lens, tilt and film as any other */
 if(scene&&scene.flick915){const c=document.createElement('canvas'),th=angle*Math.PI/180,L=scene.wide752?lens752(w,h,scene.wide752,scene.seed):null;let at=scene.spot619||[.505,.55];if(scene.spot619&&L)at=L.at(at[0],at[1]);at=flashPlace619(at[0],at[1],th);const m=scene.mono166,sh=scene.sharp174;
  try{nightFlick915(c,w,h,{power:flash,street:scene.street752||0,grain,spot:at},scene);camera159b(c,target,w,h,angle,0,0,{mono166:m,sharp174:(sh||0)*.6});if(L)bend752(target,w,h,scene.wide752,L);if(scene.dust826>1)dust822(target.getContext('2d'),w,h,(scene.dust826-1)*.7,flash,scene.seed,...(scene.spot619||[.505,.55]))}finally{freeC(c)}return}
 const amt=scene&&scene.real188||0;let src=source,sc=scene;
 if(amt>0&&scene){try{const o=depth188(source,scene,amt,w,h,flash);if(o.c){src=o.c;sc=o.sc}}catch(_){}}
 /* the lens bends the finished photo, so a flash he has dragged is put where it lands behind the lens (752) */
 const wide=scene&&scene.wide752||0,L=wide?lens752(w,h,wide,scene.seed):null,held=sc&&sc.spot619;if(L&&held)sc.spot619=L.at(held[0],held[1]);
 try{camera159b(src,target,w,h,angle,flash,grain,sc);
  if(scene&&(scene.gold752||scene.street752))light752(target,w,h,scene.gold752||0,scene.gold752?0:scene.street752,flash,sc)
 }finally{if(L&&held)sc.spot619=held}
 if(L)bend752(target,w,h,wide,L);
 if(amt>0){try{post188(target,w,h,amt,flash,flash&&scene?.mono166,angle,flash&&scene?.night819)}catch(_){}}}
// A 24 MM LENS IN THE HAND (752). Worked out as rays: a phone held at chest height, tipped up a little and never quite level, in front of a flat wall.
// On top of that the lens itself bows straight lines outwards. Zoomed just far enough that no empty corner shows. at(u,v): which spot of the straight picture a spot of the photo sees.
function lens752(w,h,wide,seed=1){
 const s=((Math.imul(seed||1,2654435761)>>>0)/4294967296)<.5?-1:1,D=Math.hypot(w,h)/2,T=.90*wide+.001,pitch=-.058*wide,roll=s*.0125*wide,yaw=-s*.030*wide,cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),K=.085*wide;let z=1;
 const ray=(x,y)=>{const q=(1+K*(x*x+y*y))/(1+K)*T,X=(x*cr-y*sr)*q,Y=(x*sr+y*cr)*q,Z=cp-Y*sp,Y1=Y*cp+sp,X1=X*cy+Z*sy,Z1=Z*cy-X*sy;return[X1/Z1/T,Y1/Z1/T]};
 const [ox,oy]=ray(0,0),hx=w/2/D,hy=h/2/D;let mx=0;
 for(let i=0;i<=40;i++)for(const [x,y] of [[-hx+2*hx*i/40,-hy],[-hx+2*hx*i/40,hy],[-hx,-hy+2*hy*i/40],[hx,-hy+2*hy*i/40]]){const p=ray(x,y);mx=Math.max(mx,Math.abs(p[0]-ox)/hx,Math.abs(p[1]-oy)/hy)}
 z=.999/mx;
 return {hx,hy,D,at:(u,v)=>{const p=ray((u*2-1)*hx,(v*2-1)*hy);return[.5+(p[0]-ox)*z/hx/2,.5+(p[1]-oy)*z/hy/2]}}
}
// The bent picture: darker and a touch softer towards the corners, with a hair of colour along hard edges out there, as a small wide lens gives.
function bend752(target,w,h,wide,L){
 const g=target.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,s=d.slice(),step=16,nx=Math.ceil(w/step)+1,ny=Math.ceil(h/step)+1,G=new Float32Array(nx*ny*2);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=L.at(i*step/(w-1),j*step/(h-1));G[(j*nx+i)*2]=p[0]*(w-1);G[(j*nx+i)*2+1]=p[1]*(h-1)}
 const cx=(w-1)/2,cy=(h-1)/2,D2=cx*cx+cy*cy,F=.0011*wide;
 for(let y=0,o=0;y<h;y++){const jy=y/step|0,b=y/step-jy;
  for(let x=0;x<w;x++,o+=4){const jx=x/step|0,a=x/step-jx,i=(jy*nx+jx)*2,k=i+nx*2,w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b;
   const X=G[i]*w0+G[i+2]*w1+G[k]*w2+G[k+2]*w3,Y=G[i+1]*w0+G[i+3]*w1+G[k+1]*w2+G[k+3]*w3,r2=((x-cx)*(x-cx)+(y-cy)*(y-cy))/D2,dim=1-wide*(.10*r2+.27*r2*r2);
   for(let c=0;c<3;c++){const f=(1-c)*F*r2;let px=X+(X-cx)*f,py=Y+(Y-cy)*f;px=px<0?0:px>w-1.001?w-1.001:px;py=py<0?0:py>h-1.001?h-1.001:py;const xi=px|0,yi=py|0,q=px-xi,t=py-yi,m=(yi*w+xi)*4+c;d[o+c]=((s[m]*(1-q)+s[m+4]*q)*(1-t)+(s[m+w*4]*(1-q)+s[m+w*4+4]*q)*t)*dim}
  }}
 g.putImageData(im,0,0)
}
// THE LIGHT OF THE HOUR (752). gold: a low sun from one side, warm where it lands, blue in the shadows, a little haze round it. street: a sodium lamp above the wall at night.
// Sodium light is nearly one colour: orange paint stays, red goes brown, blue and green go to dark greys. The flash is daylight, so where it lands the true colours come back.
function light752(target,w,h,gold,street,flash,scene){
 const g=target.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,lin=new Float32Array(256),back=new Uint8ClampedArray(4097),mono=!!scene?.mono166,spot=flash?scene?.spot619:null,A=w/h,F=Math.min(1,flash/.9),k=gold||street,side=((Math.imul(scene?.seed||1,2654435761)>>>0)/4294967296)<.5?-1:1;
 for(let i=0;i<256;i++)lin[i]=toLin230(i/255);for(let i=0;i<4097;i++)back[i]=Math.round(255*toPic230(i/4096));
 const M=Math.max(1,A),lx=.5+side*-.14;
 for(let y=0,o=0;y<h;y++){const v=y/(h-1);for(let x=0;x<w;x++,o+=4){const u=x/(w-1),R=lin[d[o]],G=lin[d[o+1]],B=lin[d[o+2]];let r,e,b;
  if(gold){const across=side<0?u:1-u,Y=.30*R+.59*G+.11*B,p=Math.sqrt(Y),lit=sm(clamp((p-.08)/.42))*(1-.50*across),fall=1.24-.60*across-.10*v,q=Math.hypot(across*A/M+.04,(v+.02)/M*1.0),haze=.105*Math.exp(-q*q/.16);
   const kr=.72+.66*lit,kg=.70+.09*lit,kb=.86-.44*lit;r=R*kr*fall+haze;e=G*kg*fall+haze*.52;b=B*kb*fall+haze*.22}
  else{const X=(u-lx)*A,yy=v+.30,q=X*X+yy*yy,near=Math.min(1.75,Math.pow(.60/(.24+q),1.35))*1.10,N=(.56*R+.42*G+.02*B),S=.27;/* what is left of the paint's own colour */
   r=(N*(1-S)+R*S)*near*1.10+.0030;e=(N*(1-S)+G*S)*near*.37+.0020;b=(N*(1-S)+B*S)*near*.050+.0026}
  let m=k;if(F){const f=F*Math.pow(flashBeam221(u,v,A,spot?spot[0]:.505,spot?spot[1]:.55),.85);m=k*(1-Math.min(1,f*1.12))}
  r=R+(r-R)*m;e=G+(e-G)*m;b=B+(b-B)*m;
  if(mono){r=e=b=.30*r+.60*e+.10*b}
  d[o]=back[r>=1?4096:r*4096|0];d[o+1]=back[e>=1?4096:e*4096|0];d[o+2]=back[b>=1?4096:b*4096|0]}}
 g.putImageData(im,0,0)
}
function flashBeam221(u,v,wh=.46,cu=.505,cv=.55){
 // Measured off the owner's two reference photos: a round pool of light just below the middle, still bright a quarter of the
 // picture's long side out, and all but gone at half of it. wh: the picture's width over its height.
 const L=Math.max(1,wh),x=(u-cu)*wh/L,y=(v-cv)/L,r=Math.sqrt(x*x+y*y);
 return Math.exp(-Math.pow(r/.288,2.6))
}
function flashSpec221(u,v,aspect,ink,gloss,lum,delta,fine,angle){
 // Direct-camera return: tight, textured highlight in the ink footprint,
 // a fainter skirt, and only on sufficiently reflective deposited paint.
 const x=(u-.57+.10*Math.sin(angle))*aspect,y=v-.465,r=x*x+y*y*.82;
 const core=1/(1+Math.pow(r/.0021,2)),halo=1/(1+r/.009);
 const facet=Math.max(.12,Math.min(1.48,.53+delta*3.1+fine*.66));
 const body=ink*ink;
 return body*gloss*(.88*core+.17*halo)*facet*(1-.70*lum);
}
// One flash lights paint and wall alike. The street light drops away as the shutter
// shortens; what the flash adds depends on how pale the surface is and how far it
// is from the lamp. Nothing stays bright just because it is paint.
function flashDiffuse221(tone,power,beam,glass,ink,shade,gain,night,room=0,shadow=0){
 const L=light230(),q=tone<=0?0:tone>=1?1024:tone*1024,qi=q|0,t=L.fine[qi]+(L.fine[qi+1]-L.fine[qi])*(q-qi),amb=t*(1-power*(night?.97:.86+.115*power));
 // Behind a window there is only the dark shop, further from the flash; the tag's own shadow falls on it.
 const clear=glass?.05+room:1,back=ink+(1-ink)*clear*(1-shadow);
 const v=amb+power*gain*beam*back*t/Math.max(.4,shade);
 const o=Math.sqrt(v<=.70?v:.70+.30*(1-Math.exp(-(v-.70)/.30)))*2048,oi=o|0;
 return L.back[oi]+(L.back[oi+1]-L.back[oi])*(o-oi)
}
// A compact optical reflection. Both lobes fade smoothly towards the
// unlit ink. Coverage can soften a reflection, never brighten an edge.
function flashBlack224(u,v,aspect,ink,gloss,lum,fine,inner,angle){
 const dark=1-sm(clamp((lum-.16)/.23));
 if(dark<.001||ink<.53)return 0;
 const x=(u-.56+.10*Math.sin(angle))*aspect,y=v-.465;
 const r=(x+.17*y)**2+y*y*.82;
 if(r>=.035)return 0;
 const core=Math.exp(-r/.0028);
 const shoulder=Math.exp(-r/.0085)*sm(clamp(1-r/.035));
 const film=sm(clamp((ink-.51)/.45))*(.36+.64*inner);
 return Math.min(1.40,film*gloss*dark*(1.38*core+.25*shoulder)*(.93+.14*fine));
}
function flashReturn224(u,v,aspect,ink,sheen,lum,delta,fine,inner,angle){
 const strength=sm(clamp((.39-lum)/.23));
 const normal=.86*flashSpec221(u,v,aspect,ink,sheen,lum,delta,fine,angle);
 if(!strength)return normal;
 const black=flashBlack224(u,v,aspect,ink,sheen,lum,fine,inner,angle);
 return normal*(1-strength)+black*strength;
}
// Extract long, narrow lows between brighter paint on both sides. A speck or
// outside edge lacks a continuing low along the nib track. No new marks.
function flashTracks222(p,w,h,r){
 const Y=new Uint8Array(w*h),out=new Uint8Array(w*h),pad=5*r;
 for(let i=0,j=0;i<Y.length;i++,j+=4)Y[i]=(54*p[j]+183*p[j+1]+19*p[j+2]+128)>>8;
 const a=w*r,b=r,tracks=[[a,b],[b,a],[a+b,a-b],[a-b,a+b]];
 for(let y=pad;y<h-pad;y++)for(let x=pad,i=y*w+x;x<w-pad;x++,i++){
  const c=Y[i];if(c<128||c>251)continue;
  let best=0;
  for(let k=0;k<4;k++){
   const t=tracks[k][0], across=tracks[k][1]*2;
   let d=Math.min(Y[i-across],Y[i+across])-c;
   if(d<2)continue;
   const f=i+t*3,g=i-t*3;
   const d1=Math.min(Y[f-across],Y[f+across])-Y[f],d2=Math.min(Y[g-across],Y[g+across])-Y[g];
   if(d1<1||d2<1||d1+d2<4)continue;
   d=Math.min(d,(d1+d2)*.5);
   if(d>best)best=d;
  }
  out[i]=Math.min(52,best);
 }
 return out;
}
// THE FLASH IN THE WALL. A flash beside the lens is seen again wherever the surface
// faces the camera squarely. A smooth panel gives a burnt-out spot, a rougher one a
// wide sheen, and the grain breaks its edge into sparkle.
// Each wall: [roughness, strength, orange peel].
function flashWall225(id){
 return {plastic:[.054,1,.030],wplastic:[.060,.9,.022],reddoor:[.068,.62,.024],night:[.080,.46,.024],gbox:[.066,.75,.024],rbox:[.066,.75,.024],
  tile:[.036,.95,.012],stairs:[.130,.26,.030],passage:[.050,.80,.014],tunnel:[.030,.95,.012],tmap:[.017,1,.002],tube:[.058,.75,.018],unit:[.085,.55,.024],van:[.058,.85,.020],sticker:[.062,.70,.016],
  glass:[.017,1,.002],shop:[.017,1,.002],mirror:[.015,1,.001]}[id]||[.10,.35,.03]
}
// Where the camera sees its own flash. Turn away from the wall and the spot slides
// to the near side, then leaves the picture: that is how you dodge the glare.
function flashSpot225(theta,wide=1){return [.505+1.22*Math.tan(theta)/wide,.55]}
// Where he has dragged the flash to: a point of the finished picture, turned back into a point of the flat wall behind the perspective.
function flashPlace619(u,v,theta){const k=.42*Math.sin(theta),fit=1/(1+Math.abs(k)),x=u*2-1,sc=fit/(1+k*fit*x);return [(1+x*sc)/2,.5+(v-.5)*sc*Math.cos(theta)]}
function flashLobe225(dx,dy,nx,ny,a){const x=.40*dx-nx,y=.40*dy-ny,q=1+(x*x+y*y)/(a*a);return 1/(q*q)}
// THE TAG'S SHADOW BEHIND THE GLASS (the owner's flash photo of a shop window). The flash goes through the pane and lights the room, but not
// where the paint stops it: so the tag throws a dark copy of itself on whatever stands behind, pushed away from the flash.
// [how far it lands to the side, how far down, how much of the room the flash reaches, softness], in picture widths.
function glassRoom616(id){return {shop:[.062,.012,1.1,.0030],glass:[.050,.010,.95,.0030],reddoor:[.034,.008,.5,.0028],tmap:[.0055,.0022,0,.0011]}[id]||null}
// How much paint stands between the flash and each spot of the room: the ink mask, small and slightly soft.
function paintShade616(mask,sw,sh,soft,wide=0){
 const w=Math.max(2,Math.min(sw,Math.round(wide||Math.max(420,sw*.5)))),h=Math.max(2,Math.round(w*sh/sw)),m=new Float32Array(w*h),t=new Float32Array(w*h),kx=sw/w,ky=sh/h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=mask[(((y+.5)*ky|0)*sw+((x+.5)*kx|0))*4+3]/255;
 const q=Math.max(1,Math.round(soft*w));
 for(let pass=0;pass<2;pass++){
  for(let y=0;y<h;y++){let v=0;for(let k=-q;k<=q;k++)v+=m[y*w+Math.max(0,Math.min(w-1,k))];for(let x=0;x<w;x++){t[y*w+x]=v/(2*q+1);v+=m[y*w+Math.min(w-1,x+q+1)]-m[y*w+Math.max(0,x-q)]}}
  for(let x=0;x<w;x++){let v=0;for(let k=-q;k<=q;k++)v+=t[Math.max(0,Math.min(h-1,k))*w+x];for(let y=0;y<h;y++){m[y*w+x]=v/(2*q+1);v+=t[Math.min(h-1,y+q+1)*w+x]-t[Math.max(0,y-q)*w+x]}}
 }
 return {m,w,h}
}
// THE THROWAWAY-CAMERA LOOK of a flash photo (the owner's references): warm, burnt middle, green-black shadows, coarse grain. k: how much.
function flashFilm617(q,k,ink=0,pale=0){
 // Old film never prints black: the darks stop at a warm charcoal, the whites at warm cream, and colours fade a little (measured from the photos).
 // The photos lean green in the shadows; the owner does not want that, so red is never below green here, and dark edges keep the wall's own colour.
 const l=.3*q[0]+.59*q[1]+.11*q[2],F=[.113,.110,.092],T=[.985,.962,.920],M=[.014,-.001,-.009];
 for(let c=0;c<3;c++){
  let v=q[c]+(l-q[c])*k*(.13-.09*ink+.42*pale*(1-ink)/* a flash is daylight: white tiles lose the lamps' yellow */+.20*(1-.5*ink)*Math.pow(1-l,5));/* what the flash doesn't reach loses its own colour */
  v+=k*.14*4*v*(1-v)*(v-.42);
  v+=k*(F[c]+v*(T[c]-F[c])+M[c]*4*v*(1-v)-v);
  q[c]=v<0?0:v>1?1:v
 }
 return q
}
let grain617=null;
function filmGrain617(){
 if(grain617)return grain617;
 const n=256,a=new Float32Array(n*n),b=new Float32Array(n*n);let s=40961;for(let i=0;i<n*n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s/4294967296-.5}
 // silver clumps: a little wider than one dot
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const l=(x+n-1)%n,r=(x+1)%n,u=(y+n-1)%n*n,d=(y+1)%n*n;b[y*n+x]=1.5*(.34*a[y*n+x]+.17*(a[y*n+l]+a[y*n+r]+a[u+x]+a[d+x]))+.35*a[(y>>1)*n+(x>>1)]}
 return grain617=b
}
// WET PAINT CATCHES THE FLASH. Paint stands up from the wall like a low ridge, and each drip like a thread. A ridge shines only where its side
// leans back towards the flash, so the glint is a thin broken line down the near side. dx,dy: from the flash's own spot; gx,gy: the slope.
function wetGlint617(dx,dy,gx,gy,rough){
 const x=.17*dx+gx,y=.17*dy+gy,a=.040+.050*rough,q=1+(x*x+y*y)/(a*a),s=gx*gx+gy*gy;
 if(s<.0002)return 0;
 const f=-(gx*dx+gy*dy)/(Math.sqrt(s*(dx*dx+dy*dy))+1e-6);// 1: that side faces the flash square on, 0: edge on
 return f<=.1?0:Math.min(1,s*140)*Math.min(1,(f-.1)*1.9)/q
}
// WHAT ELSE IS IN THE PICTURE (819). The owner: "Flash should interact with materials in the frame for example reflect off the metal barrier and frame work". Things beside the wall
// throw the flash back by their own shape: a rounded rail or tube in one long line where it faces the camera, slats off their edges, a flat sheet in a soft patch, glass in a small hard burst, water in broken glints.
// r: [left, top, right, bottom, kind, how strong], in parts of the picture. dx, dy: from the flash's own spot. lum, fine: how light the photo is there, and its grain.
const POOL822=[.965,.945,.910,.875,.835,.770,.690,.590,.480,.390,.325,.280,.245,.215,.192,.172,.156,.142];
function pool822(q){const x=q*50,i=Math.min(16,x|0),f=Math.min(1,x-i);return POOL822[i]+(POOL822[i+1]-POOL822[i])*f}
// HIS PIECE IN HIS PHOTO (823). The owner put ours beside his flash photo: the piece was dim and its black outline had gone blue. How bright each thing is there, read off his photo every twentieth of the picture's length out from
// the burst. PAINT823: pale paint, against how it looks by day. STRIP823: clear strips and posts, seen from the side: dim right at the burst, brightest a third of the way out, still bright past the middle.
// REFLECTIVE LETTERING (830). The owner: "On the new motorway surface signs are the white text information is reflective". The white of a road sign sends light straight back to where it came from, so in a flash every letter and border
// lights up white, wherever the burst is, and hardly fades towards the ends. Paint over it stops that. v: how much of the spot is white sheeting, 0 to 255.
function retro830(v,ink,flash,u,y,hx,hy,w,h){if(!v)return 0;const L=Math.max(w,h),a=(u-hx)*w/L,b=(y-hy)*h/L;return Math.min(.97,v/255*Math.pow(flash,.7)*(.62+.36*Math.exp(-(a*a+b*b)/.10)))*Math.pow(1-ink,2)}
// HIS LIGHT, SPOT BY SPOT (828). He framed our Roadside photo like his own, so the two could be laid flat on the same wall and measured: how light the panels (p), the clear strips (s) and the barrier (r) are, every
// twentieth of the picture's length from the burst (along from -.10, down from -.25; the barrier in twelve lines from its top to its foot). The burst sits near one end in his photo: the short side is the one away from the middle.
const LIGHT828={p:[[28,31,32,34,36,36,35,35,34,34,34,34,34,34,39,38,40],[33,37,54,63,72,70,64,60,55,48,45,42,39,36,38,41,36],[43,61,107,114,120,110,92,82,73,62,56,48,43,38,39,36,36],[65,108,174,188,187,168,128,112,97,80,64,54,48,41,39,39,37],[94,178,231,232,212,191,141,122,105,84,64,56,49,42,41,39,37],[113,209,249,246,215,197,144,124,106,84,64,56,49,43,42,39,37],[80,156,225,224,156,183,138,120,104,83,64,56,49,42,42,39,37],[47,74,127,146,134,144,118,107,97,80,62,55,48,42,41,39,37],[35,38,57,70,79,105,98,95,91,77,61,54,48,42,41,39,37]],s:[[28,31,31,33,36,36,37,39,38,39,38,37,32,36,39,38,41],[30,30,38,41,48,107,151,158,154,138,123,95,41,64,39,40,35],[31,35,45,51,63,156,202,206,198,187,171,138,95,40,35,34,35],[34,37,70,80,83,123,228,231,226,218,214,182,130,45,35,36,35],[39,54,117,131,134,221,242,238,235,229,225,204,136,77,46,39,40],[51,92,193,185,147,236,245,245,242,237,233,204,121,69,47,40,40],[37,50,113,136,128,216,240,233,233,201,219,202,130,70,48,41,41],[33,37,52,77,86,155,218,212,204,192,190,103,75,50,44,40,40],[36,36,48,54,80,109,116,125,95,93,55,56,49,40,40,39,39]],r:[[51,56,88,119,166,170,173,160,160,114,60,37,41,34,34,34,35],[51,57,92,126,165,173,171,163,168,157,127,95,79,75,63,51,47],[106,118,175,210,207,208,208,201,190,169,143,107,83,75,60,52,47],[52,58,100,142,177,186,192,186,194,189,168,153,132,101,79,57,50],[53,59,100,141,170,178,181,180,174,166,153,125,95,74,60,52,47],[80,89,150,187,204,207,206,201,196,183,158,124,94,69,54,49,45],[115,128,190,207,211,210,209,205,203,192,176,159,128,91,69,58,52],[64,71,117,157,185,199,206,205,203,199,188,170,146,108,77,62,52],[60,66,108,150,179,193,200,199,192,186,177,157,132,103,81,63,52],[63,70,109,145,175,186,192,193,185,180,170,148,122,95,74,61,51],[60,67,109,157,186,197,203,198,196,187,177,151,120,96,73,60,51],[34,38,52,67,86,112,113,127,123,100,90,92,85,74,59,50,48]]},ROWS828=[-.25,-.20,-.15,-.10,-.05,0,.05,.10,.14];
function light828(T,X,row,hx){const n=T[0].length-1,j=Math.max(0,Math.min(T.length-1.001,row)),j0=j|0,g=j-j0,s=hx<=.5?1:-1,x=X*s,at=x=>{const o=Math.max(0,-.10-x),i=Math.max(0,Math.min(n-.001,(x+.10)*20)),i0=i|0,f=i-i0,a=T[j0],b=T[j0+1],v=(a[i0]*(1-f)+a[i0+1]*f)*(1-g)+(b[i0]*(1-f)+b[i0+1]*f)*g;return 34+(v-34)*Math.exp(-o/.05)},
 even=Math.max(0,1-Math.abs(.5-hx)*4.2)/* a burst in the middle lights both sides alike */;m=T===LIGHT828.r?.09*even:0,on=x=>{if(Math.abs(x)>=m)return at(x);const l=at(-m);return l+(at(m)-l)*(x+m)/(2*m)}/* no dark gap in the barrier right under the burst, and no step either: it runs from one side to the other (830) */,a=on(x),b=on(-x);return(T===LIGHT828.p?a+(b-a)*even*.42:a+(Math.max(a,b)-a)*even)/255}
function row828(d){let i=0;while(i<7&&d>ROWS828[i+1])i++;return i+(d-ROWS828[i])/(ROWS828[i+1]-ROWS828[i])}
const PAINT823=[1.35,1.33,1.31,1.29,1.26,1.23,1.16,1.03,.83,.65,.51,.40,.30,.21,.16,.13,.11,.10,.09,.08,.08],STRIP823=[.16,.22,.40,.66,.86,.93,.94,.93,.91,.88,.83,.78,.70,.54,.37,.25,.18,.14,.12,.10,.09];
function step823(T,q){const x=q*20,i=Math.min(T.length-2,x|0),f=Math.min(1,x-i);return T[i]+(T[i+1]-T[i])*f}
// DUST IN THE FLASH (822). The owner: "pick up dust speck reflecting off the flash in dusty spots like warehouse and water tunnels and culvert box". Dust hanging right in front of the lens lights up and is far out of
// focus: soft pale discs, most of them tiny, a few bigger and very faint, more of them near the flash. Never hard bright dots: those read as glitter.
function dust822(g,w,h,much,flash,seed,cu,cv){
 let q=(seed>>>0)||5171;const rn=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296},L=Math.max(w,h),n=Math.round(150*much);g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<n;i++){const near=rn()<.45,a=rn()*6.283,d=near?.42*Math.sqrt(rn()):0,x=near?cu*w+Math.cos(a)*d*L:rn()*w,y=near?cv*h+Math.sin(a)*d*L:rn()*h,k=rn(),big=k>.93,mid=!big&&k>.70,R=L*(big?.007+.009*rn():mid?.0028+.0030*rn():.0009+.0013*rn()),e=Math.hypot((x-cu*w)/L,(y-cv*h)/L),
   A=flash*(big?.045+.055*rn():mid?.09+.12*rn():.30+.42*rn())*(.42+.58*Math.exp(-Math.pow(e/.34,2))),sq=.82+.18*rn();
  g.save();g.translate(x,y);g.rotate(a);g.scale(1,sq);const o=g.createRadialGradient(0,0,0,0,0,R),c=v=>`rgba(255,246,228,${(A*v).toFixed(3)})`;
  if(big||mid){o.addColorStop(0,c(.72));o.addColorStop(.62,c(.78));o.addColorStop(.82,c(1));o.addColorStop(1,c(0))}else{o.addColorStop(0,c(1));o.addColorStop(.45,c(.6));o.addColorStop(1,c(0))}
  g.fillStyle=o;g.beginPath();g.arc(0,0,R,0,6.3);g.fill();g.restore()}
 g.restore()
}
function metal819(r,u,v,dx,dy,lum,delta,fine){
 const k=r[4],x=.40*dx,y=.40*dy,tx=(u-r[0])/(r[2]-r[0]),ty=(v-r[1])/(r[3]-r[1]),L=(a,b,ax,ay)=>{const q=1+(a*a)/(ax*ax)+(b*b)/(ay*ay);return 1/(q*q)},rub=Math.max(.35,1+fine*.022);
 const e=k==='b'?L(x,y-.46*Math.sin(ty*9.42+.35),.23,.075)+.30*L(x,y,.16,.30)+.30*L(x,y,.42,.60)/* galvanised steel glows a little all along */
  :k==='h'?L(x,y-(ty-.5)*1.7,.24,.11):k==='v'?L(x-(tx-.5)*1.7,y,.11,.24)+.24*L(x,y,.36,.60)
  :k==='r'?.62*L(x,y,.17,.24)+.38*L(x,y,.42,.42)/* a thin clear strip: light goes in and comes back a long way out */:k==='s'?L(x,y,.17,.26)*Math.max(0,Math.min(1.6,.35+fine*.075))
  :k==='g'?L(x,y,.020,.020)*1.3+.10*L(x,y,.07,.07):k==='w'?L(x,y,.13,.34)*Math.min(1,ty*6,(1-ty)*6)*Math.max(0,Math.min(1.7,(delta-.015)*11))
  :L(x+fine*.0012,y,.085,.085);
 return r[5]*e*(k==='g'||k==='w'?1:rub*(.50+.75*lum))
}
let peel225=null;
function flashPeel225(){
 if(peel225)return peel225;
 // A tileable field of soft dimples, stored as slopes.
 const n=128,H=new Float32Array(n*n);let s=77123;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 for(const [step,amp] of [[8,1],[4,.55]]){const m=n/step,G=Array.from({length:m*m},rnd);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/step,Y=y/step,i=X|0,j=Y|0,f=X-i,g=Y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),at=(a,b)=>G[(b%m)*m+a%m];
   H[y*n+x]+=amp*((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)}}
 const N=new Float32Array(n*n*2);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){N[(y*n+x)*2]=3.4*(H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n]);N[(y*n+x)*2+1]=3.4*(H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x])}
 return peel225=N
}
function camera159b(source,target,w,h,angle,flash,grain,scene){
 flash=Math.min(1,(flash||0)/.9);// the last tenth of the slider is full power
 target.width=w;target.height=h;
 const g=target.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingQuality='high';g.drawImage(source,0,0,w,h);
 const mono=!!scene?.mono166;
 const amount=scene?.sharp174??0,plain=!angle&&!flash&&!grain&&!mono;
 if(!amount&&plain)return;
 const im=g.getImageData(0,0,w,h),p=im.data;
 clarity174(p,w,h,amount,w/source.width);
 if(plain){g.putImageData(im,0,0);return}
 const src=angle?p.slice():p;
 let shade230v=1;
 const theta=angle*Math.PI/180,k=.42*Math.sin(theta),fit=1/(1+Math.abs(k)),cx=(w-1)/2,cy=(h-1)/2;
 // Use actual ink and glass coverage before applying the photo grade.
 const sw=source.width,sh=source.height,mask=scene?.mask;
 const panes=scene?.panes165||(scene?.pane164?[scene.pane164]:[]),relief=scene?.relief164;
 const rgb=new Float32Array(3),rough=scene?.flashRough221??.42;
 const inkGloss=flash&&scene?.inks?Object.keys(INK).map(ty=>INK[ty]?.chrome ? .99 : INK[ty]?.gloss ? .91 : DYEINK[ty] ? .67 : /oil|paint|fluid/.test(ty) ? .86 : .54):[];
 const aspect=w/h,trackStep=Math.max(1,Math.round((scene?.p||1)*w/sw*.60));
 let tracks=null;
 if(flash&&mask){
  const cached=scene.track222;
  if(cached?.source===source&&cached.w===w&&cached.h===h&&cached.amount===amount)tracks=cached.tracks;
  else {
   tracks=flashTracks222(src,w,h,trackStep);
   if(w*h<2100000)scene.track222={source,w,h,amount,tracks};
  }
 }
 // Meter broad neighbourhoods once per photo, away from the live canvas.
 let meter,mw,mh;
 if(flash){
  const thumb=document.createElement('canvas'),ratio=Math.min(1,104/Math.min(w,h));
  thumb.width=mw=Math.max(2,Math.round(w*ratio));thumb.height=mh=Math.max(2,Math.round(h*ratio));
  const m=thumb.getContext('2d');m.imageSmoothingQuality='high';m.drawImage(target,0,0,mw,mh);
  const a=m.getImageData(0,0,mw,mh).data;meter=new Float32Array(mw*mh);
  for(let j=0;j<meter.length;j++)meter[j]=(.28*a[j*4]+.62*a[j*4+1]+.1*a[j*4+2])/255;
  thumb.width=thumb.height=1
 }
 const wm=flash?wall188(scene||{}):null,mat225=flash?flashWall225(scene?.surf225):null,pane225=flash?flashWall225('glass'):null,allGlass225=mat225&&mat225[0]<.02,paper225=scene?.surf225==='tmap',/* a printed map sits right behind that glass and takes the light */peel=flash?flashPeel225():null,wide225=Math.max(1,w/h),at619=flash?scene?.spot619:null,[hx,hy]=!flash?[0,0]:at619?flashPlace619(at619[0],at619[1],theta):flashSpot225(theta,wide225),tall=wide225*sh/sw,/* a wide picture is measured by its height, so an iPad gets the same burst as a phone */px225=1/Math.max(.5,(scene?.p||1)*.46);
 // The camera meters the flash: a pale wall needs less of it than a dark one.
 let gain230=1.3,pale617=0;if(meter){let t=0;for(const v of meter)t+=v;pale617=flash*flash*Math.max(0,Math.min(1,(t/meter.length-.50)/.22));/* a white wall throws light back at itself, so its edges stay lighter */gain230=Math.max(.95,1.55-.75*t/meter.length)*(1+flash*flash*Math.max(.15,.95-1.25*t/meter.length))}
 const room616=flash&&mask?glassRoom616(scene?.surf225):null,cast616=room616?paintShade616(mask,sw,sh,room616[3]):null,offX=room616?(room616[0]-.10*Math.sin(theta)*room616[0]/.06)*Math.min(1,sh/sw*.75):0,offY=room616?room616[1]*sw/sh:0;
 const onPane617=scene?.surf225==='shop'||scene?.surf225==='glass',/* paint behind the window's frame is in the ink map but can't be seen */film617=flash?flash*flash:0,grit=film617?filmGrain617():null,gs=film617?Math.max(1,w/(scene?.night819?1250:760)):1,tri=[0,0,0],bump617=film617&&mask?paintShade616(mask,sw,sh,sw>sh?.0024:.0046,Math.min(sw,sw>sh?1320:900)):null;
 const things=flash&&scene?.near819||null,[bw,bh]=scene?.size819||[sw,sh]/* these two maps have the size of the whole picture, not of the preview */,keep819=things&&scene.keep?.length===bw*bh?scene.keep:null,cover819=things&&scene.cover819?.length===bw*bh?scene.cover819:null,far819=things?scene.far819||0:0,night819=things&&scene.night819?1:0,rough819=(night819?.50:.20)+1.1*(grain||0);if(night819)gain230*=.60;/* at night a smooth panel sends the light on, not back: away from the burst it goes dark (820, after the owner's own flash photo of the Roadside wall) *//* the grain of the film: a touch, and as much more as the Grain slider asks for */
 const sign830=flash&&scene?.sign830?.length===bw*bh?scene.sign830:null,at830=(u,v)=>Math.max(0,Math.min(bh-1,Math.round(v*(bh-1))))*bw+Math.max(0,Math.min(bw-1,Math.round(u*(bw-1))));
 let seed=384915;
 for(let x=0;x<w;x++){
  const u=x/cx-1,scale=fit/(1+k*fit*u),sx=cx*(1+u*scale),ix=Math.max(0,Math.min(w-2,Math.floor(sx))),fx=sx-ix;
  const syScale=scale*Math.cos(theta),col819=things&&things.filter(r=>sx/(w-1)>=r[0]&&sx/(w-1)<=r[2]);
  for(let y=0;y<h;y++){
   const sy=cy+(y-cy)*syScale,iy=Math.max(0,Math.min(h-2,Math.floor(sy))),fy=sy-iy,j=(iy*w+ix)*4,i=(y*w+x)*4;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=grain*((seed>>>24)+((seed>>>16)&255)-255)*.115;
   for(let c=0;c<3;c++){
    const a=j+c,b=a+w*4;
    const tone=angle?((1-fx)*src[a]+fx*src[a+4])*(1-fy)+((1-fx)*src[b]+fx*src[b+4])*fy:src[i+c];
    if(!flash&&!mono)p[i+c]=tone+noise;else rgb[c]=tone;
   }
   if(!flash&&!mono)continue;
   let ink=0,gloss=0,inner=0;
   if(flash&&mask){
    const ax=sx/(w-1)*(sw-1),ay=sy/(h-1)*(sh-1),mx=ax|0,my=ay|0;
    const q=(my*sw+mx)*4+3,r=mx<sw-1?4:0,t=my<sh-1?4*sw:0,dx=ax-mx,dy=ay-my;
    ink=((1-dy)*((1-dx)*mask[q]+dx*mask[q+r])+dy*((1-dx)*mask[q+t]+dx*mask[q+t+r]))/255;
    if(ink>.05&&scene?.inks){
     const ii=scene.inks[inkCell(ax/(scene.p||1),ay/(scene.p||1))]||0;
     gloss=inkGloss[ii-1]??.36;
     if(ink>.54&&Math.max(rgb[0],rgb[1],rgb[2])<125){
      const step=Math.max(1,Math.round((scene.p||1)*1.8));
      const l=Math.max(0,mx-step),r=Math.min(sw-1,mx+step),t=Math.max(0,my-step),b=Math.min(sh-1,my+step);
      inner=.5*ink+(mask[(my*sw+l)*4+3]+mask[(my*sw+r)*4+3]+
        mask[(t*sw+mx)*4+3]+mask[(b*sw+mx)*4+3])/2040;
     }
    }
   }
   const low=Math.min(rgb[0],rgb[1],rgb[2])/255;
   const lum=(rgb[0]*.28+rgb[1]*.62+rgb[2]*.10)/255;
   // A high minimum channel identifies white even in warm ambient light.
   const v=Math.max(0,Math.min(1,(low*.69+lum*.31-.34)/.43));
   const white=v*v*(3-2*v);
   // Retain the painted surface's high-frequency variation under bright whites.
   const u0=sx/(w-1),v0=sy/(h-1);
   let delta=0,detail=0;
   if(meter){
    const tx=u0*(mw-1),ty=v0*(mh-1),xx=Math.min(mw-2,tx|0),yy=Math.min(mh-2,ty|0),a=tx-xx,b=ty-yy,j=yy*mw+xx;
    const local=(1-b)*((1-a)*meter[j]+a*meter[j+1])+b*((1-a)*meter[j+mw]+a*meter[j+mw+1]);
    delta=lum-local;
    // Protect high contrast lettering and lift small reflections on metal.
    detail=flash*4*lum*(1-lum)*delta/(1+42*delta*delta)*(.12+.16*ink);
   }
   let glint=0,paneHere=false,wired225=false;
   if(flash)for(let pi=0;pi<panes.length;pi++){const pane=panes[pi];if(u0>pane[0]&&u0<pane[2]&&v0>pane[1]&&v0<pane[3]){
    paneHere=true;wired225=!!pane[8];
    if(ink>=.98||pane[6]===0||at619)continue;
    const dx=(u0-pane[4])*Math.max(1,sw/sh),dy=(v0-pane[5])*Math.max(1,sh/sw),r2=dx*dx+dy*dy;
    if(r2<.008){
     const upper=pane[7],wired=pane[8],axial=wired?(dx+.24*dy)**2*.82+dy*dy*1.36:r2;
     const scatter=wired?1-.15*Math.sin(289*(dx+dy))*Math.sin(274*(dx-dy)):1;
     const core=1/(1+Math.pow(axial/(upper?.000079:.000055),2));
     const halo=1/(1+axial/(upper?.00055:.00036));
     const feather=Math.min(1,160*Math.min(u0-pane[0],pane[2]-u0,v0-pane[1],pane[3]-v0));
     glint=Math.max(glint,flash*(1-ink)**2*feather*(1-r2/.008)*(.63*core+.12*halo)*(pane[6]??1)*scatter);
    }
   }}
   let beam=flash?Math.pow(flashBeam221(x/(w-1),y/(h-1),w/h,at619?at619[0]:.505,at619?at619[1]:.55),1-.5*pale617)*(far819&&v0<far819?.10+.90*Math.max(0,1-(far819-v0)*160):1)/* a flash doesn't reach the houses behind */:0;
   const L819=Math.max(w,h),q819=things?Math.hypot((u0-hx)*w/L819,(v0-hy)*h/L819):0;
   let thing=null;if(things)for(const r of col819)if(v0>=r[1]&&v0<=r[3])thing=r;
   const at819=keep819||cover819?Math.min(bh-1,Math.round(v0*(bh-1)))*bw+Math.min(bw-1,Math.round(u0*(bw-1))):0,leafy=cover819&&cover819[at819];if(leafy)thing=null;
   const bare819=thing||leafy||keep819&&keep819[at819]<118;/* not the wall: grass, road and trees have no shine */;if(night819){beam=Math.max(beam*(scene.ribbed819?.50+.50*ink:1),(far819&&v0<far819?.03:scene.ribbed819?.20+.30*ink:.46)*Math.exp(-Math.pow(q819/.55,2)));if(bare819&&!thing&&!leafy)beam*=1-.50*sm(clamp((v0-.68)/.14))}
   let shade616=0,lit616=0;
   if(cast616&&(paneHere||paper225)&&ink<.99){
    const X=(u0-offX)*(cast616.w-1),Y=(v0-offY)*(cast616.h-1);
    if(X>=0&&Y>=0&&X<cast616.w-1&&Y<cast616.h-1){const xi=X|0,yi=Y|0,a=X-xi,b=Y-yi,z=yi*cast616.w+xi,m=cast616.m;shade616=(1-b)*((1-a)*m[z]+a*m[z+1])+b*((1-a)*m[z+cast616.w]+a*m[z+cast616.w+1])}
    // Lamps and neon in the room make their own light: no shadow falls on those.
    const top=Math.max(rgb[0],rgb[1],rgb[2])/255,own=Math.max(0,Math.min(1,(top-.62)/.25));
    shade616=Math.min(1,shade616*1.15)*(1-own)*.97;lit616=room616[2]
   }
   if(wm&&!(y&3))shade230v=grid230(wm,wm.E,0,1,u0*(wm.w-1),v0*(wm.h-1));// changes too slowly to need every pixel
   const fine=flash&&ink>.05?((Math.imul((u0*sw)|0,1597334677)^Math.imul((v0*sh)|0,3812015801))>>>20)/4095:0;
   const texture=relief&&flash&&ink>.05?Math.min(1,Math.abs(relief.m[Math.round(v0*(relief.h-1))*relief.w+Math.round(u0*(relief.w-1))])):0;
   const sheen=gloss*(paneHere?1:1-.41*rough)*(1-.17*texture);
   const spec=flash&&gloss&&!things?flash*.40*flashReturn224(u0-hx+.565,v0-hy+.465,aspect,ink,sheen,lum,delta,fine,inner,0):0;
   let hot=0,strip819=0;
   if(flash){
    const dx=(u0-hx)*wide225,dy=(v0-hy)*tall,near=dx*dx+dy*dy;
    if(near<.55){
     const wx=u0*sw*px225,wy=v0*sh*px225,xi=Math.floor(wx),yi=Math.floor(wy),fa=wx-xi,fb=wy-yi,x0=xi&127,x1=(xi+1)&127,y0=(yi&127)*128,y1=((yi+1)&127)*128,
      soft=c=>(peel[(y0+x0)*2+c]*(1-fa)+peel[(y0+x1)*2+c]*fa)*(1-fb)+(peel[(y1+x0)*2+c]*(1-fa)+peel[(y1+x1)*2+c]*fa)*fb*(1-.55*film617);
     // Wired glass is cast, so it is lumpy: it gathers a broad, broken share of the
     // burst from the wall beside it. Flat window glass only mirrors the lamp itself.
     const clear=paneHere||allGlass225,m=bare819?[.22,.05,.02]:wired225?[.050,.80,.036]:paneHere&&!allGlass225?[.034,1,.006]:clear?pane225:mat225;
     const pl=night819?.07:things?.30:1;let nx=soft(0)*m[2]*pl,ny=soft(1)*m[2]*pl,smear=0;
     if(clear){
      // Clean glass gives a small hard burst. Old finger marks and wiping light up
      // faintly round it, in long slanting streaks.
      const q=((((wy*.22-wx*.13)|0)&127)*128+(((wx*.035)|0)&127))*2;
      smear=(.030+.05*Math.max(0,peel[q+1]+.25))/(1+near/.012)
     }else if(wm){
      const X=Math.max(1,Math.min(wm.w-2,(u0*wm.w)|0)),Y=Math.max(1,Math.min(wm.h-2,(v0*wm.h)|0)),z=Y*wm.w+X,F=wm.fine;
      const g8=(night819?.0004:.0011)*(things?1-.92*ink:1)/* a coat of paint has a face of its own: signwriting stood out of it like an embossed plate (848) */;nx+=(F[z+1]-F[z-1])*g8;ny+=(F[z+wm.w]-F[z-wm.w])*g8
     }
     const st819=scene?.ribbed819?2.1:1,X819=.40*dx-nx,Y819=(.40*dy-ny)/st819,Q819=X819*X819+Y819*Y819;
     const bare=night819&&!bare819?m[1]*(4.2/Math.pow(1+Q819/.00020,1.5)+1.05/Math.pow(1+Q819/.0019,1.5)+.13/(1+Q819/.010)):m[1]*flashLobe225(dx,dy,nx,ny,m[0]+(clear?0:.02*texture))*(wired225?Math.max(.22,Math.min(1.5,.80+delta*9)):1)+smear;/* the mesh inside still breaks it up */
     // Paint levels over the grain and shines as its own film.
     const coat=gloss?.72*gloss*flashLobe225(dx,dy,nx*.36+delta*.05,ny*.36+(things?0:(fine-.5)*.010),.040+.07*(1-gloss)):0;
     // There is one flash, so a pane next to the hot spot doesn't show a second.
     glint*=near<.012?0:near<.12?.55:.70;
     const fade=near>.40?(.55-near)/.15:1;
     hot=1-Math.exp(-4.2*flash*fade*(night819?.40:1)*(bare*(1-ink)+coat*ink*(night819?.55:1)));
    }
   }
   if(thing&&thing[4]==='r'&&night819){const X=.40*(u0-hx)*wide225,Y=.40*(v0-hy)*tall/2.1,Q=X*X+Y*Y,over=1/(1+Q/.0022);strip819=sm(clamp((over-.10)/.35))*(1-.7*ink);hot*=1-.86*strip819}
   if(thing){const dx=(u0-hx)*wide225,dy=(v0-hy)*tall,f=wm?wm.fine[Math.min(wm.h-1,(v0*wm.h)|0)*wm.w+Math.min(wm.w-1,(u0*wm.w)|0)]:0;hot=Math.max(hot,1-Math.exp(-3.4*flash*metal819(thing,u0,v0,dx,dy,lum,delta,f)*(1-.62*ink)*(1-strip819)))}
   let wet617=0;
   if(!things&&bump617&&ink>.35&&gloss&&(paneHere||!onPane617)){
    const X=Math.max(1,Math.min(bump617.w-2,u0*(bump617.w-1)+.5|0)),Y=Math.max(1,Math.min(bump617.h-2,v0*(bump617.h-1)+.5|0)),z=Y*bump617.w+X,m=bump617.m,dx=(u0-hx)*wide225,dy=(v0-hy)*tall,rr=dx*dx+dy*dy,
     gn=grit[((y/gs/1.7|0)&255)*256+((x/gs/1.7|0)&255)],px=x/gs/11,py=y/gs/11,ax=px|0,ay=py|0,fa=px-ax,fb=py-ay,G=(a,b)=>grit[((ay+b)&255)*256+((ax+a)&255)],patch=((G(0,0)*(1-fa)+G(1,0)*fa)*(1-fb)+(G(0,1)*(1-fa)+G(1,1)*fa)*fb)*3.2/* wet in some places, already level in others */,colour=Math.max(rgb[0],rgb[1],rgb[2])/255,body617=.42+.58*Math.min(1,colour*3);
    wet617=Math.min(.92,film617*gloss*ink*wetGlint617(dx,dy,(m[z-1]-m[z+1])*.9,(m[z-bump617.w]-m[z+bump617.w])*.9,.35+gn)*body617*Math.max(0,Math.min(1.6,.10+patch*1.5+gn*1.6))*2.6*Math.exp(-Math.pow(rr/.13,1.3))/* only the paint right by the flash: carried further it drew an edge round every letter and looked embossed */+film617*gloss*ink*Math.exp(-rr/.035)*Math.max(0,Math.min(1,(grit[((y/gs/1.25|0)&255)*256+((x/gs/1.25+60|0)&255)]-.10)*7))*.5/* close to the burst the skin of the paint sparkles */)
   }
   // Bare metal round the map's glass (the steel frame of the phone's portrait photo) throws the flash back in a tall soft streak.
   if(paper225&&film617&&h>w&&(u0<.071||u0>.927))hot=Math.max(hot,film617*1.05*Math.exp(-Math.pow(Math.abs(v0-hy)/.17,2))*Math.min(1,.45+1.6*lum));
   if(paper225&&film617&&h>w&&v0<.034)hot=Math.max(hot,film617*.8*Math.exp(-(((u0-hx)/.16)**2))*Math.min(1,.3+1.6*lum));
   // The burst also fogs the film round it: paint, map and wall all wash out towards warm white.
   let fog617=0;
   if(film617){const L=Math.max(w,h),fx=(u0-hx)*w/L,fy=(v0-hy)*h/L,q=Math.sqrt(fx*fx+fy*fy);fog617=film617*(night819?.26*Math.exp(-Math.pow(q/.030,1.3))+.06*Math.exp(-Math.pow(q/.12,1.6)):.62*Math.exp(-Math.pow(q/.062,1.5))+.24*Math.exp(-Math.pow(q/.17,2)))}
   let groove=0;
   if(tracks&&ink>.54&&white>.28&&low>.47){
    const row=iy*w+ix;
    const t=(1-fy)*((1-fx)*tracks[row]+fx*tracks[row+1])+fy*((1-fx)*tracks[row+w]+fx*tracks[row+w+1]);
    // Preserve the difference after the flash shoulder, not before it.
    groove=flash*ink*ink*white*Math.min(.235,t*.0145)*(.68+.32*beam);
   }
   if(mono&&!night819){
    // Panchromatic channel mix with a gentle yellow-filter bias.
    const base=(.325*rgb[0]+.585*rgb[1]+.09*rgb[2])/255;
    const lit=flash?flashDiffuse221(base,flash,beam,paneHere&&!paper225,ink,shade230v,gain230,false,lit616,shade616*flash)+detail*.4:base;
    const exp=Math.max(0,Math.min(1,lit+(1-lit)*Math.min(.985,1-(1-Math.min(.96,glint+spec))*(1-hot))-groove));
    const mid=4*exp*(1-exp);
    const tone=exp+(.105+.105*flash)*mid*(exp-.5);
    const grey=255*(1-(1-Math.min(1,tone+wet617*(1-tone)))*(1-fog617))+noise*(.22+.78*mid)+(grit?film617*rough819*grit[((y/gs|0)&255)*256+((x/gs|0)&255)]*62*(.35+.65*mid):0);
    p[i]=p[i+1]=p[i+2]=grey;
    if(sign830){const z=retro830(sign830[at830(u0,v0)],ink,flash,u0,v0,hx,hy,w,h);p[i]=p[i+1]=p[i+2]=grey+(252-grey)*z}
    continue
   }
   for(let c=0;c<3;c++){
    const tone=rgb[c]/255;
    const lit=flash?flashDiffuse221(tone,flash,beam,paneHere&&!paper225,ink,shade230v,gain230,false,lit616,shade616*flash)+detail*.4:tone;
    const specTint=c===0?.97:c===1?.99:1;
    p[i+c]=255*(lit+(1-lit)*Math.min(.99,1-(1-Math.min(.96,(glint+spec)*specTint))*(1-hot*(c===0?.985:1)))-groove)+noise*(1-.35*flash*white*ink);
   }
   if(film617){
    for(let c=0;c<3;c++){let v=p[i+c]/255;v+=(1-v)*wet617;tri[c]=v+(1-v)*fog617*(1-(things?.72:.42)*ink)/* in his flash photo of a black throw-up the black stays black right beside the glare (848) */*(c===2?.93:1)}
    if(ink>.4&&!things/* spray paint is not see-through: this turned a navy black outline blue (823) */){// See-through ink: the flash goes in, off the wall and back out, so dark dye shows its colour again. Black has none to show.
     const mx=Math.max(tri[0],tri[1],tri[2]),mn=Math.min(tri[0],tri[1],tri[2]),tint=Math.max(0,Math.min(1,((mx-mn)/(mx+.02)-.18)/.30));
     if(tint>0&&mx<.6){const b=1+film617*ink*tint*1.0*(1-mx/.6);tri[0]*=b;tri[1]*=b*(1-.12*tint);tri[2]*=b*(1-.12*tint)}
    }
    flashFilm617(tri,film617,ink,pale617);
    if(night819){const g=.30*tri[0]+.59*tri[1]+.11*tri[2],k=film617*(1-ink)*(scene.ribbed819?bare819?.38:.72:.12)/* only the bluish panels go grey: a pink shop stays pink */;tri[0]+=(g*1.02-tri[0])*k;tri[1]+=(g-tri[1])*k;tri[2]+=(g*.93-tri[2])*k;if(strip819)for(let c=0;c<3;c++)tri[c]*=1-.62*strip819*film617}
    /* THE POOL (822), measured in the owner's photo: near white in the middle, half gone by a sixth of the picture, dark by a quarter. The panels of the Roadside wall follow his numbers; other walls the same shape, softer. A piece keeps more light, so it reads to its far end */
    if(night819){const Y=(v0-hy)*h/L819,X0=(u0-hx)*w/L819,X=scene.ribbed819?X0-.075*Math.max(-1,Math.min(1,(.5-hx)*3))*Math.min(1,(X0*X0+Y*Y)/.024)/* the wide part of the pool lies a little towards the middle of the picture */:X0,Q=scene.ribbed819?Math.sqrt(X*X*(.92+(X>0?-1:1)*Math.max(-.40,Math.min(.40,(.5-hx)*1.2)))*(X>0===hx<.5?1:1.35)+Y*Y*.84)/* taller than wide, and further along the side the piece is on */:Math.sqrt(X*X+Y*Y);if(scene.ribbed819&&!bare819){const g=pool822(Q)*(1+((X0>0)===(hx<.5)?.20*Math.min(1,Q/.12):0))*(1+Math.max(-.25,Math.min(.25,delta*.9))),k=film617*(1-ink)*(1-.80*strip819);tri[0]+=(Math.min(1,g*1.01)-tri[0])*k;tri[1]+=(g*.975-tri[1])*k;tri[2]+=(g*.905-tri[2])*k}
     const c8=scene.ribbed819,long8=thing&&thing[4]!=='w'&&thing[4]!=='g',a8=long8?.62:c8&&!bare819?1:c8?.44:.38,f8=ink*(.42+.58*Math.exp(-Math.pow(Q/.70,2)))+(1-ink)*(a8+(1-a8)*Math.exp(-Math.pow(Q/(long8?.52:.23),1.7))),m8=1-film617*(1-f8);tri[0]*=m8;tri[1]*=m8;tri[2]*=m8}
    /* at night there is nothing but the flash: the corners fall away into the dark (819) */if(things){const L=Math.max(w,h),q=Math.hypot((u0-hx)*w/L,(v0-hy)*h/L),f=1-film617*(night819?.90*sm(clamp((q-.30)/.55)):.34*sm(clamp((q-.26)/.40)));tri[0]*=f;tri[1]*=f;tri[2]*=f;if(night819){/* film never prints pure black: warm in the darks, cream in the lights, red never below green */const z=film617*(1-f)*.45;tri[0]=tri[0]*(1+.05*film617*(1-Math.min(1,tri[0])))+.098*z;tri[1]=tri[1]*(1-.01*film617)+.092*z;tri[2]=tri[2]*(1-.09*film617*(1-Math.min(1,tri[1])))+.050*z}}
    if(night819){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819,q=Math.sqrt(X*X+Y*Y*.64),lit828=scene.ribbed819?light828(LIGHT828.s,X,row828(Y),hx):0;
     const edge828=thing&&thing[4]==='r'?1-Math.pow(Math.abs((u0-thing[0])/(thing[2]-thing[0])*2-1),2)*.75:1;/* a strip is thin and soft at its sides */
     if(ink>.02){/* the piece itself: its own colour in the light of the flash, blacks staying black */
      /* the colour of flash on film (824), his own piece against his photo: a pale fill goes warm grey, teal goes a soft green, navy goes black. Real blues, reds and pinks keep their colour */
      const a0=rgb[0]/255,b0=rgb[1]/255,d0=rgb[2]/255,cy=Math.max(0,Math.min(b0,d0)-a0)*(1-clamp((d0-b0-.03)/.10))/* teal only: a sky blue stays blue */,a=a0+.20*cy,b=b0-.20*cy,d=d0-.44*cy,own=[a,b,d],mx=Math.max(a,b,d),plain=1-sm(clamp(((mx-Math.min(a,b,d))/(mx+.01)-.08)/.24)),haze827=d>=mx-.02&&d>a?.88*(1-sm(clamp(((mx-Math.min(a,b,d))/(mx+.01)-.34)/.26)))*(1-sm(clamp((mx-.74)/.12))):0/* a mist of navy over a pale fill is grey in his photo, not blue; a real pale or strong blue keeps its colour (827) */,y=.3*a+.59*b+.11*d,e=step823(PAINT823,q)*(scene.ribbed819?1-.28*sm(clamp((Y-.04)/.08)):1-.54*sm(clamp((q-.16)/.45)))/* the other walls go dark sooner, and the piece with them, or it looks lit from inside */,dark=1-sm(clamp((y-.10)/.22)),far=1-Math.exp(-Math.pow(q/.50,3)),g=.18+.55*dark+.30*(1-dark)*far;
      for(let c=0;c<3;c++){let t=own[c];t=(t+(y-t)*Math.min(.96,Math.max(g+.28*dark,.92*plain,haze827)))*e*(c===0?1.025:c===1?.985:.895);t=t>.80?.80+.17*(1-Math.exp(-(t-.80)/.17)):t;t*=1-.45*dark;
       if(scene.ribbed819&&thing&&(thing[4]==='r'||thing[4]==='v'))t+=(lit828*(c===0?1.02:c===1?.985:.92)-t)*(thing[4]==='r'?.86*edge828:.40)*(1-.55*dark);/* the strips still catch the light through the paint */
       tri[c]+=(t-tri[c])*Math.min(1,film617*1.5)*ink}}}
    if(night819){/* the lens itself lets less light into the corners of the frame, wherever the burst is (825) */const X=(x/(w-1)-.5)*w,Y=(y/(h-1)-.5)*h,f=1-film617*(scene.ribbed819?.5:.74)*(1-.85*Math.exp(-Math.pow(q819/.20,2)))/* not at the burst itself */*sm(clamp((Math.sqrt((X*X+Y*Y)/(w*w+h*h))*2-.42)/.56));tri[0]*=f;tri[1]*=f;tri[2]*=f}
    if(night819){/* the black of film, everywhere: his corners are 36, 35, 16 */const b=film617*Math.max(0,1-(.3*tri[0]+.59*tri[1]+.11*tri[2])*2.6);tri[0]+=.066*b;tri[1]+=.064*b;tri[2]+=.030*b;tri[2]*=1-.18*b}
    /* the glare of the flash itself lies over everything, strips, posts and paint: white in the middle, gone a hand's width out */if(night819){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819/(scene.ribbed819?1.7:1.1),q=Math.sqrt(X*X+Y*Y),G=film617*(scene.ribbed819&&!ink?.55:1)*Math.min(1,.80*Math.exp(-Math.pow(q/.016,1.5))+.30*Math.exp(-Math.pow(q/.050,1.6))+.07*Math.exp(-Math.pow(q/.12,1.5)))*(1-.35*ink);tri[0]+=(1-tri[0])*G;tri[1]+=(.975-tri[1])*G*(tri[1]<.975?1:0);tri[2]+=(.94-tri[2])*G*(tri[2]<.94?1:0)}
    if(night819&&scene.ribbed819&&ink<.99&&!leafy){const X=(u0-hx)*w/L819,Y=(v0-hy)*h/L819,k0=thing?thing[4]:'';let e=0,red=1,grn=1,blu=1;
     const r8=k0==='b'?0:row828(Y);
     if(k0==='b')e=light828(LIGHT828.r,X,((v0-thing[1])/(thing[3]-thing[1])-.04)/.92*11,hx)*Math.exp(-Math.pow(Math.max(0,Math.abs(v0-hy)-.36)/.25,2))*Math.max(.8,Math.min(1.12,1+delta*.6));
     else if(!thing&&bare819&&v0>.66){/* soil and road */const road=sm(clamp((v0-.835)/.03)),c0=hx+(.5-hx)*.70,D=(u0-c0-.03)*w/L819,G=.13+.33*Math.exp(-Math.pow(D/.36,2));for(let c=0;c<3;c++){const a=rgb[c]/255,t=.035+(road?a*G*(c===0?1.05:c===1?.93:.58)*(1-.35*sm(clamp((v0-.89)/.11))):Math.pow(a,1.05)*G*1.05*(c===0?1.05:c===1?.93:.55)*(1+.8*delta));tri[c]+=(t-tri[c])*film617*(1-ink)}}
     else if(!thing&&(v0<far819||bare819)){}
     else{e=light828(LIGHT828.p,X,r8,hx);if(k0==='r')e+=(light828(LIGHT828.s,X,r8,hx)-e)*1.05*(1-.42*Math.pow((u0-thing[0])/(thing[2]-thing[0])*2-1,2));else if(k0==='v'){if(v0<.70)e=Math.max(e*.95,light828(LIGHT828.s,X,r8,hx)*.95)*(.86+.22*lum);else e=.62*Math.exp(-Math.pow((u0-hx-(.5-hx)*.70)*w/L819/.36,2))+.10}else e*=1+Math.max(-.10,Math.min(.10,delta*.5+.05*grit[((y/gs/3|0)&255)*256+((x/gs/3|0)&255)]))}
     if(e){const m=sm(clamp((e-.14)/.62));red=.99+.06*m;grn=1.006-.026*m;blu=.92-.42*Math.exp(-Math.max(0,e-.145)/.085)/* his darks lean towards olive, his lights are cream */;tri[0]+=(e*red-tri[0])*film617*(1-ink);tri[1]+=(e*grn-tri[1])*film617*(1-ink);tri[2]+=(e*blu-tri[2])*film617*(1-ink)}
     {const X=(x/(w-1)-.5)*w,Y=(y/(h-1)-.5)*h,f=1-film617*(1-ink)*.62*(1-.85*Math.exp(-Math.pow(q819/.25,2)))*sm(clamp((Math.sqrt((X*X+Y*Y)/(w*w+h*h))*2-.50)/.50));tri[0]=Math.max(.075,tri[0]*f);tri[1]=Math.max(.072,tri[1]*f);tri[2]=Math.max(.034,tri[2]*f)}/* and the corners of the frame stay dark (825) */}
    const l=.3*tri[0]+.59*tri[1]+.11*tri[2],gn=film617*rough819*(.30+.70*4*l*(1-l)),A=((y/gs|0)&255)*256,B=(x/gs|0)&255,n0=grit[A+B],n1=grit[(((y/gs|0)+91)&255)*256+((B+37)&255)];
    p[i]=255*tri[0]+gn*(40*n0+13*n1);p[i+1]=255*tri[1]+gn*43*n0;p[i+2]=255*tri[2]+gn*(38*n0-15*n1);if(mono)p[i]=p[i+1]=p[i+2]=.325*p[i]+.585*p[i+1]+.09*p[i+2]
   }
   if(sign830){const z=retro830(sign830[at830(u0,v0)],ink,flash,u0,v0,hx,hy,w,h);p[i]+=(253-p[i])*z;p[i+1]+=(253-p[i+1])*z;p[i+2]+=(250-p[i+2])*z}
  }
 }
 g.putImageData(im,0,0);
 if(flash){
  // Optical scatter follows only bright contours. Keep it narrow on thin drips.
  const scale=Math.min(1,440/Math.min(w,h)),small=document.createElement('canvas');
  small.width=Math.max(1,Math.round(w*scale));small.height=Math.max(1,Math.round(h*scale));
  const m=small.getContext('2d',{willReadFrequently:true});
  m.drawImage(target,0,0,small.width,small.height);
  const glow=m.getImageData(0,0,small.width,small.height),a=glow.data;
  for(let i=0;i<a.length;i+=4){
   const t=Math.max(0,(Math.min(a[i],a[i+1],a[i+2])-218)/37);
   a[i]=255*t*t;a[i+1]=mono?a[i]:246*t*t;a[i+2]=mono?a[i]:231*t*t;
  }
  m.putImageData(glow,0,0);
  const blur=document.createElement('canvas');
  blur.width=Math.max(1,Math.round(small.width/5));blur.height=Math.max(1,Math.round(small.height/5));
  const z=blur.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(small,0,0,blur.width,blur.height);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=.17*flash;g.drawImage(blur,0,0,w,h);g.restore();
  small.width=blur.width=1;
  // The Dust slider (826): 30 is the dust a place has by itself (more in the Warehouse and the tunnels), 0 is a clean photo, and past 30 it hangs in the air anywhere.
  const dust826=scene?.dust826??1,extra826=Math.max(0,dust826-1),air826=(scene?.dusty822||0)*dust826+1.05*extra826,glow826=flash*flash+(flash-flash*flash)*Math.min(1,extra826);
  if(air826>.02)dust822(g,w,h,air826,glow826,(scene.seed||1)^0x5bd1,at619?at619[0]:.505,at619?at619[1]:.55);
  // Dust and hairs on the print: a handful, always small.
  const night823=scene?.night819?1:0,F=glow826*(night823?.95:.6);let q=(scene?.seed>>>0)||7301;const rn=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296};
  if(dust826>.02&&F>(extra826?.03:.2)){
   const U=Math.min(w,h)/600;g.save();g.lineCap='round';
   for(let k=0;k<Math.round((night823?46:22)*dust826);k++){g.fillStyle=`rgba(255,248,228,${(F*(.35+.5*rn())).toFixed(2)})`;g.beginPath();g.ellipse(rn()*w,rn()*h,U*(.5+1.1*rn()*rn()),U*(.4+.7*rn()),rn()*3,0,6.3);g.fill()}
   q=((scene?.seed>>>0)||7301)^0x2f6e;for(let k=0;k<Math.round(5*Math.min(2,dust826));k++){const x=rn()*w,y=rn()*h,a=rn()*6.3,L=U*(8+34*rn()*rn());g.strokeStyle=`rgba(255,246,222,${(F*(.18+.32*rn())).toFixed(2)})`;g.lineWidth=U*(.5+.5*rn());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*L*.5+U*6*(rn()-.5),y+Math.sin(a)*L*.5+U*6*(rn()-.5),x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()}
   g.restore()
  }
 }
}
// CROP, ZOOM AND TONE (851), the owner: "Need other features adding to photo studio like zooming in and cropping". The camera always makes the whole photo; the crop is cut out of the finished one, so pinching redraws at once and the camera only works again when the fingers rest.
// c: z zoom (1 to 4), x and y the middle (0 to 1 of the whole photo), rot degrees, ar the shape (0: the photo's own). Never shows past an edge.
const cropNew851=()=>({z:1,x:.5,y:.5,rot:0,ar:0});
const cropOn851=c=>!!c&&(c.z>1.001||c.ar>0||Math.abs(c.rot)>.05);
function cropBox851(w,h,c){
 let cw=w,ch=h;if(c.ar>0){if(w/h>c.ar)cw=h*c.ar;else ch=w/c.ar}
 const a=c.rot*Math.PI/180,co=Math.cos(a),si=Math.abs(Math.sin(a)),k=Math.min(1,w/(cw*co+ch*si),h/(cw*si+ch*co))/c.z;cw*=k;ch*=k;
 const bx=(cw*co+ch*si)/2,by=(cw*si+ch*co)/2;c.x=Math.min(1-bx/w,Math.max(bx/w,c.x));c.y=Math.min(1-by/h,Math.max(by/h,c.y));if(bx*2>w-.01)c.x=.5;if(by*2>h-.01)c.y=.5;
 return{cw,ch,a,cx:c.x*w,cy:c.y*h}}
const cropSize851=(w,h,c)=>{if(!cropOn851(c))return[w,h];const b=cropBox851(w,h,c);return[Math.max(1,Math.round(b.cw)),Math.max(1,Math.round(b.ch))]};
/* a small piece of a photo is made finer before it is cut, so a close crop still saves at a decent size */
const cropFiner851=(w,h,c)=>{if(!cropOn851(c))return 1;const [a,b]=cropSize851(w,h,c);return Math.max(1,Math.min(1800/Math.max(a,b),4096/Math.max(w,h),Math.sqrt(12000000/(w*h))))};
function cropTo851(full,target,c){const [w,h]=cropSize851(full.width,full.height,c),x=(target.width=w,target.height=h,target.getContext('2d'));x.imageSmoothingQuality='high';if(!cropOn851(c)){x.drawImage(full,0,0);return}
 const b=cropBox851(full.width,full.height,c);x.translate(w/2,h/2);x.rotate(b.a);x.translate(-b.cx,-b.cy);x.drawImage(full,0,0)}
/* a spot of the cropped photo, as a spot of the whole one */
function cropPoint851(w,h,c,[u,v]){if(!cropOn851(c))return[u,v];const b=cropBox851(w,h,c),X=(u-.5)*b.cw,Y=(v-.5)*b.ch,co=Math.cos(b.a),si=Math.sin(b.a);return[(b.cx+X*co+Y*si)/w,(b.cy-X*si+Y*co)/h]}
/* brightness, contrast and warmth, each -50 to 50. Bends towards the ends instead of cutting them off */
function tone851(target,b,c,t){if(!b&&!c&&!t)return;const w=target.width,h=target.height,x=target.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,w,h),d=im.data,L=[1,.12,-1].map(k=>{const q=new Uint8ClampedArray(256);for(let i=0;i<256;i++){let v=Math.pow(i/255,Math.pow(2,-b/62));const s=v*v*(3-2*v);v=c>=0?v+(s-v)*c/42:.5+(v-.5)*(1+c/95);v*=1+k*t*.0034;q[i]=v*255+.5}return q});
 for(let i=0;i<d.length;i+=4){d[i]=L[0][d[i]];d[i+1]=L[1][d[i+1]];d[i+2]=L[2][d[i+2]]}x.putImageData(im,0,0)}
/* fingers on the photo: two pinch and move it, one moves it once there is something to move. o: get() the session, may() whether cropping is on offer, busy() whether one finger belongs to the flash, draw(), rest() */
function cropHand851(shot,o){const P=new Map;let G=null,block=false,wheel=0;
 const state=()=>{const s=o.get(),F=s?.full851;return s&&F&&F.width>1&&o.may()?s:null};
 const place=(s,e)=>{const r=shot.getBoundingClientRect(),k=Math.min(r.width/shot.width,r.height/shot.height);return[(e.clientX-r.left-(r.width-shot.width*k)/2)/(shot.width*k),(e.clientY-r.top-(r.height-shot.height*k)/2)/(shot.height*k)]};
 const mid=()=>{const p=[...P.values()];return p.length>1?{clientX:(p[0].x+p[1].x)/2,clientY:(p[0].y+p[1].y)/2,d:Math.max(20,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y))}:{clientX:p[0].x,clientY:p[0].y,d:0}};
 /* keep the same spot of the wall under the fingers */
 const hold=(s,spot,e)=>{const F=s.full851,c=s.crop851;c.x=c.y=.5;for(let i=0;i<2;i++){cropTo851(F,shot,c);const n=cropPoint851(F.width,F.height,c,place(s,e));c.x+=spot[0]-n[0];c.y+=spot[1]-n[1]}o.draw()};
 const spotAt=(s,e)=>cropPoint851(s.full851.width,s.full851.height,s.crop851,place(s,e));
 const grab=s=>{const m=mid();G={n:P.size,z:s.crop851.z,d:m.d,spot:spotAt(s,m),x:m.clientX,y:m.clientY,live:P.size>1}};
 shot.addEventListener('pointerdown',e=>{const s=state();if(!s||e.pointerType==='mouse'&&e.button)return;if(!P.size)block=false;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size>2)return;if(P.size===2||!o.busy()&&cropOn851(s.crop851)){grab(s);try{shot.setPointerCapture(e.pointerId)}catch(_){}if(P.size===2){block=true;e.stopImmediatePropagation()}}});
 shot.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;const s=state();if(!G||!s)return;const m=mid();if(!G.live&&Math.hypot(m.clientX-G.x,m.clientY-G.y)<8)return;G.live=block=true;e.stopImmediatePropagation();if(G.n>1&&m.d)s.crop851.z=Math.min(4,Math.max(1,G.z*m.d/G.d));hold(s,G.spot,m)});
 const up=e=>{if(!P.delete(e.pointerId))return;const s=state(),was=G?.live;G=null;if(s&&P.size&&was)grab(s);else if(was&&s)o.rest()};shot.addEventListener('pointerup',up);shot.addEventListener('pointercancel',up);
 shot.addEventListener('click',e=>{if(block){block=false;e.stopImmediatePropagation()}});
 shot.addEventListener('wheel',e=>{const s=state();if(!s)return;e.preventDefault();const spot=spotAt(s,e);s.crop851.z=Math.min(4,Math.max(1,s.crop851.z*Math.exp(-e.deltaY*.0016)));hold(s,spot,e);clearTimeout(wheel);wheel=setTimeout(o.rest,260)},{passive:false});
 return{drop(){P.clear();G=null;block=false}}}
/* WORK ON THE PHOTO ITSELF (914), the owner: "We could make the photo studio layout more interactive". One finger sliding left or right over the photo turns the tool in hand, with Flash in hand it carries the burst (a ring shows where it is) and switches it on if it was off, and holding still shows the picture without any of it. Two fingers still pinch (851), a tap still hides the controls. Listens before the flash's own drag and the tap.
   o: get() the session, may() false in Video, tool() the tool in hand, input(tool) its slider, spot() where the burst is, place(e) carry it there, look(on) the untouched picture, rest() the finger is up */
const HINT914={flash:'Drag the flash. Hold the photo to see it without.',crop:'Pinch to zoom, one finger moves it.',age:'Slide across the photo to go through the years.'};
function photoHand914(shot,stage,o){const ring=document.createElement('div'),say=document.createElement('div'),told=new Set;ring.className='ring914';ring.hidden=true;ring.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 6 13h5l-1 8 7-10h-5z"/></svg>';say.className='say914';say.setAttribute('aria-hidden','true');stage.append(ring,say);
 let g=null,stop=false,looking=false,wait=0,gone=0;
 const tell=(t,ms)=>{say.textContent=t;say.classList.add('on');clearTimeout(gone);gone=setTimeout(()=>say.classList.remove('on'),ms)},hint=()=>{const t=o.tool(),k=HINT914[t]?t:'any';if(!o.get()||!o.may()||told.has(k))return;told.add(k);tell(HINT914[t]||'Slide across the photo to change it. Hold it to see it without.',3600)};
 const box=()=>{const r=shot.getBoundingClientRect(),q=stage.getBoundingClientRect(),k=Math.min(r.width/shot.width,r.height/shot.height),w=shot.width*k,h=shot.height*k;return{x:r.left-q.left+(r.width-w)/2,y:r.top-q.top+(r.height-h)/2,w,h}};
 const show=()=>{const s=o.get(),i=s&&o.tool()==='flash'&&o.input('flash');if(!i||+i.value<5||looking){ring.hidden=true;return}const p=o.spot(),b=box();if(!p||p[0]<0||p[0]>1||p[1]<0||p[1]>1){ring.hidden=true;return}ring.hidden=false;ring.style.transform=`translate(${(b.x+p[0]*b.w).toFixed(1)}px,${(b.y+p[1]*b.h).toFixed(1)}px)`};
 const drop=()=>{clearTimeout(wait);g=null;ring.classList.remove('held');if(looking){looking=false;say.classList.remove('on');o.look(false);show()}};
 shot.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(g||e.isPrimary===false){drop();return}stop=false;if(!o.get()||!o.may())return;const t=o.tool(),i=t==='crop'?null:o.input(t);g={id:e.pointerId,x:e.clientX,y:e.clientY,t,i,v:i?+i.value:0,on:false,off:t==='flash'&&+i.value<5};
  wait=setTimeout(()=>{if(!g||g.on||!o.get())return;looking=stop=true;ring.hidden=true;o.look(true);tell('Before',6e4)},430)});
 shot.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;if(looking){e.stopImmediatePropagation();return}const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.hypot(dx,dy)<8)return;clearTimeout(wait);g.on=true;if(g.t==='flash')ring.classList.add('held');g.up=Math.abs(dy)>Math.abs(dx)*1.3}
  if(g.t==='flash'){if(g.off){g.i.value='70';g.i.dispatchEvent(new Event('input',{bubbles:true}));stop=true;o.place(e)}return}
  if(!g.i||g.i.disabled)return;stop=true;e.stopImmediatePropagation();if(g.up)return;const lo=+g.i.min,hi=+g.i.max,v=Math.round(Math.min(hi,Math.max(lo,g.v+dx/Math.max(200,box().w*.85)*(hi-lo))));if(+g.i.value!==v){g.i.value=String(v);g.i.dispatchEvent(new Event('input',{bubbles:true}))}
  const l=g.i.closest('label'),n=l?.querySelector('output')?.textContent||String(v);tell((l?l.firstChild.textContent.trim()+'  ':'')+n,900)});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const r=g.on&&(g.t!=='flash'||g.off);drop();if(r)o.rest()};shot.addEventListener('pointerup',up);shot.addEventListener('pointercancel',up);
 shot.addEventListener('click',e=>{if(stop){stop=false;e.stopImmediatePropagation()}});stage.addEventListener('contextmenu',e=>e.preventDefault());
 try{new ResizeObserver(show).observe(stage)}catch(_){}
 return{show,hint,get looking(){return looking},drop(){drop();ring.hidden=true;say.classList.remove('on')}}}
/* the two kinds of flash (915): the throwaway camera of 617, or Night flick with its three sliders, Flash, Street light and Film grain. Going back puts the sliders where they were */
function flickPick915(row,panel,o){const [a,b]=row.children;let was=null;const show=()=>{const on=!!o.get()?.flickOn915;a.setAttribute('aria-pressed',String(!on));b.setAttribute('aria-pressed',String(on));panel.classList.toggle('flick915',on)},
 set=on=>{const s=o.get();if(!s||!!s.flickOn915===on)return;const I=[o.flash,o.street,o.gold,o.grain];s.flickOn915=on;if(on){was=I.map(i=>i.value);if(+o.flash.value<5)o.flash.value='70';o.street.value='30';o.gold.value='0';o.grain.value='45'}else if(was){I.forEach((i,k)=>{if(i!==o.flash)i.value=was[k]});was=null}show();o.draw()};
 a.addEventListener('click',()=>set(false));b.addEventListener('click',()=>set(true));return{show,drop(){was=null;show()}}}
/* a spot of the whole photo, as a spot of the cropped one: cropPoint851 turned round */
function cropSpot914(w,h,c,[x,y]){if(!cropOn851(c))return[x,y];const o=cropPoint851(w,h,c,[0,0]),a=cropPoint851(w,h,c,[1,0]),b=cropPoint851(w,h,c,[0,1]),p=a[0]-o[0],q=b[0]-o[0],r=a[1]-o[1],s=b[1]-o[1],d=p*s-q*r,X=x-o[0],Y=y-o[1];return[(s*X-q*Y)/d,(p*Y-r*X)/d]}
(()=>{
 const $s=id=>$('#'+id+'159'),panel=$s('studio'),desk=$s('desk'),shot=$s('shot'),msg=$s('message'),save=$s('save');
 const ages=['Now','1 week','1 month','6 months','1 year','2 years','3 years','4 years','5 years'],ageR753=$('#ageR159'),inputs=['angle','flash','grain','sharp'].map($s),more752=['wide','gold','street'].map($s);
 let session=null,raf=0,from159=null,vid159=null,mode159=false,settle226=0,held226=null;
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),s_video851=()=>mode159==='video'||!!vid159||!!session?.finishing226;
 /* crop, zoom and tone (851): the rules are with the camera, above */
 const tones851=['bright','contrast','warm'].map($s),zoom851=$s('zoom'),turn851=$s('turn'),ratio851=[...$s('ratio').children],say851=(i,v)=>{$s(i.id.replace('159','')+'n').textContent=v};
 function crop851(s){const c=s.crop851;zoom851.value=Math.round(c.z*100);say851(zoom851,c.z.toFixed(1)+'×');turn851.value=c.rot;say851(turn851,Math.round(c.rot)+'°');for(const b of ratio851)press(b,Math.abs(+b.dataset.r-c.ar)<.001);for(const i of tones851)say851(i,(+i.value>0?'+':'')+i.value)}
 function cut851(){const s=session;if(!s?.full851||s.full851.width<2)return;s.ready=null;cropTo851(s.full851,shot,s.crop851);info(s)}
 const tool914=()=>$s('camera').hidden?'age':$s('tools').querySelector('button[aria-pressed=true]')?.dataset.t||'angle',hand851=cropHand851(shot,{get:()=>session,may:()=>!s_video851(),busy:()=>tool914()!=='crop',draw:()=>{if(session){session.ready=null;info(session)}},rest:()=>queue()}),hand914=photoHand914(shot,$s('stage'),{get:()=>session,may:()=>!s_video851()&&!session?.busy,tool:tool914,input:t=>$s(t==='age'?'ageR':t),spot:()=>{const s=session,F=s.full851||s.base;return cropSpot914(F.width,F.height,s.crop851,s.spot619||[.505,.55])},place:e=>{session.spot619=spot851(at619(e));held226=e.pointerId;queue(true)},look:on=>{const s=session;if(!s)return;if(on){if(raf)cancelAnimationFrame(raf);raf=0;cropTo851(s.base,shot,s.crop851)}else{cut851();queue()}},rest:()=>queue()});
 zoom851.addEventListener('input',()=>{if(!session)return;session.crop851.z=+zoom851.value/100;cut851()});turn851.addEventListener('input',()=>{if(!session)return;session.crop851.rot=+turn851.value;cut851()});for(const i of [zoom851,turn851])i.addEventListener('change',()=>queue());
 for(const b of ratio851)b.addEventListener('click',()=>{if(!session)return;session.crop851.ar=+b.dataset.r;cut851();queue()});
 const flick915=flickPick915($s('kind'),$s('adjustPanel'),{get:()=>session,flash:inputs[1],grain:inputs[2],gold:more752[1],street:more752[2],draw:()=>queue()});
 function reveal159(show){
  desk.hidden=!show;shot.setAttribute('aria-expanded',String(show));
  shot.setAttribute('aria-label',(show?'Hide':'Show')+' editing controls')
 }
 function tab(m){
  if(vid159||session?.finishing226)return;
  const lens=m!==false;mode159=m;
  $s('years').hidden=lens;$s('camera').hidden=!lens;
  press($s('time'),!lens);press($s('lens'),m===true);press($s('video'),m==='video');
  save.textContent=m==='video'?'Record video':'Save photo';reveal159(true);$s('deskScroll').scrollTop=0;hand914.show();hand914.hint()
 }
 function dims(s,preview){
  const {width:w,height:h}=s.base,scale=preview?Math.min(1,(preview==='draft'?540:1320*Math.min(1.6,s_video851()?1:s.crop851.z))/Math.max(w,h)):(s.large?Math.max(1,Math.min(2,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)))):1)*cropFiner851(w*(s.large?1.4:1),h*(s.large?1.4:1),s_video851()?null:s.crop851);
  return [Math.round(w*scale),Math.round(h*scale)]
 }
 function flashReady619(){return !!session&&!vid159&&!session.finishing226&&!$s('camera').hidden&&+inputs[1].value>4}
 function info(s){
  const [w,h]=cropSize851(...dims(s,false),s_video851()?null:s.crop851);crop851(s);
  press($s('mono'),s.mono166);press($s('colour'),!s.mono166);
  msg.textContent=flashReady619()&&!s.spot619&&s_video851()?'Drag on the photo to move the flash':(s.mono166?'Black & white. ':'')+(s.age?'After '+ages[s.age]+'. ':'')+'Saves at '+w+' × '+h;shot.style.touchAction=flashReady619()?'none':'';
  $s('size').textContent='Size: '+(s.large?'large':'normal');press($s('size'),s.large);
  $s('size').setAttribute('aria-label',s.large?'Picture size: large. Tap for normal':'Picture size: normal. Tap for large');hand914.show()
  ageR753.value=s.age;$('#ageO159').textContent=ages[s.age];ageR753.setAttribute('aria-valuetext',ages[s.age]);
  ['degree','power','noise','detail'].forEach((id,i)=>$s(id).textContent=inputs[i].value+(i?'%':'°'));$s('realn').textContent=$s('real').value+'%';$s('widen').textContent=Math.round(50-.26*more752[0].value)+' mm';$s('goldn').textContent=more752[1].value+'%';$s('streetn').textContent=more752[2].value+'%';$s('dustn').textContent=$s('dust').value+'%';$s('dust').disabled=+inputs[1].value<5/* dust only shows in the flash */
 }
 function process(s,target,preview){
  if(s.index!==s.age){
   if(s.aged)freeC(s.aged);s.aged=null;s.index=0;
   if(s.age){
    if(s.base.width!==baked.c.width||s.base.height!==baked.c.height||s.cur!==cur||s.p!==dpr)throw Error('Wall resized');
    const old=AGS,seq=_ar,field=v121AgeMap;
    try{
     AGS=s.seed;_ar=s.seed;v121AgeMap=s.field;
     const c=document.createElement('canvas');c.width=s.base.width;c.height=s.base.height;
     paintAge159(c.getContext('2d',{willReadFrequently:true}),s.base,[0,7,30,183,365,730,1095,1460,1825][s.age],s.mask,s.inks,s.cols,s.hold682||(s.hold682={}));
     s.field=v121AgeMap;s.aged=c;s.index=s.age
    }finally{AGS=old;_ar=seq;v121AgeMap=field}
   }
  }
  s.sharp174=+inputs[3].value/100;s.real188=$s('camera').hidden?0:+$s('real').value/100;s.dust826=+$s('dust').value/30;[s.wide752,s.gold752,s.street752]=more752.map(i=>$s('camera').hidden?0:+i.value/100);s.flick915=!!s.flickOn915&&!s_video851()&&!$s('camera').hidden;if(s_video851()&&s.flickOn915)s.street752=0;
  const cut=!s_video851(),full=cut?(preview?s.full851||(s.full851=document.createElement('canvas')):document.createElement('canvas')):target;
  try{camera159(s.aged||s.base,full,...dims(s,preview),+inputs[0].value,+inputs[1].value/100,+inputs[2].value/100,s);if(cut){tone851(full,...tones851.map(i=>+i.value));cropTo851(full,target,s.crop851)}}finally{if(cut&&!preview){freeC(full);s.flickG=null/* the big maps of a saved photo */}}
 }
 function stopPreview226(){
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(settle226)clearTimeout(settle226);settle226=0
 }
 function finishPreview226(s){
  if(settle226)clearTimeout(settle226);
  settle226=setTimeout(()=>{
   settle226=0;if(session!==s||vid159||s.finishing226||held226!==null||s.busy)return;
   queue()
  },235)
 }
 function queue(draft=false){
  const s=session;if(!s)return;info(s);
  if(vid159||s.finishing226){msg.textContent=vid159?'Recording…':'Preparing video…';return}
  stopPreview226();
  save.disabled=true;
  if(s.index!==s.age)msg.textContent='Building preview…';
  // During a slider gesture, show the result at screen-preview size. The
  // detailed preview catches up once the input settles. PNGs never use this path.
  const quick=draft===true&&s.index===s.age;
  raf=requestAnimationFrame(()=>{raf=0;if(session!==s||vid159||s.finishing226)return;
   try{
    process(s,shot,quick?'draft':true);s.draft226=quick;info(s);save.disabled=!!s.busy;
    if(quick&&held226===null)finishPreview226(s)
   }catch(_){msg.textContent='Preview unavailable. Close and reopen to try again.'}
  })
 }
 function reset(){session.spot619=null;session.crop851=cropNew851();tones851.forEach(i=>i.value='0');[...inputs,...more752].forEach(i=>i.value='0');inputs[3].value='62';$s('real').value='60';$s('dust').value='30';session.mono166=false;session.age=0;session.large=false;session.flickOn915=false;flick915.drop();queue(true)}
 function open(lens){
  if(down||playOn||session)return;
  from159=document.activeElement;closeSheets();const guide=TRACE.on;
  try{
   TRACE.on=false;compose();
   const base=cloneC(cv);
   // Locate exposed glass once, using the same snapshot as the exported photo.
   const mask=idm.x.getImageData(0,0,base.width,base.height).data,panes165=[];
   const zones=v216Pane(cur).map(z=>[z[0]/W,z[1]/H,z[2]/W,z[3]/H]);
   if(!zones.length&&['glass','shop','tmap','mirror'].includes(cur.id))zones.push([.14,.12,.86,.79]);
   for(const [l,t,r,b] of zones){
    let best=Infinity,hit=null;
    const high=b<.32,tx=high?l+.68*(r-l):.505,ty=high?t+.61*(b-t):.55;
    for(let j=1;j<12;j++)for(let i=1;i<18;i++){
     const x=l+(r-l)*i/18,y=t+(b-t)*j/12;
     if(x<.03||x>.97||y<.03||y>.97)continue;
     const px=Math.floor(x*base.width),py=Math.floor(y*base.height);
     if(mask[(py*base.width+px)*4+3]>64)continue;
     let covered=0;
     const step=Math.max(1,Math.round(Math.min(base.width,base.height)*.009));
     for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
      covered+=mask[((py+dy*step)*base.width+px+dx*step)*4+3]/255;
     const score=Math.hypot((x-tx)*W,(y-ty)*H)/Math.min(W,H)+covered*.025;
     if(score<best){best=score;hit=[l,t,r,b,x,y,high?.43:1,high,cur.id==='reddoor']}
    }
    panes165.push(hit||[l,t,r,b,0,0,0])
   }
   const relief164=v120Field&&v120Field.id===cur.id&&v120Material(cur)[0]>.2?v120Field:null;
   let wallSrc188=null;try{wallSrc188={w:bg.c.width,h:bg.c.height,data:bg.x.getImageData(0,0,bg.c.width,bg.c.height).data}}catch(_){}
   session={crop851:cropNew851(),surf225:cur.id,wallSrc188,wall915:wallSrc188&&{w:Math.round(150*wallSrc188.w/wallSrc188.h),h:150,data:flickSheet915(wallSrc188,Math.round(150*wallSrc188.w/wallSrc188.h),150)}/* small: only how light falls on it */,base,cur,panes165,relief164,flashRough221:v120Material(cur)[0],p:dpr,mask,inks:inkG.slice(),cols:colG.slice(),seed:((base.width*65537)^base.height^91827)>>>0,index:0};
   panel.hidden=false;tab(lens);reset();$s('exit').focus()
  }catch(_){close();toast('Could not capture the wall')}
  finally{TRACE.on=guide;dirty=true}
 }
 function close(){
  if(vid159){const v=vid159;v.keep=false;stopPlayback(false);recEnd159(v,false)}
  stopPreview226();held226=null;
  hand851.drop();hand914.drop();if(session){session.flickG=null;if(session.full851)freeC(session.full851);freeC(session.base);if(session.aged)freeC(session.aged);if(session.d188&&session.d188.c)freeC(session.d188.c)}
  session=null;shot.width=shot.height=1;panel.hidden=true;dirty=true;
  const from=from159;from159=null;(from?.getClientRects().length?from:$('#moreBtn'))?.focus()
 }
 /* VIDEO (7.99.480): replay the tag and film it through the camera look */
 function recorder159(stream,chunks,hd){
  const codecs=hd?['video/mp4;codecs=avc1.420028','video/mp4','video/webm;codecs=vp8','video/webm','']:
   ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm',''];
  for(const mime of codecs){
   try{
    if(mime&&!MediaRecorder.isTypeSupported(mime))continue;
    const r=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:hd?8500000:2500000});
    r.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};return r
   }catch(_){}
  }
  return null
 }
 const VIDEO_FPS226=24,VIDEO_SAMPLE226=540,VIDEO_HD227=1280;
 // The high-quality pass applies the same still-camera look off the UI
 // thread where available. Keep just one frame in flight, not an image queue.
 function hdCamera227(v){
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||typeof createImageBitmap!=='function')return;
  const source=[clarity174,box188,light230,toLin230,toPic230,shade230,grid230,wall188,depth188,post188,camera159,lens752,bend752,light752,flashBeam221,flashSpec221,
   glassRoom616,paintShade616,flashFilm617,filmGrain617,wetGlint617,flashDiffuse221,flashBlack224,flashReturn224,flashTracks222,flashWall225,flashSpot225,flashPlace619,flashLobe225,flashPeel225,pool822,step823,light828,row828,dust822,metal819,retro830,camera159b].map(f=>f.toString()).join('\n')+'\nconst LIGHT828='+JSON.stringify(LIGHT828)+',ROWS828='+JSON.stringify(ROWS828)+'\nconst PAINT823='+JSON.stringify(PAINT823)+',STRIP823='+JSON.stringify(STRIP823)+'\nconst POOL822='+JSON.stringify(POOL822)+';let peel225=null,lut230=null,grain617=null;';
  const inks=Object.fromEntries(Object.keys(INK).map(k=>[k,{chrome:!!INK[k].chrome,gloss:!!INK[k].gloss}]));
  const js=`
   const INK=${JSON.stringify(inks)},DYEINK=${JSON.stringify(DYEINK)};
   const document={createElement:()=>new OffscreenCanvas(2,2)};
   const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),sm=x=>x*x*(3-2*x);
   const freeC=c=>{c.width=c.height=1};let grid=1,cell=1;
   const inkCell=(x,y)=>Math.floor(y/cell)*grid+Math.floor(x/cell);
   ${source}
   let scene,w,h,cfg,input,out,maskCv,x,m;
   onmessage=({data:d})=>{
    if(d.init){
     ({scene,w,h,cfg,grid,cell}=d);input=new OffscreenCanvas(w,h);out=new OffscreenCanvas(w,h);maskCv=new OffscreenCanvas(w,h);
     x=input.getContext('2d');m=maskCv.getContext('2d',{willReadFrequently:true});postMessage({ready:true});return
    }
    const a=d.image,b=d.ink;
    try{
     if(!scene)throw Error('Camera not ready');
     x.drawImage(a,0,0,w,h);m.clearRect(0,0,w,h);m.drawImage(b,0,0,w,h);
     scene.mask=m.getImageData(0,0,w,h).data;scene.inks=d.cells;scene.track222=null;
     camera159(input,out,w,h,cfg.angle,cfg.flash,cfg.grain,scene);
     const shot=out.transferToImageBitmap();postMessage({shot},[shot])
    }catch(_){postMessage({failed:true})}
    finally{a?.close();b?.close();if(scene?.d188?.c)freeC(scene.d188.c);if(scene){scene.d188=null;scene.mask=null;scene.track222=null}}
   };
  `;
  let url;
  try{
   url=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
   const worker=v.worker=new Worker(url);v.workerUrl=url;
   const fail=()=>{worker.terminate();v.worker=null;v.workerReady=false;v.pending=false;if(v.workerUrl){URL.revokeObjectURL(v.workerUrl);v.workerUrl=null}};
   worker.onerror=fail;
   worker.onmessage=({data:d})=>{
    if(d.ready){v.workerReady=true;return}
    v.pending=false;if(d.failed){fail();return}
    if(d.shot){try{if(vid159===v&&!v.ending)v.out.drawImage(d.shot,0,0,v.w,v.h)}finally{d.shot.close()}}
   };
   const s=v.s;
   worker.postMessage({init:true,w:v.w,h:v.h,cfg:v.c,grid:GW,cell:C,
    scene:{p:s.p*v.w/s.base.width,surf225:s.surf225,wallSrc188:null,wall188:s.wall188||wall188(s)||null,panes165:s.panes165,relief164:s.relief164?{w:s.relief164.w,h:s.relief164.h,m:s.relief164.m}:null/* plain numbers only: the wall field also holds canvases, which a worker can't be sent */,flashRough221:s.flashRough221,
    spot619:v.c.spot,mono166:v.c.mono,sharp174:v.c.sharp,real188:v.c.real,wide752:v.c.wide,gold752:v.c.gold,street752:v.c.street,dust826:v.c.dust,seed:s.seed}});
  }catch(_){v.worker?.terminate();v.worker=null;if(url)URL.revokeObjectURL(url);v.workerUrl=null}
 }
 function sendHdFrame227(v){
  if(!v.workerReady||!v.worker)return false;
  if(v.pending)return true;
  v.pending=true;const worker=v.worker,cells=inkG.slice();
  Promise.allSettled([createImageBitmap(cv),createImageBitmap(idm.c)]).then(rr=>{
   const [a,b]=rr.map(x=>x.status==='fulfilled'?x.value:null);
   if(!a||!b||vid159!==v||v.ending||worker!==v.worker){a?.close();b?.close();v.pending=false;return}
   try{worker.postMessage({image:a,ink:b,cells},[a,b,cells.buffer])}
   catch(_){a.close();b.close();v.pending=false}
  });
  return true
 }
 function releaseVideo226(v){
  v.stream?.getTracks().forEach(t=>t.stop());
  v.worker?.terminate();v.worker=null;v.workerReady=false;
  if(v.workerUrl){URL.revokeObjectURL(v.workerUrl);v.workerUrl=null}
  for(const canvas of [v.sample,v.maskCv,v.camera,v.hd?v.outCv:null])if(canvas)freeC(canvas);
  v.mask=null
 }
 function finishVideo227(v,result){
  if(v.settled)return;v.settled=true;
  if(vid159===v)vid159=null;
  if(v.raf)cancelAnimationFrame(v.raf);
  if(v.wait)clearTimeout(v.wait);
  v.wait=0;releaseVideo226(v);v.chunks.length=0;
  if(session===v.s){
   v.s.finishing226=false;save.disabled=false;
   if(!v.hd){save.textContent='Record video';info(v.s)}
  }
  v.resolve(result)
 }
 function recEnd159(v,keep){
  if(vid159!==v)return;
  if(v.raf)cancelAnimationFrame(v.raf);v.raf=0;v.keep=keep;v.ending=true;
  if(session===v.s){v.s.finishing226=keep;save.disabled=keep;if(!v.hd&&keep)msg.textContent='Preparing video…'}
  const r=v.mr;
  if(r&&r.state!=='inactive'){
   try{r.stop();return}catch(_){}
  }
  finishVideo227(v,null)
 }
 function frame159(v,force=false){
  const s=v.s,sw=v.sample.width,sh=v.sample.height;
  v.sampleCtx.drawImage(cv,0,0,sw,sh);
  if(force||!(v.n++%2))try{
   v.maskCtx.clearRect(0,0,sw,sh);
   v.maskCtx.drawImage(idm.c,0,0,sw,sh);
   v.mask=v.maskCtx.getImageData(0,0,sw,sh).data
  }catch(_){}
  wall188(s);const sc=Object.assign({},s,{base:null,p:s.p*sw/s.base.width,mask:v.mask,inks:inkG,
   d188:null,track222:null,spot619:v.c.spot,mono166:v.c.mono,sharp174:v.c.sharp,real188:v.c.real,wide752:v.c.wide,gold752:v.c.gold,street752:v.c.street,dust826:v.c.dust});
  try{
   camera159(v.sample,v.camera,sw,sh,v.c.angle,v.c.flash,v.c.grain,sc);
   v.out.drawImage(v.camera,0,0,v.w,v.h)
  }finally{if(sc.d188?.c)freeC(sc.d188.c)}
 }
 function captureVideo227(s,seq,settings,hd=false,cut=null,onProgress=null){
  return new Promise(resolve=>{
   if(session!==s||s.busy||vid159||playOn||playTail||!seq.length||
     !shot.captureStream||typeof MediaRecorder==='undefined'){resolve(null);return}
   stopPreview226();
   const bw=s.base.width,bh=s.base.height,k=Math.min(1,(hd?VIDEO_HD227:540)/Math.max(bw,bh));
   const w=Math.max(2,Math.round(bw*k)),h=Math.max(2,Math.round(bh*k));
   const wk=hd?1:Math.min(1,VIDEO_SAMPLE226/Math.max(w,h)),sw=Math.max(2,Math.round(w*wk)),sh=Math.max(2,Math.round(h*wk));
   const canvas=()=>{const c=document.createElement('canvas');c.width=sw;c.height=sh;return c};
   const v={s,w,h,n:0,next:0,mask:null,chunks:[],raf:0,mr:null,stream:null,keep:false,sample:canvas(),maskCv:canvas(),camera:canvas(),
    outCv:hd?canvas():shot,hd,c:settings,resolve,readyAt:Infinity,moveAt:Infinity,touchAt:0,cut,ending:false};
   v.sampleCtx=v.sample.getContext('2d');v.maskCtx=v.maskCv.getContext('2d',{willReadFrequently:true});
   v.outCv.width=w;v.outCv.height=h;
   v.out=v.outCv.getContext('2d',{willReadFrequently:true});v.out.imageSmoothingQuality='high';
   const fail=()=>{if(vid159===v&&playOn)stopPlayback(false);v.keep=false;finishVideo227(v,null)};
   vid159=v;
   runPlaybackSeq(seq.slice(),null,'ext',{
    ready:now=>now>=v.readyAt,
    touch(){
     // Capture the touchdown before the replay advances through its points.
     try{compose();frame159(v,true)}catch(_){}
     v.touchAt=performance.now();v.moveAt=v.touchAt+85;
    },
    readyToMove:now=>now>=v.moveAt
   });
   if(!playOn){fail();return}
   // Seed the capture surface with a clean, correctly framed wall. Wait for
   // the browser's recorder to actually start before releasing the first nib.
   try{
    frame159(v,true);
    v.stream=v.outCv.captureStream(VIDEO_FPS226);v.mr=recorder159(v.stream,v.chunks,hd)
   }catch(_){}
   if(!v.mr){fail();return}
   if(hd)hdCamera227(v);
   v.mr.onerror=fail;
   v.mr.onstart=()=>{
    if(vid159!==v||v.ending)return;
    if(v.wait)clearTimeout(v.wait);v.wait=0;
    try{frame159(v,true)}catch(_){}
    v.readyAt=performance.now()+220;
   };
   v.mr.onstop=async()=>{
    if(v.settled)return;
    if(!v.keep||session!==s||!v.chunks.length){finishVideo227(v,null);return}
    const type=v.mr.mimeType||v.chunks[0].type||'video/webm',ext=type.includes('mp4')?'mp4':'webm';
    let blob=new Blob(v.chunks,{type});v.chunks.length=0;
    if(ext==='mp4')try{blob=new Blob([mp4FixDuration(new Uint8Array(await blob.arrayBuffer()))],{type})}catch(_){}
    finishVideo227(v,session===s&&v.keep?{blob,name:'handstyle-photo-'+(hd?'hd-':'')+Date.now()+'.'+ext,cut:v.manualCut??null}:null)
   };
   v.wait=setTimeout(fail,4000);
   try{v.mr.start(500)}catch(_){fail();return}
   if(!hd){save.textContent='Finish';save.disabled=false;msg.textContent='Recording…'}
   const step=1000/VIDEO_FPS226;let progressAt=0;
   const tick=now=>{
    if(vid159!==v||v.ending)return;
    if(!playOn||(cut!==null&&v.touchAt&&now-v.touchAt>=cut)){
     if(playOn)stopPlayback(false);recEnd159(v,true);return
    }
    if(now>=v.next){
     v.next=v.next?now+step-((now-v.next)%step):now+step;
     if(v.touchAt&&now>=v.moveAt)try{if(!hd||!sendHdFrame227(v))frame159(v)}catch(_){}
     else if(v.readyAt===Infinity)try{v.out.drawImage(v.camera,0,0,v.w,v.h)}catch(_){}
    }
    if(hd&&v.touchAt&&now-progressAt>=400){
     progressAt=now;onProgress?.('Rendering high quality · '+Math.floor((now-v.touchAt)/1000)+'s')
    }
    v.raf=requestAnimationFrame(tick)
   };
   v.raf=requestAnimationFrame(tick)
  })
 }
 function recStart159(){
  const s=session;if(!s||s.busy||s.finishing226||vid159||playOn||playTail)return;
  const seq=recList().slice();
  if(!seq.length){msg.textContent='Nothing to record yet. Draw a tag on the wall first';return}
  if(!shot.captureStream||typeof MediaRecorder==='undefined'){msg.textContent='This browser can’t record video';return}
  const look={wide:+more752[0].value/100,gold:+more752[1].value/100,street:+more752[2].value/100,dust:+$s('dust').value/30,spot:s.spot619||null,mono:s.mono166,sharp:+inputs[3].value/100,real:+$s('real').value/100,angle:+inputs[0].value,flash:+inputs[1].value/100,grain:+inputs[2].value/100};
  captureVideo227(s,seq,look).then(clip=>{
   if(session!==s)return;
   if(!clip){queue(true);toast('Couldn’t finish recording');return}
   openVidModal(clip.blob,clip.name,()=>{
    if(session!==s)return;
    if(vid159?.hd){const v=vid159;v.keep=false;if(playOn)stopPlayback(false);recEnd159(v,false)}
    queue(true);save.focus()
   },progress=>captureVideo227(s,seq,look,true,clip.cut,progress))
  })
 }
 function recStop159(){
  const v=vid159;if(!v||v.ending)return;
  if(!v.hd)v.manualCut=Math.max(100,performance.now()-(v.touchAt||performance.now()));
  stopPlayback(false);recEnd159(v,true)
 }
 async function exportShot(){
  const s=session;if(!s||s.busy||save.disabled)return;
  stopPreview226();s.busy=true;save.disabled=true;msg.textContent='Preparing PNG…';
  const c=document.createElement('canvas'),filename='Handstyle-'+(s.mono166?'BW-':'')+ages[s.age].replace(' ','-')+'-'+Date.now()+'.png';
  try{
   process(s,c,false);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   if(session!==s)return;
   if(!blob||!await saveOrShareBlob(blob,filename,false))throw Error();
   if(session===s)msg.textContent='PNG exported · '+c.width+' × '+c.height
  }catch(_){if(session===s)msg.textContent='Could not save. Try native size in Safari or Chrome.'}
  finally{freeC(c);s.busy=false;if(session===s){
   save.disabled=false;
   if(s.draft226)raf=requestAnimationFrame(()=>{raf=0;if(session!==s||vid159)return;try{process(s,shot,true);s.draft226=false}catch(_){}});
  }}
 }
 $s('ff').addEventListener('click',()=>open(false));$s('photo').addEventListener('click',()=>open(true));
 $s('time').addEventListener('click',()=>{tab(false);queue(true)});
 $s('lens').addEventListener('click',()=>{tab(true);queue(true)});
 $s('tools').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;
  for(const x of $s('tools').querySelectorAll('button'))press(x,x===b);
  for(const l of $s('adjustPanel').querySelectorAll('label'))l.classList.toggle('on',l.dataset.with===b.dataset.t||!!l.querySelector('#'+b.dataset.t+'159'));hand914.show();hand914.hint()});
 $s('exit').addEventListener('click',close);$s('reset').addEventListener('click',reset);
 $s('size').addEventListener('click',()=>{session.large=!session.large;info(session)});
 for(const mode of ['mono','colour'])$s(mode).addEventListener('click',()=>{
  if(!session||session.mono166===(mode==='mono'))return;
  session.mono166=mode==='mono';queue()
 });
 save.addEventListener('click',()=>vid159?recStop159():mode159==='video'?recStart159():exportShot());
 $s('video').addEventListener('click',()=>{tab('video');queue(true)});
 /* one slider through the years: the label follows the finger, the picture a moment after it rests on a stop */let ageW753=0;ageR753.addEventListener('input',()=>{const s=session;if(!s||s.busy){return}s.next753=+ageR753.value;$('#ageO159').textContent=ages[s.next753];msg.textContent='Letting time pass…';save.disabled=true;clearTimeout(ageW753);ageW753=setTimeout(()=>{if(session!==s||vid159||s.finishing226)return;s.age=s.next753;queue()},170)});
 /* one light at a time: the sun is gone when the street lamp is on */
 more752[1].addEventListener('input',()=>{more752[2].value='0'});more752[2].addEventListener('input',()=>{more752[1].value='0'});
 for(const input of [...inputs,...more752,...tones851,$s('real'),$s('dust')]){
  input.addEventListener('pointerdown',e=>{held226=e.pointerId;if(settle226){clearTimeout(settle226);settle226=0}});
  input.addEventListener('input',()=>queue(true))
 }
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{
  if(held226!==e.pointerId)return;held226=null;
  if(session?.draft226&&!raf&&!vid159)finishPreview226(session)
 },true);
 // DRAG THE FLASH. With the flash on, a finger or Pencil on the photo carries the burst with it; a plain tap still hides the controls.
 let drag619=null,moved619=false;
 const spot851=p=>{const F=session.full851;return F&&!s_video851()?cropPoint851(F.width,F.height,session.crop851,p):p};
 const at619=e=>{const b=shot.getBoundingClientRect(),k=Math.min(b.width/shot.width,b.height/shot.height),w=shot.width*k,h=shot.height*k;
  return [clamp((e.clientX-b.left-(b.width-w)/2)/w,.02,.98),clamp((e.clientY-b.top-(b.height-h)/2)/h,.02,.98)]};
 shot.addEventListener('pointerdown',e=>{moved619=false;if(!flashReady619()||e.isPrimary===false||tool914()!=='flash')return;drag619={id:e.pointerId,x:e.clientX,y:e.clientY};try{shot.setPointerCapture(e.pointerId)}catch(_){}});
 shot.addEventListener('pointermove',e=>{if(!drag619||e.pointerId!==drag619.id||hand914.looking)return;if(!moved619&&Math.hypot(e.clientX-drag619.x,e.clientY-drag619.y)<8)return;
  moved619=true;session.spot619=spot851(at619(e));held226=e.pointerId;queue(true)});
 const drop619=e=>{if(!drag619||e.pointerId!==drag619.id)return;drag619=null;if(held226===e.pointerId)held226=null;if(moved619)queue()};
 shot.addEventListener('pointerup',drop619);shot.addEventListener('pointercancel',drop619);
 shot.addEventListener('click',()=>{if(moved619){moved619=false;return}reveal159(desk.hidden);shot.focus()});
 document.addEventListener('keydown',e=>{if(!session)return;
  if(!$('#vidView').hidden){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeVidModal()}return}
  e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}else if(e.target===shot&&[' ','Enter'].includes(e.key)){e.preventDefault();shot.click()}
  else if(e.key==='Tab'){
   const list=Array.from(panel.querySelectorAll('button,input,select,canvas[tabindex]')).filter(n=>!n.disabled&&n.getClientRects().length);
   const at=list.indexOf(document.activeElement);e.preventDefault();list[(at<0?(e.shiftKey?list.length-1:0):(at+(e.shiftKey?-1:1)+list.length)%list.length)]?.focus()
  }
 },true)
})();

let ageT=0,ageV2=0;function ageQueue(v){ageV2=v;$('#ageV').textContent=v120AgeLabel(v);clearTimeout(ageT);ageT=setTimeout(()=>{ageT=0;if(v120AgeLast!==ageV2)ageApply(ageV2)},160)}
$('#ageR').addEventListener('input',e=>ageQueue(+e.target.value));$('#ageR').addEventListener('change',e=>{clearTimeout(ageT);ageT=0;if(v120AgeLast!==+e.target.value)ageApply(+e.target.value)});
{const lb=$('#ledgeBtn');const sync=()=>{lb.textContent=ledgeOn?'Ledge: on':'Ledge: off';lb.setAttribute('aria-pressed',ledgeOn)};sync();lb.addEventListener('click',()=>{ledgeOn=!ledgeOn;ledP={};try{localStorage.setItem('rlLedge',ledgeOn?'1':'0')}catch(e){}sync();refreshLedge()})}
{const sb=$('#seamsBtn');if(sb){const syncS=()=>{sb.textContent=SEAMS?'Seams: on':'Seams: off';sb.setAttribute('aria-pressed',SEAMS)};syncS();sb.addEventListener('click',()=>{SEAMS=!SEAMS;try{localStorage.setItem('rlSeams',SEAMS?'1':'0')}catch(e){}syncS();dirty=true})}}
$('#upright').addEventListener('click',e=>{upright=!upright;e.currentTarget.textContent=upright?'Drips: on':'Flat: no drips';e.currentTarget.setAttribute('aria-pressed',upright);showHint()});
$('#vs').addEventListener('input',e=>{pen.vs=+e.target.value;$('#vsV').textContent=['Trickle','Low','Medium','High','Flood'][pen.vs-1];audio();clack();showHint()});


/* NEW NIB: pull the worn felt and push a fresh one in. The ink stays in the barrel, but a dry new nib has to soak up
   before it flows (valve pens need priming again); a nib that was dried out comes back too */
$('#newnib').addEventListener('click',()=>{if(pen.metal||INK[pen.ink].solid)return toast('That tip doesn\u2019t wear out');audio();pen.fray=0;pen.v128Bias=0;pen.round=0;pen.mush=0;pen.tipDry=0;pen.dirtAmt=0;pen.wetPick=null;if(pen.valve)pen.flow=Math.min(pen.flow,.25);resetNibSupply(pen);showFlow();showMix();save();toast((freshChisel157(pen)&&pen.life>0||window.HSPhysicsV20&&feltMk(pen)&&pen.tip==='bullet'&&pen.valve)?'New nib fitted. Ready to write':pen.valve?'New nib in. Prime it on the wall to soak it':'New nib in. Sharp edges again');rattle();nibShow()});
$('#newpen').addEventListener('click',()=>{if((pen.empty||pen.fillReq)&&!pen.fill)return toast('Fill it with an ink first');audio();pen.life=1;pen.sw=0;pen.fray=0;pen.v128Bias=0;pen.round=0;pen.mush=0;pen.tipDry=0;pen.dirtAmt=0;pen.wetPick=null;pen.capped=!freshChisel157(pen);renderCap();pen.flow=.2;pen.mix=.2;resetNibSupply(pen);showFlow();showMix();save();toast(`Fresh ${pen.brand} ${penNm(pen)}${(freshChisel157(pen)&&pen.life>0||window.HSPhysicsV20&&feltMk(pen)&&pen.tip==='bullet'&&pen.valve)?'. Ready to write':'. Shake and prime it'}`);rattle();newPenShow()});
$('#snd').addEventListener('click',e=>{muted=!muted;e.currentTarget.textContent=muted?'Sound off':'Sound on';e.currentTarget.setAttribute('aria-pressed',!muted);if(!muted){audio();musKick()}else musStop()});
{const mb=$('#musBtn'),mr=$('#musR'),mv=$('#musV'),showM=()=>{mb.textContent=MUS.on?'Music: on':'Music: off';mb.setAttribute('aria-pressed',MUS.on);mr.value=Math.round(MUS.vol*100);mv.textContent=Math.round(MUS.vol*100)+'%'};showM();
 mb.addEventListener('click',()=>{MUS.on=!MUS.on;try{localStorage.setItem('rlMusic',MUS.on?'1':'0')}catch(_){}if(MUS.on)musKick();else musStop();showM()});
 mr.addEventListener('input',()=>{musVol(mr.value/100);mv.textContent=mr.value+'%'})}
$('#wipeT').addEventListener('click',()=>{stopPlayback(false);recClear();push();ledP={};cillReset();if(LD){const c=LD.getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,LD.width,LD.height);c.restore()}if(fh){fh.fill(0);flowOn=false}fastDry=false;resetBoard();/* V77: discard residual simulation/cache state after a full wipe, not a partial buff. */if(fsq)fsq.fill(0);runAcc=0;smWet=0;smB=null;_smT=0;smearOn=false;pad.dampT=0;gRet=0;gRetT=0;dryHold=0;ghkOk=false;ghkKey='';gvRect=null;gvAll();/* scratch canvases too, so nothing from the old wall can ever be drawn back */for(const o of [tmp,tmp2])try{o.x.setTransform(1,0,0,1,0,0);o.x.clearRect(0,0,o.c.width,o.c.height)}catch(_){}try{for(const k in TC){freeC(TC[k].c);delete TC[k]}}catch(_){}compose();dirty=false;toast('Wall wiped clean')});
$('#surfs').addEventListener('click',e=>{const b=e.target.closest('.sc');if(!b)return;const _s=SURF_UI.find(s=>s.id===b.dataset.id);if(_s&&surfLocked(_s)){showPay('Unlock to use every surface. Black metal and white plastic are free.');return}pickWall743(_s);closeSheets()});
const step=d=>pickWall743(SURF_UI[(SURF_UI.indexOf(cur)+d+SURF_UI.length)%SURF_UI.length],()=>toast(cur.name));
$('#damp210').addEventListener('click',toggleDamp210);
$('#wetOpt').addEventListener('click',()=>$('#wetBtn').click());
$('#wetBtn').addEventListener('click',()=>{const on=!wetSet.has(cur.id);
 if(on){wetSeed=(Math.random()*1e9)>>>0;wetSet.add(cur.id)}else wetSet.delete(cur.id);bands[0].s=V(cur);if(dampSurfaces210.has(cur.id)){renderBg();dirty=true}renderSurfs();renderReact();save();
 if(on){spreadFromWall();wetReact()}else{wetQ.length=0;toast('Dry. The water’s gone, so runs stop')}});
$('#prevS').addEventListener('click',()=>step(-1));$('#nextS').addEventListener('click',()=>step(1));
$('#sName').addEventListener('click',()=>openSheet('surfSheet'));
{/* the pen card: tap = pens and inks (and back to drawing); press and hold = how this pen reacts */const pb=$('#penBtn');let lpT=0,lpDone=false;
 pb.addEventListener('pointerdown',()=>{lpDone=false;clearTimeout(lpT);lpT=setTimeout(()=>{lpDone=true;try{$('#infoBtn').click()}catch(_){}},550)});for(const t of ['pointerup','pointercancel','pointerleave'])pb.addEventListener(t,()=>clearTimeout(lpT));
 pb.addEventListener('click',e=>{if(lpDone){lpDone=false;e.stopImmediatePropagation();e.preventDefault();return}try{goMarker()}catch(_){}},true)}
$('#penBtn').addEventListener('click',()=>openPens());{const f=$('#fsBottom');if(f)f.addEventListener('click',()=>{try{$('#fsTop').click()}catch(_){}});const im=$('#infoMore');if(im)im.addEventListener('click',()=>{try{$('#infoBtn').click()}catch(_){}})}{const fp=$('#fsPen');if(fp)fp.addEventListener('click',()=>openPens())}{const fd=$('#fsDry');if(fd)fd.addEventListener('click',()=>$('#dryBtn').click())}
$('#infoBtn').addEventListener('click',()=>{renderReact();openSheet('infoSheet')});

$('#brewBtn').addEventListener('click',()=>openInk());
$('#mxCancel').addEventListener('click',()=>{closeSheets();openPens()});$('#mxBottle').addEventListener('click',bottleMix);
for(const [id,k] of [['#mxBase','base']])$(id).addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;MX[k]=b.dataset.v;renderMix()});
for(const [id,k] of [['#mxPot','pot'],['#mxBind','bind'],['#mxThin','thin']])$(id).addEventListener('input',e=>{MX[k]=+e.target.value;renderMix()});
/* LOOKS: one tap sets a known ink behaviour (tuned against the reference tags) and keeps the colours you picked; Chrome brings its own silver */
const MXLOOK={drip:{base:'alcohol',pot:45,bind:8,thin:80,add:['surf'],n:'Drippy dye'},std:{base:'alcohol',pot:60,bind:25,thin:35,add:[],n:'Standard marker'},ghost:{base:'alcohol',pot:85,bind:20,thin:55,add:['pen'],n:'Ghosting stain'},flood:{base:'paint',pot:60,bind:20,thin:45,add:[],n:'Runny paint'},thick:{base:'paint',pot:80,bind:60,thin:15,add:['silica'],n:'Thick paint'},enamel:{base:'oil',pot:70,bind:55,thin:25,add:['fish'],n:'Glossy enamel'},water:{base:'water',pot:35,bind:5,thin:85,add:[],n:'Watery stain'},chrome:{base:'paint',pot:75,bind:28,thin:30,add:[],pigs:['alu'],n:'Chrome'}};
{const el=$('#mxLook');if(el)el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const L=MXLOOK[b.dataset.k];if(!L)return;MX.base=L.base;MX.pot=L.pot;MX.bind=L.bind;MX.thin=L.thin;MX.add=new Set(L.add);if(L.pigs){MX.pigs=new Set(L.pigs);MX.amt={}}else{/* coming off chrome, the silver flake goes back to a plain black */MX.pigs.delete('alu');if(!MX.pigs.size)MX.pigs.add(L.base==='paint'||L.base==='oil'?'cblk':'nig')}for(const [id,k] of [['#mxPot','pot'],['#mxBind','bind'],['#mxThin','thin']]){const s=$(id);if(s)s.value=MX[k]}for(const x of el.querySelectorAll('[data-k]'))x.setAttribute('aria-pressed',x===b);const nm=$('#mxName');if(nm&&!nm.value)nm.placeholder=L.n;renderMix();toast(L.n+'. Change anything you like, then bottle it')})}
$('#mxMine').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b){delMix(b.dataset.del);return}const ed=e.target.closest('[data-edit]');if(ed){const B=BOTTLES.find(x=>x.id===ed.dataset.edit),R=B&&B.recipe;if(!R)return;MX.base=R.base;MX.pot=R.pot;MX.bind=R.bind;MX.thin=R.thin;MX.pigs=new Set(R.pigs);MX.amt=Object.assign({},R.amt||{});MX.add=new Set(R.add);for(const [id,k] of [['#mxPot','pot'],['#mxBind','bind'],['#mxThin','thin']]){const el=$(id);if(el)el.value=MX[k]}const nm=$('#mxName');if(nm)nm.value=B.name;renderMix();toast('Loaded '+B.name+'. Change it and bottle it again');try{$('#mixSheet').scrollTo({top:0,behavior:'smooth'})}catch(_){}}});
$('#mxAdd').addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;const v=b.dataset.v,had=MX.add.has(v);had?MX.add.delete(v):MX.add.add(v);renderMix();try{const t=$('#mxTip');t.textContent=had?'Removed '+b.textContent+'.':ADD[v]||b.textContent;t.hidden=false}catch(_){}});
$('#mxSw').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const v=b.dataset.p;if(MX.pigs.has(v)){MX.pigs.delete(v);delete MX.amt[v]}else{MX.pigs.add(v);MX.amt[v]=MX.amt[v]||1}renderMix()});
 $('#mxAmt').addEventListener('input',e=>{const r=e.target.closest('[data-amt]');if(!r)return;MX.amt[r.dataset.amt]=+r.value;amtLabels();{const _r=mixRead(MX);$('#mxOut').innerHTML=_r.html;mxDotSet(_r)}});
{const C=$('#cal'),D=$('#calDot'),T=$('#calTxt');const spots=[[.3,.42],[.7,.58],[.5,.75]];let k=0,acc=[];
 const show=()=>{const [u,v]=spots[k];D.style.left=(u*innerWidth)+'px';D.style.top=(v*innerHeight)+'px';T.textContent=`Tap the centre of the dot with your finger, the way you'd start a tag (${k+1} of 3)`};
 $('#calBtn').addEventListener('click',()=>{closeSheets();k=0;acc=[];C.hidden=false;show()});
 $('#penUpBtn').addEventListener('click',()=>{closeSheets();penLineUp881(toast)});
 C.addEventListener('pointerdown',e=>{if(e.target.id==='calReset')return;e.preventDefault();if(e.pointerType==='pen'){T.textContent='This one is for your finger. For a pen, use Line up the pen';return}const [u,v]=spots[k];acc.push({x:u*innerWidth-e.clientX,y:v*innerHeight-e.clientY});k++;
  if(k<3){show();return}const ox=acc.reduce((a,b)=>a+b.x,0)/3,oy=acc.reduce((a,b)=>a+b.y,0)/3;touchOff={x:Math.max(-60,Math.min(60,ox)),y:Math.max(-60,Math.min(60,oy))};
  try{localStorage.setItem('rlTouchOff',JSON.stringify(touchOff))}catch(_){}C.hidden=true;toast(`Calibrated. Finger offset ${Math.round(touchOff.x)}, ${Math.round(touchOff.y)} px`)});
 $('#calReset').addEventListener('click',e=>{e.stopPropagation();touchOff={x:0,y:0};try{localStorage.removeItem('rlTouchOff')}catch(_){}C.hidden=true;toast('Finger offset reset')})}
$('#moreBtn').addEventListener('click',()=>{$('#moreBtn').classList.remove('newtip');openSheet('moreSheet')});
$('#tipsClear').addEventListener('click',()=>{tips.length=0;$('#tipsList').innerHTML='<li style="opacity:.6">Tips from your drawing show up here.</li>'});
for(const ev of ['pointerdown','pointerup'])cv.addEventListener(ev,()=>{canvasT=performance.now()},true);
(()=>{const st=$('#status');let dragBar=null;const setFlowFromX=(el,cx)=>{const m=el.querySelector('.meter')||el,r=m.getBoundingClientRect(),t=clamp((cx-r.left)/Math.max(1,r.width));if(el.dataset.bar==='mix'){if(pen.shake){pen.mix=+clamp(t).toFixed(2);showMix()}}else if(pen.squeeze){pen.sat=+Math.min(satCap(),(fineSq()?Math.pow(t,1.6):t)*satCap()).toFixed(2);showFlow()}else if(pen.valve){pen.flow=+(0.1+t*1.4).toFixed(2);showFlow()}};{const tb=document.querySelector('.bar.top'),place=()=>{try{st.style.top=Math.round(tb.getBoundingClientRect().bottom+6)+'px'}catch(_){}};place();try{new ResizeObserver(place).observe(tb)}catch(_){}addEventListener('resize',place);setTimeout(place,300)}let moved=0;st.addEventListener('pointerdown',e=>{const b=e.target.closest('.sbar');if(!b)return;if((b.dataset.bar==='flow'&&(pen.squeeze||pen.valve))||(b.dataset.bar==='mix'&&pen.shake)){e.stopPropagation();dragBar=b;moved=1;try{st.setPointerCapture(e.pointerId)}catch(_){}setFlowFromX(b,e.clientX)}});st.addEventListener('pointermove',e=>{if(dragBar){e.stopPropagation();setFlowFromX(dragBar,e.clientX)}});const endDrag=()=>{if(dragBar){dragBar=null;save();setTimeout(()=>{moved=0},350)}};st.addEventListener('pointerup',endDrag);st.addEventListener('pointercancel',endDrag);st.addEventListener('click',e=>{if(moved)return;if(st.classList.contains('min')){st.classList.remove('min');return}const b=e.target.closest('.sbar');if(!b){st.classList.add('min');return}const k=b.dataset.bar;if(k==='mix'){if(!pen.shake)toast('No mixing ball in this pen')}else if(k==='flow'){if(pen.squeeze||pen.valve){setFlowFromX(b,e.clientX);save()}else toast('Felt nib. Steady flow')}else if(k==='life'){if(pen.empty||pen.fillReq){showRefills('Pick an ink to refill '+penNm(pen))}else{pen.life=1;showFlow();save();toast('Fresh barrel. 100% ink')}}else if(k==='fray'){if(pen.metal)toast('Metal tip. No wear');else{pen.fray=0;pen.v128Bias=0;pen.tipDry=0;pen.mush=0;pen.round=0;if(window.HSPhysicsV19){pen.dirtAmt=0;pen.wetPick=null;if(pen.valve)pen.flow=Math.min(pen.flow,.25);resetNibSupply(pen);}showFlow();showMix();save();toast('Fresh nib fitted')}}});})();
const coach=$('#coach'),seen=(()=>{try{return localStorage.getItem('mtbCoach')}catch(_){return 1}})();
/* INTRO: a title card every time the app opens; the app starts when you press Start writing. The first time, the steps
   show and the quick-start card follows. */
{const it=$('#intro');let gone=false,back=false;
 const go=()=>{if(gone)return;gone=true;it.classList.add('out');try{musInside()}catch(_){}setTimeout(()=>{if(gone)it.hidden=true},480);if(!seen&&!back){try{localStorage.setItem('mtbCoach','1')}catch(_){}setTimeout(()=>toast('Just draw. Help is in More'),700)}};/* straight to the wall: no cards or guide first (the owner agreed: let people feel the ink at once). Quick start in More has them */
 {const im=it.querySelector('img'),rdy=()=>it.classList.add('rdy');try{im&&im.decode?im.decode().then(rdy,rdy):rdy()}catch(_){rdy()}setTimeout(rdy,700)}/* the button only starts to float once the phone has finished loading the app: 45 even frames in a row (4 s at most) */{let n=0,p=0,t0=performance.now();const calm=t=>{if(gone)return;n=p&&t-p<26?n+1:0;p=t;if(n>=45||t-t0>4000)it.classList.add('go');else requestAnimationFrame(calm)};requestAnimationFrame(calm)}$('#introGo').addEventListener('click',()=>introMark.pick($('#introGo'),()=>{go();setTimeout(introMark.rest,900)}));
 /* the start screen offers both apps, and More swaps over with the wall saved first. The Android app carries the painting app inside it (docs/pieces, copied in at build time) */
 if(window.PAINT669){const pb=$('#introPaint'),mb=$('#goPaint');pb.hidden=mb.hidden=false;let mate='';const paint=()=>{location.href=PAINT669+'?from=start'+mate};/* a mate's train opened from a messenger (android TrainFile): save the wall, then over to the painting app */window.HSTrainCome=()=>{mate='&train=1';mb.click()};pb.addEventListener('click',()=>introMark.pick(pb,()=>{back?mb.click():paint();setTimeout(introMark.rest,3500)}));
  mb.addEventListener('click',async()=>{if(mb.disabled)return;mb.disabled=true;try{clearTimeout(rlSaveT);await Promise.race([rlSaveNow(true),new Promise(r=>setTimeout(r,2500))])}catch(_){}paint();setTimeout(()=>{mb.disabled=false},1500)})}
 /* Main menu: the start screen comes back over the wall, which stays as it was */
 $('#goMenu').addEventListener('click',()=>{closeSheets();introMark.rest();back=true;gone=false;document.documentElement.removeAttribute('data-skip');const st=it.querySelector('.steps');if(st)st.hidden=true;it.classList.remove('out');it.classList.add('rdy','go');it.hidden=false})
if(document.documentElement.hasAttribute('data-skip')){setTimeout(go,200);try{history.replaceState(history.state,'',location.pathname+location.search.replace(/([?&])from=start&?/,'$1').replace(/[?&]$/,'')+location.hash)}catch(_){}}if(seen)it.querySelector('.steps').hidden=true;/* the app starts when you press Start writing — every time */}
/* safety net: if Safari drops a layer (memory pressure / back from background), repaint the wall under whatever ink survived */
function healWall(){try{if(!W||!baked.c.width)return;const x=baked.x,w=baked.c.width,h=baked.c.height;let blank=0;
 for(const [u,v] of [[.1,.1],[.5,.5],[.9,.9],[.2,.8],[.8,.2]]){const d=x.getImageData(Math.floor(w*u),Math.floor(h*v),1,1).data;if(d[3]===0)blank++}
 if(blank>=3){renderBg();x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.drawImage(bg.c,0,0,w,h);x.restore();dirty=true}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(healWall,60)});addEventListener('pageshow',()=>setTimeout(healWall,60));
/* the timed check asks the canvas whether Android dropped it (free) instead of reading 5 pixels back from the GPU every 2.5 s (5 stalls) — the pixel check still runs where that question isn't supported */
setInterval(()=>{if(down)return;const x=baked.x;if(x&&typeof x.isContextLost==='function'){if(x.isContextLost())healWall()}else healWall()},2500);
for(const c of document.querySelectorAll('canvas'))c.addEventListener('contextrestored',()=>{healWall();dirty=true});
/* a scroll bar for the quick-start card that shows on every phone (mobile browsers hide the native one) */
{const cd=document.querySelector('#coach .card'),bar=$('#coachBar'),th=bar.firstElementChild;const upd=()=>{if($('#coach').hidden)return;const r=cd.getBoundingClientRect(),over=cd.scrollHeight-cd.clientHeight;if(over<4){bar.hidden=true;return}bar.hidden=false;
 const top=r.top+12,h=r.height-24;bar.style.left=(r.right-9)+'px';bar.style.top=top+'px';bar.style.height=h+'px';const th0=Math.max(28,h*cd.clientHeight/cd.scrollHeight);th.style.height=th0+'px';th.style.top=((h-th0)*cd.scrollTop/over)+'px'};
 cd.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);new MutationObserver(()=>requestAnimationFrame(upd)).observe($('#coach'),{attributes:true,attributeFilter:['hidden']});requestAnimationFrame(upd);setTimeout(upd,300)}
$('#coachOk').addEventListener('click',()=>{coach.hidden=true;try{localStorage.setItem('mtbCoach','1')}catch(_){}if(guideAsk){guideAsk=false;setTimeout(startGuide,500)}else setTimeout(()=>maybeGetApp(),900)});