/* PEN RACK: every pen stands on one ledge at its true size against the others (w and h are millimetres).
   Under it is the ink shelf: tap a bottle and the pen fills with it. Between the two, the mark this pen makes as it runs dry, in the app's own ink. */
const RACK=[
 {id:'eptneedle1',name:'Fine tip',mm:'1',line:'Thin and sharp',w:12.3,h:136.0,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptneedle1.webp@@','@@DATAURI:image/webp:pen-eptneedle1-ink.webp@@','@@DATAURI:image/webp:pen-eptneedle1-t.webp@@','@@DATAURI:image/webp:pen-eptneedle1-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-eptneedle1.webp@@','@@DATAURI:image/webp:stage-eptneedle1-t.webp@@']},
 {id:'eptbullet3',name:'Bullet',mm:'3',line:'Even, round line',w:14.7,h:141.0,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptbullet3.webp@@','@@DATAURI:image/webp:pen-eptbullet3-ink.webp@@','@@DATAURI:image/webp:pen-eptbullet3-t.webp@@','@@DATAURI:image/webp:pen-eptbullet3-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-eptbullet3.webp@@','@@DATAURI:image/webp:stage-eptbullet3-t.webp@@']},
 {id:'otr4001e',name:'Pocket bullet',mm:'8',line:'Fat, soft edge',w:18.0,h:103.8,own:'#17181a',pic:['@@DATAURI:image/webp:pen-otr4001e.webp@@','@@DATAURI:image/webp:pen-otr4001e-ink.webp@@','@@DATAURI:image/webp:pen-otr4001e-t.webp@@','@@DATAURI:image/webp:pen-otr4001e-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-otr4001e.webp@@','@@DATAURI:image/webp:stage-otr4001e-t.webp@@']},
 {id:'eptchisel8',name:'Chisel',mm:'8',line:'Thick and thin',w:23.0,h:125.8,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptchisel8.webp@@','@@DATAURI:image/webp:pen-eptchisel8-ink.webp@@','@@DATAURI:image/webp:pen-eptchisel8-t.webp@@','@@DATAURI:image/webp:pen-eptchisel8-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-eptchisel8.webp@@','@@DATAURI:image/webp:stage-eptchisel8-t.webp@@']},
 {id:'bpm85',name:'RZ30',mm:'8.5',line:'Dense, covers anything',w:22.3,h:142.2,own:'#b4bac2',pic:['@@DATAURI:image/webp:pen-bpm85.webp@@','@@DATAURI:image/webp:pen-bpm85-ink.webp@@','@@DATAURI:image/webp:pen-bpm85-t.webp@@','@@DATAURI:image/webp:pen-bpm85-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-bpm85.webp@@']},
 {id:'tippex',name:'Correction pen',mm:'1.3',line:'White fluid, metal tip',w:27.7,h:117.7,own:'#f4f4f0',pic:['@@DATAURI:image/webp:pen-tippex.webp@@','@@DATAURI:image/webp:pen-tippex-ink.webp@@','@@DATAURI:image/webp:pen-tippex-t.webp@@','@@DATAURI:image/webp:pen-tippex-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-tippex.webp@@']},
 {id:'otr8001',name:'Metal tip',mm:'2',line:'Wet, raised line',w:28.0,h:75.8,own:'#17181a',pic:['@@DATAURI:image/webp:pen-otr8001.webp@@','@@DATAURI:image/webp:pen-otr8001-ink.webp@@','@@DATAURI:image/webp:pen-otr8001-t.webp@@','@@DATAURI:image/webp:pen-otr8001-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-otr8001.webp@@','@@DATAURI:image/webp:stage-otr8001-t.webp@@']},
 {id:'eptroller3',name:'Rollerball',mm:'3',line:'Fast and flooded',w:31.0,h:137.0,own:'#f0efe9',pic:['@@DATAURI:image/webp:pen-eptroller3.webp@@','@@DATAURI:image/webp:pen-eptroller3-ink.webp@@','@@DATAURI:image/webp:pen-eptroller3-t.webp@@','@@DATAURI:image/webp:pen-eptroller3-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-eptroller3.webp@@']},
 {id:'eptm05',name:'Squeezer',mm:'5',line:'Loads of drips',w:25.7,h:132.0,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptm05.webp@@','@@DATAURI:image/webp:pen-eptm05-ink.webp@@','@@DATAURI:image/webp:pen-eptm05-t.webp@@','@@DATAURI:image/webp:pen-eptm05-t-ink.webp@@'],mark:['@@DATAURI:image/webp:stage-eptm05.webp@@','@@DATAURI:image/webp:stage-eptm05-t.webp@@']}];
const RACK_PHOTO={eptneedle1:'@@DATAURI:image/webp:rack-photo-pen-eptneedle1.webp@@',eptbullet3:'@@DATAURI:image/webp:rack-photo-pen-eptbullet3.webp@@',otr4001e:'@@DATAURI:image/webp:rack-photo-pen-otr4001e.webp@@',eptchisel8:'@@DATAURI:image/webp:rack-photo-pen-eptchisel8.webp@@',bpm85:'@@DATAURI:image/webp:rack-photo-pen-bpm85.webp@@',tippex:'@@DATAURI:image/webp:rack-photo-pen-tippex.webp@@',otr8001:'@@DATAURI:image/webp:rack-photo-pen-otr8001.webp@@',eptroller3:'@@DATAURI:image/webp:rack-photo-pen-eptroller3.webp@@',eptm05:'@@DATAURI:image/webp:rack-photo-pen-eptm05.webp@@'};
let rackPen=null;/* the pen being looked at: a locked one can be looked at without being picked up */
const rackOf=p=>RACK.find(r=>r.id===p.id)||{name:penNm(p),mm:String(p.w),line:'',w:0,h:0};
const needsInk=p=>!!((p.empty||p.fillReq)&&(!p.fill||p.life<=0));
function payPrice(){let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}return pr||(stripeReady()?'\u00a31.99':'')}
function buildRack(){const el=$('#rack');if(el.childElementCount)return;
 el.innerHTML=RACK.filter(r=>PENS.some(p=>p.id===r.id)).map(r=>`<button class="rpen" type="button" data-id="${r.id}" style="--w:${r.w};--h:${r.h}"><canvas width="${Math.round(r.w*6)}" height="${Math.round(r.h*6)}" aria-hidden="true"></canvas><b>${r.mm}</b></button>`).join('')}
const markIm={};let markSeq=0;const markGet=(k,src)=>{let im=markIm[k];if(!im){im=markIm[k]=new Image();im.src=src}return im.complete&&im.naturalWidth?Promise.resolve(im):new Promise(r=>im.addEventListener('load',()=>r(im),{once:true}))};
const inkIn=p=>p===pen?color:p.colors[0];
/* four marks, fresh to nearly dry, in white paint lifted from the app's own wall, then tinted to the ink. Dark ink would vanish on the black wall, so the whole wall goes pale for it */
async function drawMark(p,r){const cv=$('#pnMark');if(!cv)return;const seq=++markSeq,x=cv.getContext('2d'),W0=cv.width,H0=cv.height;if(!r.mark){x.clearRect(0,0,W0,H0);return}
 const c=needsInk(p)?null:inkIn(p),own=!c||r.id==='tippex'||r.id==='bpm85'&&c===PENS.find(q=>q.id===r.id).colors[0],dye=!!c&&r.mark[1]&&DYES.test(p.ink)?1:0,im=await markGet('mark'+dye+r.id,r.mark[dye]);if(seq!==markSeq)return;
 $('#inkWall').classList.toggle('pale',!own&&lum(hex(c))<.3);x.globalCompositeOperation='source-over';x.clearRect(0,0,W0,H0);x.drawImage(im,0,0,W0,H0);
 if(!own){x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,W0,H0);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0,W0,H0)}x.globalCompositeOperation='source-over'}
/* THE MESS FOLLOWS THE INK. Each pen is two pictures: the pen as it looks caked in black, and how much ink colour to add on top.
   pic[0,1] are thick paint (runs, ridges, shine); pic[2,3] are dye ink, which has no body: it soaks in and tints what is under it.
   A pen nobody has filled yet keeps its own old mess. */
const DYES=/^(alcohol|stain|bleed|flow)$/;
async function dressPen(p,r,cv){const used=!(p.empty||p.fillReq)||p.fill,c=used?inkIn(p):r.own,rgb=hex(c),dye=!!used&&DYES.test(p.ink)&&lum(rgb)<.8,shiny=used?p.ink==='chrome'||/silver|chrome/.test(p.fill||'')||r.id==='bpm85'&&c===p.colors[0]:false,key=[c,dye,shiny].join();
 if(cv.dataset.look===key)return;cv.dataset.look=key;const n=dye?2:0,bullet=['eptbullet3','otr4001e'].includes(r.id),[photo,ink,legacy]=await Promise.all([markGet('photo'+r.id,RACK_PHOTO[r.id]),markGet('pic'+(n+1)+r.id,r.pic[n+1]),bullet?markGet('pic'+n+r.id,r.pic[n]):Promise.resolve(null)]);if(cv.dataset.look!==key)return;
 const w=cv.width,h=cv.height;
 // Use the real felt-shaped original tip and neck, gently transition to the
 // new photo's scuffed body below the collar. Maintain the original physical scale.
 let body=photo;
 if(bullet&&legacy){
  const b=document.createElement('canvas'),o=document.createElement('canvas');b.width=o.width=w;b.height=o.height=h;
  const bx=b.getContext('2d'),ox=o.getContext('2d'),lo=r.id==='otr4001e'?.22:.135,hi=r.id==='otr4001e'?.36:.165/* blend on the narrow neck, where both drawings are the same width */;
  const fade=(x,invert)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,invert?'white':'transparent');g.addColorStop(lo,invert?'white':'transparent');g.addColorStop(hi,invert?'transparent':'white');g.addColorStop(1,invert?'transparent':'white');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'};
  bx.drawImage(photo,0,0,w,h);fade(bx,false);ox.drawImage(legacy,0,0,w,h);fade(ox,true);bx.globalCompositeOperation='lighter';bx.drawImage(o,0,0);bx.globalCompositeOperation='source-over';body=b;
 }
 const t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d'),y=cv.getContext('2d');
 x.drawImage(ink,0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,w,h);
 if(shiny){const g=x.createLinearGradient(0,0,w,0);[[0,'#333'],[.2,'#fff'],[.36,'#777'],[.52,'#444'],[.7,'#eee'],[1,'#333']].forEach(q=>g.addColorStop(...q));x.globalCompositeOperation='overlay';x.globalAlpha=.6;x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=1}
 y.globalCompositeOperation='source-over';y.clearRect(0,0,w,h);y.drawImage(body,0,0,w,h);/* Retain the original color-dependent ink residue over the improved scuffed bodies. */
 /* Paint covers what is under it. Without this the colour only adds light, so red on a white barrel turned peach and silver blew out to white. */
 const u=document.createElement('canvas');u.width=w;u.height=h;const m=u.getContext('2d');m.fillStyle='#fff';m.fillRect(0,0,w,h);m.globalCompositeOperation='difference';m.drawImage(ink,0,0,w,h);y.globalCompositeOperation='multiply';/* light inks need less covering, and some of the photo's grain should always show through */y.globalAlpha=1-.45*lum(rgb);y.drawImage(u,0,0);y.globalAlpha=.45*(1-lum(rgb));y.drawImage(u,0,0);y.globalAlpha=1;
 y.globalCompositeOperation='lighter';y.drawImage(t,0,0);y.globalCompositeOperation='destination-in';y.drawImage(body,0,0,w,h);y.globalCompositeOperation='source-over';litKeep(cv,r.id)}
function renderRack(){const el=$('#rack');if(!el||!el.childElementCount)return;/* nothing to draw until the pens are first opened */
 const p=rackPen||pen,r=rackOf(p),lock=penLocked(p),dry=needsInk(p);
 for(const b of el.children){const q=PENS.find(z=>z.id===b.dataset.id),k=rackOf(q);b.setAttribute('aria-pressed',q===p);dressPen(q,k,b.firstElementChild);b.setAttribute('aria-label',`${k.name}, ${k.mm} mm${penLocked(q)?', locked':''}`)}
 $('#pnName').textContent=r.name;$('#pnSize').textContent=r.mm+' mm';
 const pr=payPrice(),b=inkNow(p);$('#penGo').textContent=lock?'Unlock all pens'+(pr?' for '+pr:''):dry?'Tap a bottle to fill it':'Draw with '+(b?b.name:cname(inkIn(p))).toLowerCase();$('#penGo').classList.toggle('wait',!lock&&dry);
 $('#penTune').hidden=lock||p!==pen||dry;if($('#penTune').hidden)tunePen(false);$('#penShake').hidden=!p.shake;drawMark(p,r);renderInks(p);litFocus()}
function tunePen(on){$('#penSet').hidden=!on;$('#penTune').setAttribute('aria-expanded',on)}
function takePen(p){if(p===pen)return;pen=p;color=pen.colors[0];renderColors();renderReact();renderTop();save()}
function openPens(){ensureStd();buildRack();rackPen=pen;inkTab=null;tunePen(false);renderRack();openSheet('penSheet');litOpen();sloshOn()}
/* the Ink button, the colour ring and an empty pen all land on the same shelf */function openInk(){openPens()}
$('#rack').addEventListener('click',e=>{const b=e.target.closest('.rpen');if(!b)return;const p=PENS.find(q=>q.id===b.dataset.id);if(!p)return;const again=p===(rackPen||pen);rackPen=p;
 if(again){$('#penGo').click();return}/* a second tap picks it up */inkTab=null;tunePen(false);if(!penLocked(p))takePen(p);renderRack()});
$('#penGo').addEventListener('click',()=>{const p=rackPen||pen;if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 takePen(p);if(needsInk(p)){for(const q of sloshes)q.v+=3+Math.random()*3;sloshOn();return}goMarker();closeSheets();if(p.shake&&p.mix<.6)toast(rackOf(p).name+': shake it first')});
$('#penTune').addEventListener('click',()=>tunePen($('#penSet').hidden));$('#penShake').addEventListener('click',()=>shake());$('#penX').addEventListener('click',()=>closeSheets());
