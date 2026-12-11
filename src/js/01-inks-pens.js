/* ---------- inks & pens ---------- */
const INK={
 oil:{label:'Oil-based paint (valve)',opacity:.97,bead:.12,bleed:.25,tau:5,raise:.28,comp:'source-over',rem:[.03,0],drip:.4},
 water:{label:'Water-based pigment paint (valve)',opacity:.9,bead:.45,bleed:.45,tau:3,raise:.12,comp:'source-over',rem:[.45,.04],drip:.6},
 alcohol:{label:'Alcohol-based dye ink (felt)',opacity:.92,bead:.25,bleed:1,tau:.8,raise:0,comp:'multiply',rem:[.12,.01],drip:1},
 fluid:{fluid:1,label:'Solvent correction fluid (squeeze)',opacity:1,bead:.05,bleed:.02,tau:4,raise:.5,comp:'source-over',rem:[.25,.06],drip:.04},
 alcpaint:{label:'Alcohol-based opaque paint',opacity:.95,bead:.3,bleed:.35,tau:1.5,raise:.15,comp:'source-over',rem:[.15,.02],drip:1},
 stain:{label:'Hard-staining alcohol dye ink',opacity:.95,bead:.12,bleed:.6,tau:1,raise:0,comp:'source-over',rem:[.02,0],drip:1.4},
 bleed:{label:'Bleed-thru alcohol dye ink',opacity:.94,bead:.15,bleed:.55,tau:1.1,raise:0,comp:'source-over',rem:[.02,0],drip:1.1},
 flow:{label:'Alcohol-based high-gloss ink',opacity:.97,bead:.15,bleed:.5,tau:1.2,raise:.05,comp:'source-over',rem:[.05,0],drip:1.3,gloss:1},
 chrome:{label:'Alcohol-based mercury chrome paint',opacity:.97,bead:.25,bleed:.15,tau:2,raise:.2,comp:'source-over',rem:[.2,.02],drip:.5,chrome:1}
};
/* the pen catalogue: one generic pen per distinct behaviour, in its off-the-shelf state (capped, settled, valve dry) */
const PENS=[
{"id":"eptm05","brand":"","name":"Empty squeezer 5 mm","model":"Mini","tip":"round","w":5,"ink":"alcohol","empty":1,"squeeze":1,"inkLabel":"Empty — fill with an ink","colors":["#dfe2e6"],"barrel":"#e4e7ea","band":"#111","cap":35,"width":"5 mm round Flowtex squeeze tip","best":["glass","plastic"],"bestTxt":"Depends on the ink you fill it with","facts":["Empty Squeezer Mini 05 — holds 35 ml. Fill it from the ink bottles below.","Refill any time; a new ink replaces the old one."],"flow":0.9,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"shake":1,"ball":1},
{"id":"ept10","brand":"","name":"Empty squeezer 10 mm","model":"Soft squeezer","tip":"round","w":10,"ink":"alcohol","empty":1,"squeeze":1,"inkLabel":"Empty — fill with an ink","colors":["#dfe2e6"],"barrel":"#e4e7ea","band":"#111","cap":70,"width":"10 mm round Flowtex squeeze tip","best":["glass","plastic"],"bestTxt":"Depends on the ink you fill it with","facts":["Empty Squeezer 10 — holds 70 ml. Fill it from the ink bottles below.","Refill any time; a new ink replaces the old one."],"flow": 0.85,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"shake":1,"ball":1},
{"id":"ept15","brand":"","name":"Empty squeezer 15 mm","model":"Soft squeezer","tip":"round","w":15,"ink":"alcohol","empty":1,"squeeze":1,"inkLabel":"Empty — fill with an ink","colors":["#dfe2e6"],"barrel":"#e4e7ea","band":"#111","cap":85,"width":"15 mm round Flowtex squeeze tip","best":["glass","plastic"],"bestTxt":"Depends on the ink you fill it with","facts":["Empty Squeezer 15 — holds 85 ml. Fill it from the ink bottles below.","Refill any time; a new ink replaces the old one."],"flow": 0.95,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"shake":1,"ball":1},
{"id":"tippex","brand":"","name":"Correction pen","model":"Shake & squeeze","tip":"needle","w":1.3,"ink":"fluid","valve":0,"shake":1,"wet":"fast","colors":["#fbfbf8"],"barrel":"#2a2a2e","band":null,"iconShape":"pointbottle","width":"Fine metal tip (≈1.3 mm sim estimate; not in the SDS)","facts":["Polymer fluid in a heptane / light-naphtha solvent rated “extremely volatile” — dries faster than Micro Correct here.","Thick (viscosity over 60 mm²/s) and dense (SG 1.25): lays a raised film, and the pigment settles — shake the mixing ball first.","Practically insoluble in water (0.1 g/l)."],"sds":"SDS: highly flammable, flash point −8 to 2.7 °C; toxic to aquatic life — don’t empty into drains. The sheet dates from 2005, so check for a current version.","flow":0.9,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"squeeze":1,"metal":1,"inkLabel":"White solvent correction fluid","ball":1,"bestTxt":"Almost anything — glass, plastic, painted metal, concrete"},
{"id":"eptchisel8","brand":"","name":"Empty chisel marker 8 mm","model":"Chisel","tip":"chisel","w":8,"th":2.5,"ink":"alcohol","empty":1,"valve":1,"inkLabel":"Empty — fill with an ink","colors":["#dfe2e6"],"barrel":"#2b2b2b","band":null,"body":"Pump-action valve body, empty — fill it with any ink","width":"8 mm chisel tip, pump valve","best":["glass","plastic"],"bestTxt":"Depends on the ink you fill it with","facts":["Broad chisel marker for outlines and fills.","Works with most inks and paints — fill it from the ink bottles below."],"flow":0.12,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"shake":1,"ball":1},
{"id":"eptchisel15","brand":"","name":"Empty chisel marker 15 mm","model":"Chisel","tip":"chisel","w":15,"th":5,"ink":"alcohol","empty":1,"valve":1,"inkLabel":"Empty — fill with an ink","colors":["#dfe2e6"],"barrel":"#2b2b2b","band":null,"body":"Pump-action valve body, empty — fill it with any ink","width":"15 mm wide chisel tip, pump valve","best":["glass","plastic"],"bestTxt":"Depends on the ink you fill it with","facts":["Extra-broad chisel marker for block lettering.","Works with most inks and paints — fill it from the ink bottles below."],"flow":0.12,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"shake":1,"ball":1},
{"id":"bpm85","brand":"","name":"RZ30 8.5 mm","model":"RZ30","tip":"chisel","w":8.5,"th":4,"ink":"oil","valve":1,"ball":1,"shake":1,"inkLabel":"Oil-based xylene paint","colors":["#c0c5ca","#f4f3ee","#141414","#d4261d","#1c4fb5","#f2c400"],"barrel":"#c9cdd2","band":"#141414","body":"Aluminium barrel, pump valve, mixing ball, pre-filled with oil-based paint","width":"8.5 mm chisel — 4 mm on the edge, 8.5 mm flat","best":["glass","plastic","tile","stairs"],"bestTxt":"Almost anything: metal, glass, tile, stone, brick, wood","facts":["Heavy-duty broad paint marker: an 8.5 × 4 mm chisel that writes 4 mm on its edge and 8.5 mm flat.","6 colours of oil-based paint: silver, white, black, red, blue and yellow. Touch-dry in about 15–30 seconds.","Shake it to rattle the mixing ball, then pump the nib to prime it. The chisel rounds off as it wears."],"flow":0.12,"mix":0.08,"capped":true,"tipDry":0,"round":0,"dirtAmt":0,"life":1,"fray":0,"cNames":{"#141414":"Black","#a8790e":"Gold","#c0c5ca":"Silver","#8a4a1c":"Bronze","#f4f3ee":"White","#1c4fb5":"Blue","#d4261d":"Red","#f2c400":"Yellow"},"cInk":{"#a8790e":"chrome","#c0c5ca":"chrome","#8a4a1c":"chrome"},"vtg":0.82,"vdr":0.45}
];
function applyEnd(p){if(!p.ends)return;const e=p.ends[p.end||0];p.tip=e.tip;p.w=e.w;p.th=e.th}
Object.assign(INK.oil,{wthin:.88,wrep:.55,run:.35});Object.assign(INK.water,{wthin:.62,wrep:0,run:1});Object.assign(INK.alcohol,{wthin:.8,wrep:.1,run:1});
Object.assign(INK.fluid,{wthin:.8,wrep:.5,run:.2});Object.assign(INK.alcpaint,{wthin:.96,wrep:.25,run:.8});Object.assign(INK.chrome,{wthin:.88,wrep:.35,run:.7});Object.assign(INK.stain,{wthin:.85,wrep:.08,run:1.25});Object.assign(INK.bleed,{wthin:.82,wrep:.1,run:1});Object.assign(INK.flow,{wthin:.8,wrep:.1,run:1.1});
const TAUS={oil:5,water:3,alcohol:.8,fluid:4,fast:2.5,alcpaint:1.5,chrome:2,flow:1.2,stain:1,bleed:1.1};
const FLUID={
 oil:{mu:1.65,rho:1.25,gamma:1.15,ty:.30,cd:.68},
 water:{mu:1.20,rho:1.10,gamma:1.35,ty:.18,cd:.76},
 alcohol:{mu:.45,rho:.82,gamma:.68,ty:.02,cd:.92},
 fluid:{mu:3.60,rho:1.35,gamma:1.30,ty:.75,cd:.45},
 alcpaint:{mu:.98,rho:1.08,gamma:.92,ty:.14,cd:.80},
 stain:{mu:.52,rho:.88,gamma:.72,ty:.03,cd:.90},
 bleed:{mu:.58,rho:.90,gamma:.75,ty:.04,cd:.88},
 flow:{mu:.50,rho:.86,gamma:.70,ty:.03,cd:.91},
 chrome:{mu:1.12,rho:1.15,gamma:1.00,ty:.16,cd:.78},
 future:{mu:.56,rho:.88,gamma:.74,ty:.03,cd:.89},
 solid:{mu:99,rho:1.4,gamma:2,ty:9,cd:0},
 etch:{mu:.75,rho:1.05,gamma:.95,ty:.04,cd:.85}
};
const fluidOf=k=>{const f=FLUID[k]||FLUID.alcpaint;if(typeof pen!=='undefined'&&pen&&pen.ink===k&&pen.props){const pr=pen.props;return {mu:f.mu*(pr.viscMul||1),rho:f.rho,gamma:f.gamma*(pr.bleedAdd>.15?.82:1),ty:f.ty*(pr.tyMul||(pr.viscMul>1.2?1.3:1)),cd:f.cd*(pr.cdMul||1)}}return f};const mixF=()=>pen.shake?.35+.65*mixE():1;const primeF=()=>pen.ink==='oil'?(pen.valve?clamp(.15+.85*Math.pow(clamp(pen.flow/.85),.85),.15,1):clamp(.86+.14*clamp((pen.sat??0)*lifeF()),.86,1)):1;


/* HTML-escape anything that came from a file, a brew name or a share before it is put in innerHTML */
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* how far a squeeze pen can be pushed: a correction pen's thin fluid tops out at 130% */
/* fine-tipped squeeze pens (correction pen, 1 mm class) put out a lot per push, so their taps and bar drags are made gentler: a tap adds about half as much squeeze and the bar's travel is eased (the low end gets more room) */
const fineSq=p=>{p=p||pen;return !!(p&&p.squeeze&&p.w<2)};
function satCap(p){p=p||pen;return p&&p.id==='tippex'?1.3:1.5}
