/* PEN RACK: every pen stands on one ledge at its true size against the others (w and h are millimetres).
   Under it is the ink shelf: tap a bottle and the pen fills with it. Between the two, the mark this pen makes as it runs dry, in the app's own ink. */
const RACK=[
 {id:'eptneedle1',name:'Fine tip',mm:'1',line:'Thin and sharp',w:12.3,h:134.0,own:'#17181a',nib:[1.7,.9],pic:['@@DATAURI:image/webp:pen2-eptneedle1.webp@@','@@DATAURI:image/webp:pen2-eptneedle1-ink.webp@@','@@DATAURI:image/webp:pen2-eptneedle1-shine.webp@@','@@DATAURI:image/webp:pen2-eptneedle1-t-ink.webp@@','@@DATAURI:image/webp:pen2-eptneedle1-t-shine.webp@@'],mark:['@@DATAURI:image/webp:stage-eptneedle1.webp@@','@@DATAURI:image/webp:stage-eptneedle1-t.webp@@']},
 {id:'eptbullet3',name:'Bullet',mm:'3',line:'Even, round line',w:14.7,h:134.0,own:'#e3cf9f',clean:7.7,nib:[7.4,2.6],pic:['@@DATAURI:image/webp:pen2-eptbullet3.webp@@','@@DATAURI:image/webp:pen2-eptbullet3-ink.webp@@','@@DATAURI:image/webp:pen2-eptbullet3-shine.webp@@','@@DATAURI:image/webp:pen2-eptbullet3-t-ink.webp@@','@@DATAURI:image/webp:pen2-eptbullet3-t-shine.webp@@'],mark:['@@DATAURI:image/webp:stage-eptbullet3.webp@@','@@DATAURI:image/webp:stage-eptbullet3-t.webp@@']},
 {id:'otr4001e',name:'Pocket bullet',mm:'8',line:'Fat, soft edge',w:23.4,h:103.8,own:'#e3cf9f',clean:9,nib:[8.6,3],pic:['@@DATAURI:image/webp:pen2-otr4001e.webp@@','@@DATAURI:image/webp:pen2-otr4001e-ink.webp@@','@@DATAURI:image/webp:pen2-otr4001e-shine.webp@@','@@DATAURI:image/webp:pen2-otr4001e-t-ink.webp@@','@@DATAURI:image/webp:pen2-otr4001e-t-shine.webp@@'],fill:'@@DATAURI:image/webp:pen2-otr4001e-fill.webp@@',lv:[.005,.735],mark:['@@DATAURI:image/webp:stage-otr4001e.webp@@','@@DATAURI:image/webp:stage-otr4001e-t.webp@@']},
 {id:'eptchisel8',name:'Chisel',mm:'8',line:'Thick and thin',w:19.4,h:118.4,own:'#ecebe8',clean:7.3,nib:[7.4,3.2],pic:['@@DATAURI:image/webp:pen2-eptchisel8.webp@@','@@DATAURI:image/webp:pen2-eptchisel8-ink.webp@@','@@DATAURI:image/webp:pen2-eptchisel8-shine.webp@@','@@DATAURI:image/webp:pen2-eptchisel8-t-ink.webp@@','@@DATAURI:image/webp:pen2-eptchisel8-t-shine.webp@@'],fill:'@@DATAURI:image/webp:pen2-eptchisel8-fill.webp@@',lv:[.02,.77],mark:['@@DATAURI:image/webp:stage-eptchisel8.webp@@','@@DATAURI:image/webp:stage-eptchisel8-t.webp@@']},
 {id:'bpm85',name:'RZ30',mm:'8.5',line:'Dense, covers anything',w:22.3,h:142.2,own:'#b4bac2',nib:[11.3,3.4],pic:['@@DATAURI:image/webp:pen2-bpm85.webp@@','@@DATAURI:image/webp:pen2-bpm85-ink.webp@@','@@DATAURI:image/webp:pen2-bpm85-shine.webp@@'],mark:['@@DATAURI:image/webp:stage-bpm85.webp@@']},
 {id:'tippex',name:'Correction pen',mm:'1.3',line:'White fluid, metal tip',w:23.5,h:100.0,own:'#f4f4f0',pic:['@@DATAURI:image/webp:pen2-tippex.webp@@','@@DATAURI:image/webp:pen2-tippex-ink.webp@@','@@DATAURI:image/webp:pen2-tippex-shine.webp@@'],mark:['@@DATAURI:image/webp:stage-tippex.webp@@']},
 {id:'otr8001',name:'Metal tip',mm:'2',line:'Wet, raised line',w:31.6,h:75.8,own:'#17181a',clean:0,pic:['@@DATAURI:image/webp:pen2-otr8001.webp@@','@@DATAURI:image/webp:pen2-otr8001-ink.webp@@','@@DATAURI:image/webp:pen2-otr8001-shine.webp@@'],fill:'@@DATAURI:image/webp:pen2-otr8001-fill.webp@@',lv:[.02,.520],mark:['@@DATAURI:image/webp:stage-otr8001.webp@@','@@DATAURI:image/webp:stage-otr8001-t.webp@@']},
 {id:'eptroller3',name:'Rollerball',mm:'3',line:'Fast and flooded',w:31.0,h:137.0,own:'#f0efe9',clean:0,pic:['@@DATAURI:image/webp:pen2-eptroller3.webp@@','@@DATAURI:image/webp:pen2-eptroller3-ink.webp@@','@@DATAURI:image/webp:pen2-eptroller3-shine.webp@@'],fill:'@@DATAURI:image/webp:pen2-eptroller3-fill.webp@@',lv:[.239,.480],mark:['@@DATAURI:image/webp:stage-eptroller3.webp@@']},
 {id:'eptm05',name:'Squeezer',mm:'5',line:'Loads of drips',w:31.0,h:130.0,own:'#c9c9c4',pic:['@@DATAURI:image/webp:pen2-eptm05.webp@@','@@DATAURI:image/webp:pen2-eptm05-ink.webp@@','@@DATAURI:image/webp:pen2-eptm05-shine.webp@@','@@DATAURI:image/webp:pen2-eptm05-t-ink.webp@@','@@DATAURI:image/webp:pen2-eptm05-t-shine.webp@@'],fill:'@@DATAURI:image/webp:pen2-eptm05-fill.webp@@',lv:[.035,.676],mark:['@@DATAURI:image/webp:stage-eptm05.webp@@','@@DATAURI:image/webp:stage-eptm05-t.webp@@']}];
/* On a phone the pens fill the screen on one long shelf and the test marks are on the wall above them; on a wide screen the marks sit with the inks */
const WIDE=matchMedia('(orientation:landscape) and (min-width:760px)');
function placeMarks(){const st=$('#penSheet .stages');if(WIDE.matches)$('#inkWall').insertBefore(st,$('#inkRack'));else $('#rack').before(st)}
/* bring the picked pen to the middle of the shelf */
function rackShow(smooth){const el=$('#rack'),b=el.querySelector('[aria-pressed=true]');if(!b||el.scrollWidth<=el.clientWidth+2)return;el.scrollTo({left:b.offsetLeft+b.offsetWidth/2-el.clientWidth/2,behavior:smooth&&!sloshStill.matches?'smooth':'auto'})}
let rackPen=null;/* the pen being looked at: a locked one can be looked at without being picked up */
const rackOf=p=>RACK.find(r=>r.id===p.id)||{name:penNm(p),mm:String(p.w),line:'',w:0,h:0};
const needsInk=p=>!!((p.empty||p.fillReq)&&(!p.fill||p.life<=0));
function payPrice(){let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}return pr||(stripeReady()?'\u00a31.99':'')}
function buildRack(){const el=$('#rack');if(el.childElementCount)return;
 el.innerHTML=RACK.filter(r=>PENS.some(p=>p.id===r.id)).map(r=>`<button class="rpen" type="button" data-id="${r.id}" style="--w:${r.w};--h:${r.h}"><canvas width="${Math.round(r.w*6)}" height="${Math.round(r.h*6)}" aria-hidden="true"></canvas></button>`).join('')}
const markIm={};let markSeq=0;const markGet=(k,src)=>{let im=markIm[k];if(!im){im=markIm[k]=new Image();im.src=src}return im.complete&&im.naturalWidth?Promise.resolve(im):new Promise(r=>im.addEventListener('load',()=>r(im),{once:true}))};
const inkIn=p=>p===pen?color:p.colors[0];
/* four marks, fresh to nearly dry, in white paint lifted from the app's own wall, then tinted to the ink. Dark ink would vanish on the black wall, so the whole wall goes pale for it */
async function drawMark(p,r){const cv=$('#pnMark');if(!cv)return;const seq=++markSeq,x=cv.getContext('2d'),W0=cv.width,H0=cv.height;if(!r.mark){x.clearRect(0,0,W0,H0);return}
 const c=needsInk(p)?null:inkIn(p),own=!c||r.id==='tippex'||r.id==='bpm85'&&c===PENS.find(q=>q.id===r.id).colors[0],dye=!!c&&r.mark[1]&&DYES.test(p.ink)?1:0,im=await markGet('mark'+dye+r.id,r.mark[dye]);if(seq!==markSeq)return;
 {const dark=!own&&lum(hex(c))<.3;$('#inkWall').classList.toggle('pale',dark);$('#penSheet').classList.toggle('palewall',dark&&!WIDE.matches)}x.globalCompositeOperation='source-over';x.clearRect(0,0,W0,H0);x.drawImage(im,0,0,W0,H0);
 if(!own){x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,W0,H0);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0,W0,H0)}x.globalCompositeOperation='source-over'}
/* THE MESS FOLLOWS THE INK. Each pen is two pictures: the pen as it looks caked in black, and how much ink colour to add on top.
   pic[0,1] are thick paint (runs, ridges, shine); pic[2,3] are dye ink, which has no body: it soaks in and tints what is under it.
   A pen nobody has filled yet keeps its own old mess. */
const DYES=/^(alcohol|stain|bleed|flow)$/;
/* Body, then ink. The ink picture says how brightly lit the ink is at every point (170 = the true colour) and how much of the pen it hides, shadow included; the shine picture goes on top.
   So any colour gets the same thick, wet relief. Dye pens use the thin set: it soaks into the felt and has no body. */
async function dressPen(p,r,cv){const used=!(p.empty||p.fillReq)||p.fill,c=used?inkIn(p):r.own,rgb=hex(c),dye=!!used&&!!r.pic[3]&&DYES.test(p.ink)&&lum(rgb)<.8,shiny=used?p.ink==='chrome'||/silver|chrome/.test(p.fill||'')||r.id==='bpm85'&&c===p.colors[0]:false,key=[c,dye,shiny].join();
 if(cv.dataset.look===key)return;cv.dataset.look=key;const n=dye?3:1,[body,ink,shine]=await Promise.all([markGet('pen'+r.id,r.pic[0]),markGet('ink'+n+r.id,r.pic[n]),markGet('shn'+n+r.id,r.pic[n+1])]);if(cv.dataset.look!==key)return;
 const w=body.naturalWidth,h=body.naturalHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const mk=()=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o},t=mk(),x=t.getContext('2d',{willReadFrequently:true}),px=im=>{x.clearRect(0,0,w,h);x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h)},I=px(ink),S=px(shine).data,D=I.data;
 /* the ink as a layer of its own: lit colour, with the shine worked in as white */
 for(let k=0;k<D.length;k+=4){const a=D[k+3]/255,s=S[k];if(!a&&!s)continue;if(!used&&r.clean!=null&&k/4>=w*r.clean*h/r.h){D[k+3]=0;continue}/* an empty marker is still clean: just its bare tip */let l=D[k]/170,g=s;if(shiny){l=.30+.78*l*l;g=Math.min(255,s*1.15)}g*=.85/255;const oa=1-(1-a)*(1-g);
  for(let q=0;q<3;q++)D[k+q]=(Math.min(255,rgb[q]*l)*a*(1-g)+255*g)/oa;D[k+3]=oa*255}
 x.putImageData(I,0,0);const y=cv.getContext('2d');y.globalCompositeOperation='source-over';y.globalAlpha=1;y.clearRect(0,0,w,h);y.drawImage(body,0,0);let fill=null;
 if(r.fill){const F=await markGet('fill'+r.id,r.fill);if(cv.dataset.look!==key)return;const T=px(F),d=T.data;for(let k=0;k<d.length;k+=4){const l=d[k]/170;for(let q=0;q<3;q++)d[k+q]=Math.min(255,rgb[q]*l)}const o=mk();o.getContext('2d').putImageData(T,0,0);
  const under=mk();under.getContext('2d').drawImage(cv,0,0);const over=mk();over.getContext('2d').putImageData(I,0,0);fill={lv:r.lv,p,used,c:rgb,ink:o,under,over,tmp:mk(),k:/oil/.test(p.ink)?{spring:42,drag:3.2}:dye?{spring:95,drag:1.6}:{spring:64,drag:2.4}}}
 x.putImageData(I,0,0);y.drawImage(t,0,0);litKeep(cv,r.id,fill)}
function renderRack(){const el=$('#rack');if(!el||!el.childElementCount)return;/* nothing to draw until the pens are first opened */
 const p=rackPen||pen,r=rackOf(p),lock=penLocked(p),dry=needsInk(p);
 for(const b of el.children){const q=PENS.find(z=>z.id===b.dataset.id),k=rackOf(q);b.setAttribute('aria-pressed',q===p);dressPen(q,k,b.firstElementChild);b.setAttribute('aria-label',`${k.name}, ${k.mm} mm${penLocked(q)?', locked':''}`)}
 $('#pnName').textContent=r.name;$('#pnSize').textContent=r.mm+' mm';
 const pr=payPrice(),b=inkNow(p);$('#penGo').textContent=lock?'Unlock all pens'+(pr?' for '+pr:''):dry?'Tap a bottle to fill it':'Get up';if(lock||dry)$('#penGo').removeAttribute('aria-label');else $('#penGo').setAttribute('aria-label','Get up: draw with '+(b?b.name:cname(inkIn(p))).toLowerCase());$('#penGo').classList.toggle('wait',!lock&&dry);
 $('#penTune').hidden=lock||p!==pen||dry;if($('#penTune').hidden)tunePen(false);const off=$('#penTune').hidden;$('#penShake').hidden=off||!p.shake;$('#newnib').hidden=off||!!p.metal;$('#newpen').hidden=off;drawMark(p,r);renderInks(p);litFocus()}
function tunePen(on){$('#penSet').hidden=!on;$('#penTune').setAttribute('aria-expanded',on)}
function takePen(p){if(p===pen)return;pen=p;color=pen.colors[0];renderColors();renderReact();renderTop();save()}
function openPens(){ensureStd();buildRack();placeMarks();rackPen=pen;inkTab=null;tunePen(false);renderRack();openSheet('penSheet');rackShow();litOpen();sloshOn()}
/* the Ink button, the colour ring and an empty pen all land on the same shelf */function openInk(){openPens()}
$('#rack').addEventListener('scroll',()=>sloshOn(),{passive:true});/* a swipe sets the ink swinging */
$('#rack').addEventListener('click',e=>{const b=e.target.closest('.rpen');if(!b)return;const p=PENS.find(q=>q.id===b.dataset.id);if(!p)return;const again=p===(rackPen||pen);rackPen=p;
 if(again){$('#penGo').click();return}/* a second tap picks it up */inkTab=null;tunePen(false);if(!penLocked(p))takePen(p);renderRack();if(!needsInk(p))nibPump(p.id,2);rackShow(true);for(const cv of barrels)if(cv.parentElement.dataset.id===p.id&&cv._lit?.fill)cv._lit.fill.v+=5;sloshOn()});
$('#penGo').addEventListener('click',()=>{const p=rackPen||pen;if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 takePen(p);if(needsInk(p)){for(const q of sloshes)q.v+=3+Math.random()*3;sloshOn();return}goMarker();closeSheets();if(p.shake&&p.mix<.6)toast(rackOf(p).name+': shake it first')});
$('#penTune').addEventListener('click',()=>tunePen($('#penSet').hidden));$('#penShake').addEventListener('click',()=>shake());$('#penX').addEventListener('click',()=>closeSheets());
