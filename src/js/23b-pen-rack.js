/* PEN RACK: every pen stands on one ledge at its true size against the others (w and h are millimetres).
   Tap a pen and it lifts, with its own line drawn underneath. The line pictures are the app's own ink. */
const RACK=[
 {id:'eptneedle1',name:'Fine tip',mm:'1',line:'Thin and sharp',w:12.8,h:131.4,img:'@@DATAURI:image/webp:pen-eptneedle1.webp@@',mark:'@@DATAURI:image/webp:mark-eptneedle1.webp@@'},
 {id:'eptbullet3',name:'Bullet',mm:'3',line:'Even, round line',w:15.2,h:128.8,img:'@@DATAURI:image/webp:pen-eptbullet3.webp@@',mark:'@@DATAURI:image/webp:mark-eptbullet3.webp@@'},
 {id:'otr4001e',name:'Pocket bullet',mm:'8',line:'Fat, soft edge',w:18.0,h:103.8,img:'@@DATAURI:image/webp:pen-otr4001e.webp@@',mark:'@@DATAURI:image/webp:mark-otr4001e.webp@@'},
 {id:'eptchisel8',name:'Chisel',mm:'8',line:'Thick and thin',w:23.0,h:125.9,img:'@@DATAURI:image/webp:pen-eptchisel8.webp@@',mark:'@@DATAURI:image/webp:mark-eptchisel8.webp@@'},
 {id:'bpm85',name:'RZ30',mm:'8.5',line:'Dense, covers anything',w:22.2,h:141.9,img:'@@DATAURI:image/webp:pen-bpm85.webp@@',mark:'@@DATAURI:image/webp:mark-bpm85.webp@@'},
 {id:'tippex',name:'Correction pen',mm:'1.3',line:'White fluid, metal tip',w:27.5,h:117.5,img:'@@DATAURI:image/webp:pen-tippex.webp@@',mark:'@@DATAURI:image/webp:mark-tippex.webp@@'},
 {id:'otr8001',name:'Metal tip',mm:'2',line:'Wet, raised line',w:27.8,h:75.8,img:'@@DATAURI:image/webp:pen-otr8001.webp@@',mark:'@@DATAURI:image/webp:mark-otr8001.webp@@'},
 {id:'eptroller3',name:'Rollerball',mm:'3',line:'Fast and flooded',w:31.0,h:137.0,img:'@@DATAURI:image/webp:pen-eptroller3.webp@@',mark:'@@DATAURI:image/webp:mark-eptroller3.webp@@'},
 {id:'eptm05',name:'Squeezer',mm:'5',line:'Loads of drips',w:25.6,h:131.9,img:'@@DATAURI:image/webp:pen-eptm05.webp@@',mark:'@@DATAURI:image/webp:mark-eptm05.webp@@'}];
let rackPen=null;/* the pen being looked at: a locked one can be looked at without being picked up */
const rackOf=p=>RACK.find(r=>r.id===p.id)||{name:penNm(p),mm:String(p.w),line:'',w:0,h:0};
const needsInk=p=>!!((p.empty||p.fillReq)&&(!p.fill||p.life<=0));
function payPrice(){let pr='';try{pr=window.RLBilling&&window.RLBilling.price?String(window.RLBilling.price()||''):''}catch(_){}return pr||(stripeReady()?'\u00a31.99':'')}
function buildRack(){const el=$('#rack');if(el.childElementCount)return;
 el.innerHTML=RACK.filter(r=>PENS.some(p=>p.id===r.id)).map(r=>`<button class="rpen" type="button" data-id="${r.id}" style="--w:${r.w};--h:${r.h}"><img src="${r.img}" alt="" draggable="false"><b>${r.mm}</b></button>`).join('')}
/* the line picture is white paint (silver for the RZ30); tint it to what is really in the pen, on a pale wall when the ink is dark */
const markIm={};let markSeq=0;
function drawMark(p,r){const cv=$('#pnMark');if(!cv)return;const seq=++markSeq,x=cv.getContext('2d');if(!r.mark){x.clearRect(0,0,cv.width,cv.height);return}
 const im=markIm[r.id]||(markIm[r.id]=Object.assign(new Image(),{src:r.mark}));
 const go=()=>{if(seq!==markSeq)return;const W0=cv.width,H0=cv.height,c=needsInk(p)?null:p===pen?color:p.colors[0],own=!c||c===PENS.find(q=>q.id===r.id).colors[0]&&(r.id==='bpm85'||r.id==='tippex');
  const dark=!own&&lum(hex(c))<.2;cv.classList.toggle('pale',dark);x.clearRect(0,0,W0,H0);const w=W0*.92,h=w*im.height/im.width,X=(W0-w)/2,Y=(H0-h)/2;
  x.drawImage(im,X,Y,w,h);if(!own){x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(X,Y,w,h);x.globalCompositeOperation='destination-in';x.drawImage(im,X,Y,w,h);x.globalCompositeOperation='source-over'}};
 if(im.complete&&im.naturalWidth)go();else im.addEventListener('load',go,{once:true})}
function renderRack(){const el=$('#rack');if(!el||!el.childElementCount)return;/* nothing to draw until the pens are first opened */
 const p=rackPen||pen,r=rackOf(p),lock=penLocked(p),dry=needsInk(p);
 for(const b of el.children){const q=PENS.find(z=>z.id===b.dataset.id),k=rackOf(q);b.setAttribute('aria-pressed',q===p);b.setAttribute('aria-label',`${k.name}, ${k.mm} mm${penLocked(q)?', locked':''}`)}
 $('#pnName').textContent=r.name;$('#pnSize').textContent=r.mm+' mm';$('#pnLine').textContent=r.line+(lock?'':dry?'. Empty':(p.empty||p.fillReq)&&p.inkLabel&&!/empty/i.test(p.inkLabel)?'. '+p.inkLabel.replace(/ \(.*\)/,'').replace(/^./,c=>c.toUpperCase()):'');
 const pr=payPrice();$('#penGo').textContent=lock?'Unlock all pens'+(pr?' for '+pr:''):dry?'Fill with ink':'Use this pen';
 $('#penSet').hidden=lock||p!==pen||dry;$('#penInk').hidden=!(p.empty||p.fillReq)||dry;$('#penShake').hidden=!p.shake;drawMark(p,r)}
function takePen(p){if(p===pen)return;pen=p;color=pen.colors[0];renderColors();renderReact();renderTop();save()}
function openPens(){buildRack();rackPen=pen;renderRack();openSheet('penSheet')}
$('#rack').addEventListener('click',e=>{const b=e.target.closest('.rpen');if(!b)return;const p=PENS.find(q=>q.id===b.dataset.id);if(!p)return;const again=p===(rackPen||pen);rackPen=p;
 if(again){$('#penGo').click();return}/* a second tap picks it up */if(!penLocked(p))takePen(p);renderRack()});
$('#penGo').addEventListener('click',()=>{const p=rackPen||pen;if(penLocked(p)){showPay('Unlock to use every pen. The 8 mm marker, 3 mm rollerball squeezer and RZ30 are free.');return}
 takePen(p);if(needsInk(p)){openInk();return}goMarker();closeSheets();if(p.shake&&p.mix<.6)toast(rackOf(p).name+': shake it first')});
$('#penInk').addEventListener('click',()=>openInk());$('#penShake').addEventListener('click',()=>shake());$('#penX').addEventListener('click',()=>closeSheets());
