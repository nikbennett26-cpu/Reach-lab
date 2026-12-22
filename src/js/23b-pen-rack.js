/* PEN RACK: every pen stands on one ledge at its true size against the others (w and h are millimetres).
   Tap a pen and it lifts, with its own line drawn on the wall underneath. The line pictures are the app's own ink. */
const RACK=[
 {id:'eptneedle1',name:'Fine tip',mm:'1',line:'Thin and sharp',w:12.2,h:136.0,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptneedle1.webp@@','@@DATAURI:image/webp:pen-eptneedle1-ink.webp@@','@@DATAURI:image/webp:pen-eptneedle1-t.webp@@','@@DATAURI:image/webp:pen-eptneedle1-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-eptneedle1.webp@@'},
 {id:'eptbullet3',name:'Bullet',mm:'3',line:'Even, round line',w:14.6,h:141.0,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptbullet3.webp@@','@@DATAURI:image/webp:pen-eptbullet3-ink.webp@@','@@DATAURI:image/webp:pen-eptbullet3-t.webp@@','@@DATAURI:image/webp:pen-eptbullet3-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-eptbullet3.webp@@'},
 {id:'otr4001e',name:'Pocket bullet',mm:'8',line:'Fat, soft edge',w:18.0,h:103.8,own:'#17181a',pic:['@@DATAURI:image/webp:pen-otr4001e.webp@@','@@DATAURI:image/webp:pen-otr4001e-ink.webp@@','@@DATAURI:image/webp:pen-otr4001e-t.webp@@','@@DATAURI:image/webp:pen-otr4001e-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-otr4001e.webp@@'},
 {id:'eptchisel8',name:'Chisel',mm:'8',line:'Thick and thin',w:23.0,h:125.9,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptchisel8.webp@@','@@DATAURI:image/webp:pen-eptchisel8-ink.webp@@','@@DATAURI:image/webp:pen-eptchisel8-t.webp@@','@@DATAURI:image/webp:pen-eptchisel8-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-eptchisel8.webp@@'},
 {id:'bpm85',name:'RZ30',mm:'8.5',line:'Dense, covers anything',w:22.2,h:141.9,own:'#b4bac2',pic:['@@DATAURI:image/webp:pen-bpm85.webp@@','@@DATAURI:image/webp:pen-bpm85-ink.webp@@','@@DATAURI:image/webp:pen-bpm85-t.webp@@','@@DATAURI:image/webp:pen-bpm85-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-bpm85.webp@@'},
 {id:'tippex',name:'Correction pen',mm:'1.3',line:'White fluid, metal tip',w:27.5,h:117.5,own:'#f4f4f0',pic:['@@DATAURI:image/webp:pen-tippex.webp@@','@@DATAURI:image/webp:pen-tippex-ink.webp@@','@@DATAURI:image/webp:pen-tippex-t.webp@@','@@DATAURI:image/webp:pen-tippex-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-tippex.webp@@'},
 {id:'otr8001',name:'Metal tip',mm:'2',line:'Wet, raised line',w:27.8,h:75.8,own:'#17181a',pic:['@@DATAURI:image/webp:pen-otr8001.webp@@','@@DATAURI:image/webp:pen-otr8001-ink.webp@@','@@DATAURI:image/webp:pen-otr8001-t.webp@@','@@DATAURI:image/webp:pen-otr8001-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-otr8001.webp@@'},
 {id:'eptroller3',name:'Rollerball',mm:'3',line:'Fast and flooded',w:31.0,h:137.0,own:'#f0efe9',pic:['@@DATAURI:image/webp:pen-eptroller3.webp@@','@@DATAURI:image/webp:pen-eptroller3-ink.webp@@','@@DATAURI:image/webp:pen-eptroller3-t.webp@@','@@DATAURI:image/webp:pen-eptroller3-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-eptroller3.webp@@'},
 {id:'eptm05',name:'Squeezer',mm:'5',line:'Loads of drips',w:25.6,h:131.9,own:'#17181a',pic:['@@DATAURI:image/webp:pen-eptm05.webp@@','@@DATAURI:image/webp:pen-eptm05-ink.webp@@','@@DATAURI:image/webp:pen-eptm05-t.webp@@','@@DATAURI:image/webp:pen-eptm05-t-ink.webp@@'],mark:'@@DATAURI:image/webp:mark-eptm05.webp@@'}];
let rackPen=null;/* the pen being looked at: a locked one can be looked at without being picked up */
const rackOf=p=>RACK.find(r=>r.id===p.id)||{name:penNm(p),mm:String(p.w),line:'',w:0,h:0};
const needsInk=p=>!!((p.empty||p.fillReq)&&(!p.fill||p.life<=0));
function payPrice(){let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}return pr||(stripeReady()?'\u00a31.99':'')}
function buildRack(){const el=$('#rack');if(el.childElementCount)return;
 el.innerHTML=RACK.filter(r=>PENS.some(p=>p.id===r.id)).map(r=>`<button class="rpen" type="button" data-id="${r.id}" style="--w:${r.w};--h:${r.h}"><canvas width="${Math.round(r.w*6)}" height="${Math.round(r.h*6)}" aria-hidden="true"></canvas><b>${r.mm}</b></button>`).join('')}
/* the flick is white paint (silver for the RZ30), lifted from the app's own wall. Tint it to what is really in the pen; dark ink gets a rolled patch of pale paint to show up on */
const markIm={patch:null};let markSeq=0;const markGet=(k,src)=>{let im=markIm[k];if(!im){im=markIm[k]=new Image();im.src=src}return im.complete&&im.naturalWidth?Promise.resolve(im):new Promise(r=>im.addEventListener('load',()=>r(im),{once:true}))};
const inkIn=p=>p===pen?color:p.colors[0];
async function drawMark(p,r){const cv=$('#pnMark');if(!cv)return;const seq=++markSeq,x=cv.getContext('2d'),W0=cv.width,H0=cv.height;if(!r.mark){x.clearRect(0,0,W0,H0);return}
 const c=needsInk(p)?null:inkIn(p),own=!c||(r.id==='bpm85'||r.id==='tippex')&&c===PENS.find(q=>q.id===r.id).colors[0],dark=!own&&lum(hex(c))<.3;
 const im=await markGet(r.id,r.mark),bg=dark?await markGet('patch','@@DATAURI:image/webp:mark-patch.webp@@'):null;if(seq!==markSeq)return;
 x.clearRect(0,0,W0,H0);x.globalCompositeOperation='source-over';x.drawImage(im,0,0);
 if(!own){x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,W0,H0);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0)}
 if(bg){x.globalCompositeOperation='destination-over';x.drawImage(bg,0,0)}x.globalCompositeOperation='source-over'}
/* THE MESS FOLLOWS THE INK. Each pen is two pictures: the pen as it looks caked in black, and how much ink colour to add on top.
   pic[0,1] are thick paint (runs, ridges, shine); pic[2,3] are dye ink, which has no body: it soaks in and tints what is under it.
   A pen nobody has filled yet keeps its own old mess. */
const DYES=/^(alcohol|stain|bleed|flow)$/;
async function dressPen(p,r,cv){const used=!(p.empty||p.fillReq)||p.fill,c=used?inkIn(p):r.own,rgb=hex(c),dye=!!used&&DYES.test(p.ink)&&lum(rgb)<.8,shiny=used?p.ink==='chrome'||/silver|chrome/.test(p.fill||'')||r.id==='bpm85'&&c===p.colors[0]:false,key=[c,dye,shiny].join();
 if(cv.dataset.look===key)return;cv.dataset.look=key;const n=dye?2:0,[body,ink]=await Promise.all([markGet('pic'+n+r.id,r.pic[n]),markGet('pic'+(n+1)+r.id,r.pic[n+1])]);if(cv.dataset.look!==key)return;
 const w=cv.width,h=cv.height,t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d'),y=cv.getContext('2d');
 x.drawImage(ink,0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,w,h);
 if(shiny){const g=x.createLinearGradient(0,0,w,0);[[0,'#333'],[.2,'#fff'],[.36,'#777'],[.52,'#444'],[.7,'#eee'],[1,'#333']].forEach(q=>g.addColorStop(...q));x.globalCompositeOperation='overlay';x.globalAlpha=.6;x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=1}
 y.globalCompositeOperation='source-over';y.clearRect(0,0,w,h);y.drawImage(body,0,0,w,h);y.globalCompositeOperation='lighter';y.drawImage(t,0,0);y.globalCompositeOperation='destination-in';y.drawImage(body,0,0,w,h);y.globalCompositeOperation='source-over'}
function renderRack(){const el=$('#rack');if(!el||!el.childElementCount)return;/* nothing to draw until the pens are first opened */
 const p=rackPen||pen,r=rackOf(p),lock=penLocked(p),dry=needsInk(p);
 for(const b of el.children){const q=PENS.find(z=>z.id===b.dataset.id),k=rackOf(q);b.setAttribute('aria-pressed',q===p);dressPen(q,k,b.firstElementChild);b.setAttribute('aria-label',`${k.name}, ${k.mm} mm${penLocked(q)?', locked':''}`)}
 $('#pnName').textContent=r.name;$('#pnSize').textContent=r.mm+' mm';$('#pnLine').textContent=r.line+(!lock&&dry?'. Empty':'');
 const pr=payPrice();$('#penGo').textContent=lock?'Unlock all pens'+(pr?' for '+pr:''):dry?'Fill with ink':'Use this pen';
 $('#penSet').hidden=lock||p!==pen||dry;const own=!(p.empty||p.fillReq),nm=String(p.inkLabel||'').replace(/ \(.*\)/,'').replace(/^./,c=>c.toUpperCase());$('#pnDot').style.background=inkIn(p);$('#pnInkN').textContent=nm||'Ink';$('#penInk').disabled=own;$('#pnInkGo').hidden=own;$('#hint').hidden=$('#penSet').hidden;$('#penShake').hidden=!p.shake;drawMark(p,r)}
function takePen(p){if(p===pen)return;pen=p;color=pen.colors[0];renderColors();renderReact();renderTop();save()}
function openPens(){buildRack();rackPen=pen;renderRack();openSheet('penSheet')}
$('#rack').addEventListener('click',e=>{const b=e.target.closest('.rpen');if(!b)return;const p=PENS.find(q=>q.id===b.dataset.id);if(!p)return;const again=p===(rackPen||pen);rackPen=p;
 if(again){$('#penGo').click();return}/* a second tap picks it up */if(!penLocked(p))takePen(p);renderRack()});
$('#penGo').addEventListener('click',()=>{const p=rackPen||pen;if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 takePen(p);if(needsInk(p)){openInk();return}goMarker();closeSheets();if(p.shake&&p.mix<.6)toast(rackOf(p).name+': shake it first')});
$('#penInk').addEventListener('click',()=>openInk());$('#penShake').addEventListener('click',()=>shake());$('#penX').addEventListener('click',()=>closeSheets());
