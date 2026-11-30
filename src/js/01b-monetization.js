/* ---------- monetization: freemium content packs ----------
   Gating structure only — no real store billing wired in yet. "Unlock" is a stub: it grants the
   pack locally and persists it, so the UI, lock badges, and flow are all real; swap ownPack's body
   for a Google Play Billing purchase call (and verify server-side) when the app is store-ready.
   Core drawing/writing stays free forever. Packs only gate extra Brew Lab additives, walls, and a
   couple of specialty pens. */
const PACKS=[
 {id:'pack_bite_stain',name:'Bite & Stain Pack',price:'£1.49',
  desc:'The hard-staining and metal-biting additives: violet & blue boosters, brake fluid, acid bite, rust etch, silver darkener and Garvey ink.',
  add:['vio','oil','dot3','meth','xylene','mek','acid','fecl','agno3','garvey']},
 {id:'pack_body_finish',name:'Body & Finish Pack',price:'£1.49',
  desc:'Body and finish additives: tar, rosin, Penetrol, gel thickener, beeswax and silicone.',
  add:['bitu','rosin','fish','silica','wax','silic']},
 {id:'pack_special_fx',name:'Special Effects Pack',price:'£0.99',
  desc:'The novelty finishes: UV brightener, colour-shift and glass etch.',
  add:['uv','shift','etch']},
 {id:'pack_extra_walls',name:'Extra Walls Pack',price:'£0.99',
  desc:'Extra wall surfaces to tag on, starting with the glass window.',
  surf:['glass']},
 {id:'pack_correction_pen',name:'Correction Pen',price:'£0.99',
  desc:'The fine 1 mm correction pen — thick white solvent fluid for clean-up lines and highlights.',
  pen:['tippex']}
];
let OWNED=new Set();
try{OWNED=new Set(JSON.parse(localStorage.getItem('rlOwnedPacks')||'[]'))}catch(_){}
function isPackOwned(id){return OWNED.has(id)}
function packFor(kind,id){for(const p of PACKS)if(p[kind]&&p[kind].includes(id))return p;return null}
function isAddLocked(id){const p=packFor('add',id);return p&&!isPackOwned(p.id)?p:null}
function isSurfLocked(id){const p=packFor('surf',id);return p&&!isPackOwned(p.id)?p:null}
function isPenLocked(id){const p=packFor('pen',id);return p&&!isPackOwned(p.id)?p:null}
function ownPack(id){if(OWNED.has(id))return;OWNED.add(id);try{localStorage.setItem('rlOwnedPacks',JSON.stringify([...OWNED]))}catch(_){}
 const p=PACKS.find(q=>q.id===id);if(typeof toast==='function')toast(p?`${p.name} unlocked`:'Unlocked');
 if(typeof renderSurfs==='function')try{renderSurfs()}catch(_){}
 if(typeof renderMix==='function')try{renderMix()}catch(_){}
 if(typeof renderRack==='function')try{renderRack()}catch(_){}
}
function showUnlockModal(pack){
 if(!pack)return;
 const ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:20px';
 const card=document.createElement('div');
 card.style.cssText="max-width:340px;width:100%;background:#141414;border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:20px;color:#f2f0ea;font-family:Barlow,system-ui,sans-serif;text-align:left";
 card.innerHTML=`<div style="font:700 20px/1.2 'Barlow Condensed',sans-serif;text-transform:uppercase;margin-bottom:6px">${pack.name}</div>`+
  `<div style="font-size:14px;line-height:1.45;color:#b7b4ac;margin-bottom:16px">${pack.desc}</div>`+
  `<div style="display:flex;gap:10px;align-items:center">`+
  `<button data-act="buy" style="flex:1;min-height:46px;border:1px solid #ff3d1f;background:#ff3d1f;color:#fff;border-radius:8px;font:700 15px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">Unlock · ${pack.price}</button>`+
  `<button data-act="x" style="min-height:46px;padding:0 16px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#cfccc4;border-radius:8px;font:600 14px Barlow,sans-serif;cursor:pointer">Not now</button>`+
  `</div><div style="font-size:11px;color:#7c7a74;margin-top:12px">Test build — this unlocks instantly without a real charge.</div>`;
 ov.append(card);document.body.append(ov);
 ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});
 card.querySelector('[data-act="x"]').addEventListener('click',()=>ov.remove());
 card.querySelector('[data-act="buy"]').addEventListener('click',()=>{ownPack(pack.id);ov.remove()});
}
window.__rlPacks=()=>({PACKS,OWNED:[...OWNED]});
