import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync,existsSync}from'node:fs';
const at=p=>new URL('../'+p,import.meta.url),s=readFileSync(at('docs/pieces/index.html'),'utf8'),H=new Function('return '+s.match(/const HEAR=(\{.*?\}\});/s)[1])();
test('every sound of a place is there, small, and kept on the device like the pictures',()=>{const sw=readFileSync(at('docs/pieces/sw.js'),'utf8');for(const k in H){let n=0;for(const f of[H[k].room,H[k].amb,H[k].train,H[k].bits,H[k].cars].filter(Boolean)){assert(existsSync(at('docs/pieces/'+f)),f);assert(sw.includes('"'+f+'"'),f);n+=readFileSync(at('docs/pieces/'+f)).length}assert(n<1100000,k+' '+n)}});
test('it can be turned off, stops out of sight and never takes the place of his music',()=>{assert(s.includes('id="bRoom">Surroundings<'));assert(s.includes("['bRoom','room']"));assert(s.includes("audioSession.type='ambient'"));const f=s.slice(s.indexOf('function hearStep'),s.indexOf('function tick1'));assert(f.includes('S.room&&surfPx'));assert(f.includes('document.hidden'));assert(f.includes('ac.suspend'));assert(!/dirtyView|gl\./.test(f),'the wall is never redrawn for it')});
test('the train is where its sound is, and both go when the wall is touched',()=>{assert(s.includes('if(f.snd)f.wait=f.snd-ac.currentTime'));assert(s.includes('pass=null;hearCut()'))});
test('the motorway: every vehicle is heard where it is, coming up behind you before it is seen, and one not yet seen turns off when you paint',()=>{const f=s.slice(s.indexOf('const MWL='),s.indexOf('function hearStep'));assert(f.includes('mw.cars')&&f.includes('calm.matches')&&f.includes('wingRest()'));assert(s.includes("z:(L?2.6:3.3)-V*2.4"));assert(s.includes('!(busy&&c.z<mwIn(c))'));assert(s.includes('cars=cars.filter(c=>c.z>=mwIn(c)-1e-6)'))});
test('the car park: the lights come with the tyres, at once without sound, and never while somebody paints',()=>{assert(s.includes('F.come={dir,at:hearCar(dir)}'));assert(s.includes("!hr||ac.state!=='running'||ac.currentTime>=F.come.at"));assert(s.includes('if(F.come&&!go){F.come=null'));assert(s.includes('!F.fit&&!F.come&&!F.car&&!F.bl'),'no tube fails on the way');const f=s.slice(s.indexOf('function hearPark'),s.indexOf('function hearStep'));assert(f.includes('lowpass'),'other levels are duller')});
test('no place is evenly loud (840): long quiet, then it picks up, and a far train is there only now and then',()=>{
 for(const k in H){assert(H[k].rest?.length===2&&H[k].up?.length===2,k);assert(H[k].rest[1]>=20,k+' has real lulls')}
 const i=s.indexOf('function hearAir'),j=s.indexOf('const FARTRAIN=',i);assert(i>=0&&j>i);
 // Exercise the actual room-air controller in both directions using deterministic clock and audio-parameter stubs.
 const run=new Function('ac','mw','wingRest','doc','now','ambR','ambGap',s.slice(i,j)+';return hearAir')(
  {currentTime:1},null,()=>false,{light:2},100,(a,b)=>(a+b)/2,(a,b)=>b
 );
 const levels=[];
 const move=up=>{const a={up,at:0,next:0,g:{gain:{setTargetAtTime:v=>levels.push(v)}},f:{frequency:{setTargetAtTime:v=>levels.push(v)}}};run({k:'shutter',air:a},{vol:1,place:true,rest:[24,35],up:[8,11]});return a};
 const peak=move(false),quiet=move(true);assert(peak.up&&!quiet.up,'air state alternates');
 assert(levels[2]<levels[0]*.45,'quiet is substantially quieter');assert(levels[2]>levels[0]*.25,'but never as if it was switched off');assert(levels[3]<levels[1],'quiet is duller too');assert(quiet.at-100>=20,'long quiet period');
 const f=s.slice(j,s.indexOf('/* seconds until the train may be seen'));
 assert.match(f,/H\.far=now\+ambGap\(70,170\)/,'far trains have at least the prior quiet gap');
 assert(!s.includes('alen:'),'nothing of the platform goes round for ever');assert(s.includes('R.tide.up?1.1:.10'),'the road empties now and then');assert(s.includes('mw.tide'),'and its sound goes with it')
});
test('the painting page can be read by a browser: no name is used twice',async()=>{const vm=await import('node:vm');let n=0;for(const[,a,c]of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){if(/\bsrc=|text\/plain|json/.test(a)||!c.trim())continue;if(/module/.test(a))new vm.Script('(async()=>{'+c+'\n})');else new vm.Script(c);n++}assert(n>0)});
test('841: other platforms, wet places and walls near a road have sound too, tied to what you see',()=>{for(const k of['longtrain','metro','water','culvert','warehouse','panel','under','luton'])assert(H[k],k);for(const k in H)assert(H[k].pass||H[k].cars||H[k].bits||k==='culvert'&&H[k].singleCave||k==='metro'&&H[k].mechanical,k);assert(s.includes('if(w&&d.t>=0)hearDrip('),'a drop is heard as it lands');assert(s.includes('clock.peak-lead')&&s.includes('roadSoundClock(C.clock)'),'a car at night follows the audible pass clock');assert(s.includes('if(!M.sweep&&(M.swAt-=d)<0)'),'the metro sweep has an independent timer');assert(!H.metro.train&&!H.metro.amb&&!H.metro.bits&&!H.metro.bell,'parked metro has no traffic or station incidents');assert(!H.warehouse.bell&&!H.water.bell,'no station chime where there is no station')});

test('newly audible locations have distinct room beds and actual, cached distant effects without misusing station or road bits',()=>{
 const base=s.indexOf('const HEAR='),end=s.indexOf('const hearScene=',base);
 const full=new Function(s.slice(base,end)+';return HEAR;')();
 const day=new Function('return '+s.match(/const fields=(\{.*?\});/s)[1])();
 const night=new Function('return '+s.match(/const lateFields=(\{.*?\});/s)[1])();
 const files=new Function('return '+s.match(/const nightFiles=(\{.*?\});/s)[1])();
 const sw=readFileSync(at('docs/pieces/sw.js'),'utf8');
 const cached=f=>{assert(existsSync(at('docs/pieces/'+f)),f);assert(sw.includes('"'+f+'"'),f)};
 const added=['shutter','shops','brick','gate','beck','tracks','hopper','longsprinter'];const roomSet=new Set;
 for(const k of added){const a=full[k];assert(a?.room&&a.place===k,k);assert(!a.bits,k+' uses its own field recordings');if(['shops','brick'].includes(k)){assert(a.nightOnlyPass&&a.pass&&a.cars,k+' has a dedicated synchronized night pass, not generic road ambience');cached(a.cars)}else assert(!a.cars,k+' has no unrelated road sound');assert(a.rest[1]>=20,k+' has a lull');roomSet.add(a.room);cached(a.room);
  assert(day[k]?.length&&(night[k]?.length||k==='gate'&&night[k].length===0),k+' day and night effects');
  for(const [group,lo,hi] of [...day[k],...night[k]]){assert(lo>0&&hi>lo,k+' event spacing');for(const name of group.split(' '))cached(files[name]||'v3-fx-'+name+'.mp3')}
 }
 assert.equal(roomSet.size,added.length,'new locations retain separate room recordings');
 assert(full.tracks.train,'tracks retains the rail pass');
});
test('842: every wall you can pick has a sound you can hear: its file is there and has its own loudness',()=>{const shown=[...s.match(/PLACES=(\[\[.*?\]\]\]);/)[1].matchAll(/'([a-z]+)'/g)].map(m=>m[1]),vol=new Function('return '+s.match(/const PLACEVOL=(\{.*?\}),/)[1])(),lift=new Function('return '+s.match(/ LIFT=(\{.*?\});/)[1])();for(const[,a,b]of s.matchAll(/HEAR\.(\w+)=HEAR\.(\w+);/g)){assert(H[b]);H[a]??=H[b]}/* a wall with the sounds of another (905) */for(const k of shown){assert(H[k]||vol[k],k+' has no loudness');if(!H[k])assert(existsSync(at('docs/pieces/v3-'+k+'.mp3')),k)}for(const f in lift)assert(existsSync(at('docs/pieces/'+f)),f)});
