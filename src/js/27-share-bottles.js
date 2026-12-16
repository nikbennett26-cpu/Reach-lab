/* ---------- share: caption the image, use the phone's share sheet, else show it to long-press ---------- */
let dlNS=null,shareFile=null;(async()=>{try{if(window.claude&&claude.use)dlNS=await claude.use('downloads')}catch(_){}})();
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function captioned(srcs,cap){const ims=(await Promise.all(srcs.map(loadImg))).filter(Boolean);if(!ims.length)return null;const h=Math.max(...ims.map(i=>i.height)),gap=ims.length>1?Math.round(h*.02):0,w=ims.reduce((a,i)=>a+i.width*(h/i.height),0)+gap*(ims.length-1);
 const c=document.createElement('canvas');c.width=Math.round(w);c.height=h;const x=c.getContext('2d');x.fillStyle='#0b0b0b';x.fillRect(0,0,c.width,h);let px0=0;for(const i of ims){const iw=i.width*(h/i.height);x.drawImage(i,px0,0,iw,h);px0+=iw+gap}
 const fs=Math.max(14,Math.round(h*.026)),g=x.createLinearGradient(0,h-fs*4,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,h-fs*4,c.width,fs*4);
 x.font=`700 ${fs}px 'Barlow Condensed',sans-serif`;x.fillStyle='#f2efe8';x.textBaseline='bottom';x.fillText('HANDSTYLE STUDIO',fs*.8,h-fs*1.75);x.font=`500 ${Math.round(fs*.78)}px Barlow,sans-serif`;x.fillStyle='rgba(242,239,232,.82)';x.fillText(cap,fs*.8,h-fs*.6);
 return c.toDataURL('image/jpeg',.9)}
async function shareImg(url,name){try{const blob=await (await fetch(url)).blob(),file=new File([blob],name,{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Handstyle Studio'});return}}catch(e){if(e&&e.name==='AbortError')return}
 shareFile={url,name};const v=$('#shareView');$('#shareImg').src=url;$('#shareDl').hidden=false;v.hidden=false}
async function shareWall(){const cap=`${cur.name} · ${fmtT(new Date().toISOString())}`;const u=await captioned([bookSnap(true)],cap);if(u)shareImg(u,'handstyle-studio-wall.jpg')}


/* fast-forward every drying process on the wall */
let fastDry=false,dryLit=false,dryHold=0;
function dryNow(){
 const wasWet=wetSet.has(cur.id);if(wasWet){wetSet.delete(cur.id);bands[0].s=V(cur);renderSurfs();renderReact();save()}
 fastDry=true;dirty=true;dryHold=performance.now()+1500;if(window.HSPhysicsV7&&!window.HSPhysicsV9){for(let i=drips.length-1;i>=0;i--){const d=drips[i];if(!d._run&&!d.em&&!d.soft&&!d.wash&&!d.et&&!d.led){drips.splice(i,1);continue}d.srcCell=-1;if(!d.soft&&!d.wash&&!d.et&&!d.led&&d.rh)d.ev=Math.max(d.ev||0,.55)}}/* the buff's wet solvent on the wall dries off too */try{if(!window.HSPhysicsV9){if(fw)for(let i=0;i<fw.length;i++)if(fw[i]>0)fw[i]*=.2;if(wg)for(let i=0;i<wg.length;i++)wg[i]*=.2}}catch(_){}try{/* everything on the wall is now drying: nothing counts as wet ink any more, so the next lines dry with their own rings */if(!window.HSPhysicsV9){window.__dyeUpT=0;if(typeof WID!=='undefined'&&WID){WID.x.clearRect(0,0,WID.c.width,WID.c.height);WID.t=0}}}catch(_){}
 toast(wasWet?'Wall drying off — speeding up ink cure…':'Fast-drying…');
}

function fmtT(t){const d=new Date(t);return d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}

const BOTTLES=[];
/* old Brew Lab mixes are not loaded while the Brew Lab is off (they stay saved for when it comes back) */
/* brews saved before the buff took the brew's own colour: give them that colour too (after the colourant tables exist) */setTimeout(()=>{try{for(const b of BOTTLES)if(b&&b.recipe&&b.props&&b.props.buff)b.props.buff.tint=mixColor(recipeM(b.recipe))}catch(_){}},0);
/* an empty squeezer stops calling itself empty once it has ink in it */
function penNm(p){const n=p.name||'';return p.empty&&p.fill&&(p.life??1)>0?n.replace(/^Empty\s+/i,'').replace(/^./,c=>c.toUpperCase()):n}
function fillPen(p,b,quiet){if(!p||!b||!INK[b.ink]||!Array.isArray(b.colors)||!b.colors.length)return;if(!quiet)setTimeout(()=>{try{goMarker()}catch(_){}},0);if(p&&p.kinds&&b&&b.kind&&!p.kinds.includes(b.kind)){/* this pen only takes paint: swap in the same colour of paint */try{ensureStd()}catch(_){}const c=(String(b.id).match(/-([a-z]+)$/)||[])[1],r=BOTTLES.find(q=>q.id==="std-paint-"+c)||BOTTLES.find(q=>q.id==="std-paint-white");if(r)b=r}p.humect=b.humect||0;p.gloss=b.gloss||0;p.ruff=b.ruff||0;p.shift=b.shift||0;p.props=b.props?Object.assign({},b.props):null;if(p.squeeze)p.sat=0;if(b.juice&&p.valve)p.flow=Math.min(1.5,.9+b.juice*.6);p.fill=b.id;p.ink=b.ink;p.dryCol=b.dryCol||null;p.colors=b.colors.slice();p.inkLabel=b.label;p.shake=b.shake||p.ball?1:0;p.mix=p.shake?.12:1;/* the empty bullet has its own mixing ball: a fresh fill needs shaking */if(!quiet){p.life=1;p.flow=.35}if(p===pen&&!quiet){color=p.colors[0];renderRack();renderColors();renderReact();renderTop();save()}}
function showRefills(msg){renderFill();openSheet('penSheet');const fb=$('#fillBox');if(!fb||fb.hidden)return;requestAnimationFrame(()=>{fb.scrollIntoView({block:'start',behavior:'smooth'});fb.classList.remove('pulse');void fb.offsetWidth;fb.classList.add('pulse')});if(msg)toast(msg)}
