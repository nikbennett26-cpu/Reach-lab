/* ---------- boot ---------- */
try{ensureStd()}catch(_){}
/* RZ30: one pen, every colour of the range. Flat colours are its oil paint; the metallic and shiny swatches swap the paint in
   the barrel for metal-flake paint or mirror chrome, made by the same brew chemistry as everything else */
try{const p=PENS.find(q=>q.id==='bpm85');if(p){const mk=rc=>{const r=mixRead({base:'paint',pot:75,bind:28,thin:30,pigs:new Set(rc),add:new Set(),amt:{}});return {ink:r.t,props:r.pr}};p._var={oil:{ink:'oil',props:null},chrome:mk(['alu'])};applyColInk()}}catch(e){console.warn('rz30',e)}
try{const st=JSON.parse(localStorage.getItem('mtb')||'{}');try{ensureStd()}catch(_){}for(const p of PENS)if(p.empty||p.fillReq){const b=st.fills&&BOTTLES.find(q=>q.id===(st.fills[p.id]==='std-alcohol-violet'?'std-black-vio':st.fills[p.id]))/* a pen left full of the old purple now holds the stain */;if(b)fillPen(p,b,true);else p.life=0}if(pen.fill)color=pen.colors.includes(st.color)?st.color:pen.colors[0]}catch(e){}
try{localStorage.setItem('rlDef46','1');localStorage.setItem('rlDef47','1');save()}catch(_){}

renderRack();renderColors();renderSurfs();renderTop();doLayout();renderReact();
try{localStorage.removeItem('rlPerf')}catch(_){}/* the frame-time readout was a test: gone, and a saved 'on' setting is cleared */


