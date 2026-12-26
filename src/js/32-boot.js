/* ---------- boot ---------- */
try{ensureStd()}catch(_){}
/* RZ30: one pen, every colour of the range. Flat colours are its oil paint; the metallic and shiny swatches swap the paint in
   the barrel for metal-flake paint or mirror chrome, made by the same brew chemistry as everything else */
try{const p=PENS.find(q=>q.id==='bpm85');if(p){const mk=rc=>{const r=mixRead({base:'paint',pot:75,bind:28,thin:30,pigs:new Set(rc),add:new Set(),amt:{}});return {ink:r.t,props:r.pr}};p._var={oil:{ink:'oil',props:null},chrome:mk(['alu'])};applyColInk()}}catch(e){console.warn('rz30',e)}
try{const st=JSON.parse(localStorage.getItem('mtb')||'{}');try{ensureStd()}catch(_){}for(const p of PENS)if(p.empty||p.fillReq){const b=st.fills&&BOTTLES.find(q=>q.id===(st.fills[p.id]==='std-alcohol-violet'?'std-black-vio':st.fills[p.id]))/* a pen left full of the old purple now holds the stain */;if(b)fillPen(p,b,true);else p.life=0}if(pen.fill)color=pen.colors.includes(st.color)?st.color:pen.colors[0]}catch(e){}
try{localStorage.setItem('rlDef46','1');localStorage.setItem('rlDef47','1');save()}catch(_){}

renderRack();renderColors();renderSurfs();renderTop();doLayout();renderReact();
try{localStorage.removeItem('rlPerf')}catch(_){}/* the frame-time readout was a test: gone, and a saved 'on' setting is cleared */
/* On the website the wall on show and the brush textures come as files of their own (05a-wall-fetch.js). Nothing can be written until they are here: ink laid on a wall
   whose photo comes in afterwards would stay mixed with the plain one. Everything else follows quietly once the wall is up. */
const artReady743=(()=>{const web=i=>i&&!/^data:/.test(i.src),tex=[_AIR218,..._SLAM219,..._SPL].map(q=>q.i).concat(Object.values(_WEAR)).filter(web);if(!tex.length&&!wallArt743(cur.id))return null;
 const box=document.createElement('div');box.id='artWait743';box.setAttribute('role','status');document.querySelector('.app').append(box);const shut=e=>{if(!e.target.closest||!e.target.closest('#intro'))e.stopImmediatePropagation()};addEventListener('pointerdown',shut,true);const slow=setTimeout(()=>{box.textContent='Loading the wall'},600);
 const loaded=i=>i.complete?Promise.resolve():new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})});
 return new Promise(done=>{const go=()=>Promise.all([wallArt743(cur.id),...tex.map(loaded)]).then(()=>{clearTimeout(slow);dirty=true;done();
  /* the cover stays until a saved tag is back too: a tap on it used to count as a new line, and a new line calls the restore off */const t0=performance.now(),off=()=>{if(!rlRestored&&performance.now()-t0<5000){setTimeout(off,40);return}requestAnimationFrame(()=>requestAnimationFrame(()=>{removeEventListener('pointerdown',shut,true);box.remove()}))};off()},()=>{clearTimeout(slow);box.textContent='The wall didn’t load. Check your connection, then tap here';box.onclick=()=>{box.onclick=null;box.textContent='Loading the wall';go()}});go()})})();
/* the pen screen's pictures, so it opens complete */
if(artReady743)artReady743.then(()=>setTimeout(async()=>{const l=[...new Set(@@PENART@@)];const one=async()=>{for(let u;(u=l.shift());){const i=new Image();i.src=u;await i.decode().catch(()=>{})}};await Promise.all([one(),one(),one(),one()])},300));
