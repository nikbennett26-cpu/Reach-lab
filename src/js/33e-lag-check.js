/* LAG CHECK (Settings → App & help): a small readout that measures where the time goes on this phone, so a lag can be fixed from numbers rather than guesses.
   Shows, per second: frames, average and worst frame time, how long the finger waits before its move is drawn, time spent in the main drawing steps, and GPU read-backs (getImageData), which stall the phone's graphics. */
(function(){
 const LG={on:false,box:null,t0:0,fr:[],ev:[],lat:[],fn:{},gi:[0,0],pi:[0,0],di:[0,0],lastEv:null,pend:null,hold:null};
 const NAMES=['frameBody','compose','lightLayers','runDrips','wetStep','flushPen','drawShine','drawLight','stamp','seg','smearDry','dtxBuild','endBody'];
 const orig={};let wrapped=false;
 function wrap(){if(wrapped)return;wrapped=true;
  for(const n of NAMES){try{const f=eval(n);if(typeof f!=='function')continue;orig[n]=f;const w=function(){if(!LG.on)return f.apply(this,arguments);const t=performance.now();try{return f.apply(this,arguments)}finally{LG.fn[n]=(LG.fn[n]||0)+performance.now()-t}};eval(n+'=w')}catch(_){}}
  const C=CanvasRenderingContext2D.prototype;for(const[k,acc]of[['getImageData','gi'],['putImageData','pi'],['drawImage','di']]){const f=C[k];C[k]=function(){if(!LG.on)return f.apply(this,arguments);const t=performance.now();try{return f.apply(this,arguments)}finally{LG[acc][0]++;LG[acc][1]+=performance.now()-t}}}
  addEventListener('pointermove',e=>{if(LG.on&&down&&LG.pend==null)LG.pend=e.timeStamp},true);
  addEventListener('pointerdown',e=>{if(LG.on){LG.pend=e.timeStamp;if(e.pointerType==='touch')LG.touch=Math.round(e.width||0)+'\u00d7'+Math.round(e.height||0)}},true);
  }
 let lagRAF=0;const tick=now=>{lagRAF=0;if(!LG.on)return;if(LG.prev)LG.fr.push(now-LG.prev);LG.prev=now;if(LG.pend!=null){const l=now-LG.pend;if(l>=0&&l<5000)LG.lat.push(l);LG.pend=null}if(now-LG.t0>1000)show(now);if(LG.on)lagRAF=requestAnimationFrame(tick)};
 const med=a=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1]},mx=a=>a.length?Math.max(...a):0,f0=v=>Math.round(v);
 function show(now){const dt=(now-LG.t0)/1000;LG.t0=now;const fr=LG.fr,lat=LG.lat;
  const top=Object.entries(LG.fn).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+f0(v/dt));
  const s=cur&&cur.id||'?',sz=cv.width+'×'+cv.height+' @'+(Math.round(dpr*100)/100);
  const line1=s+' · '+sz+(down?' · drawing':'')+(LG.touch?' · touch '+LG.touch+' px (palm over 80)':'');
  const line2=f0(fr.length/dt)+' fps · frame '+f0(med(fr))+' / worst '+f0(mx(fr))+' ms';
  const line3=lat.length?'finger→draw '+f0(med(lat))+' / worst '+f0(mx(lat))+' ms':'finger→draw —';
  const line4='read-backs '+LG.gi[0]+' ('+f0(LG.gi[1]/dt)+' ms/s) · uploads '+LG.pi[0]+' ('+f0(LG.pi[1]/dt)+') · drawImage '+f0(LG.di[1]/dt)+' ms/s';
  const line5='ms/s: '+top.join(' · ');
  const keep=down||lat.length;/* hold the last drawing second on screen after lifting, so it can be screenshotted */
  const txt=[line1,line2,line3,line4,line5].join('\n');if(keep)LG.hold=txt;
  LG.box.textContent=txt+(LG.hold&&!keep?'\n— last drawing second —\n'+LG.hold:'');
  LG.fr=[];LG.lat=[];LG.fn={};LG.gi=[0,0];LG.pi=[0,0];LG.di=[0,0]}
 function set(on){LG.on=on;LG.prev=0;LG.pend=null;if(on){if(!lagRAF)lagRAF=requestAnimationFrame(tick)}else if(lagRAF){cancelAnimationFrame(lagRAF);lagRAF=0}try{localStorage.setItem('rlLag',on?'1':'0')}catch(_){}
  if(on){wrap();if(!LG.box){const b=document.createElement('pre');b.id='lagBox';b.style.cssText='position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:99999;margin:0;padding:6px 8px;font:11px/1.35 ui-monospace,monospace;color:#9f9;background:rgba(0,0,0,.72);border-radius:8px;pointer-events:none;white-space:pre-wrap;max-width:calc(100vw - 12px)';document.body.appendChild(b);LG.box=b}LG.box.hidden=false;LG.t0=performance.now();LG.box.textContent='lag check: draw a few lines'}else if(LG.box)LG.box.hidden=true;
  const btn=$('#lagBtn');if(btn){btn.textContent=on?'Lag check: on':'Lag check: off';btn.setAttribute('aria-pressed',on)}}
 const btn=$('#lagBtn');if(btn)btn.addEventListener('click',()=>set(!LG.on));
 try{if(localStorage.getItem('rlLag')==='1')set(true)}catch(_){}
 window.__rlLag=set;
})();
