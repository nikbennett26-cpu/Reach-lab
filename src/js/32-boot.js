/* ---------- boot ---------- */
try{ensureStd()}catch(_){}
/* pre-filled broad markers: their metallic paints come from the same brew chemistry as everything else (flake paint / mirror chrome) */
try{for(const [id,rc] of [['bpm85m',{base:'paint',pot:75,bind:28,thin:30,pigs:['alu','tio2','nig']}],['bpm85s',{base:'paint',pot:75,bind:28,thin:30,pigs:['alu']}]]){const p=PENS.find(q=>q.id===id);if(!p)continue;const m={base:rc.base,pot:rc.pot,bind:rc.bind,thin:rc.thin,pigs:new Set(rc.pigs),add:new Set(),amt:{}},r=mixRead(m);p.ink=r.t;p.props=r.pr;p.humect=0;p.gloss=0;p.shift=0}}catch(e){console.warn('prefill',e)}
try{const st=JSON.parse(localStorage.getItem('mtb')||'{}');for(const p of PENS)if(p.empty||p.fillReq){const b=st.fills&&BOTTLES.find(q=>q.id===st.fills[p.id]);if(b)fillPen(p,b,true);else p.life=0}if(pen.fill)color=pen.colors.includes(st.color)?st.color:pen.colors[0]}catch(e){}
try{localStorage.setItem('rlDef46','1');localStorage.setItem('rlDef47','1');save()}catch(_){}

renderTypes();renderBrands();renderRack();renderColors();renderSurfs();renderTop();doLayout();renderReact();
try{localStorage.removeItem('rlPerf')}catch(_){}/* the frame-time readout was a test: gone, and a saved 'on' setting is cleared */


