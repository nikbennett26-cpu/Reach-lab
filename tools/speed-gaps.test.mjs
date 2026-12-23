import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const box=new Function('clamp','sm','setTimeout','playOn','pen','performance','let W=390,H=844;const size612=(w,h)=>{W=w;H=h};'+cut(read('15j-dye-concentration.js'),'function noise522(','// How thin the coat is')+read('15p2-speed-gaps.js')+';return {size612,starve577,gapLevel577,weak577,luck577,lineDone577,tag:()=>{gapTag577=null}}')((v,a=0,b=1)=>Math.max(a,Math.min(b,v)),t=>t*t*(3-2*t),()=>0,false,{},{now:()=>0});
const sq={squeeze:1,sat:1,w:10};
test('writing at an ordinary speed stays solid',()=>{for(const v of [0,.3,.5,.7])for(const dye of [true,false])assert.equal(box.starve577(v,sq,.45,0,dye),0)});
test('a faster hand always starves the nib more',()=>{let was=0;for(let v=1;v<6;v+=.1){const g=box.starve577(v,sq,.45,0,true);assert.ok(g>=was);was=g}assert.ok(was>.8)});
test('pressing, squeezing and thinner ink hold a line together; a rough wall and a wide nib do not',()=>{
 const g=(p={},press=.45,rough=0,dye=true)=>box.starve577(1.8,{...sq,...p},press,rough,dye),base=g();
 assert.ok(g({},.9)<base);assert.ok(g({sat:1.4})<base);assert.ok(g({},.45,0,false)>base);assert.ok(g({},.45,.6)>base);assert.ok(g({w:20})>base)});
test('gaps never take more than half of the line, anywhere along it',()=>{
 for(const g of [.1,.4,1])for(let r=0;r<400;r+=3){const lim=box.gapLevel577(g,r,0,77);let n=0;for(let i=0;i<=200;i++)if(box.weak577(i/100-1,r,0,77)<lim)n++;assert.ok(n/201<.55,`${g} ${r} ${n}`)}});
test('the outside of a turn runs dry first',()=>{let out=0,inn=0;for(let r=0;r<600;r+=2){const lim=box.gapLevel577(.5,r,.12,77);for(let i=0;i<=40;i++){const u=i/20-1;if(box.weak577(u,r,.12,77)<lim)u<0?out++:inn++}}assert.ok(out>inn*1.8,`${out} ${inn}`)});
test('old replays keep their solid lines',()=>{assert.match(read('15p2-speed-gaps.js'),/playOn&&p\._speedGap577!==1/);for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(read(f).includes('speedGap577'))});
test('some tags never streak and in the rest only some lines do',()=>{
 let clean=0,on=0,lines=0;for(let t=0;t<4000;t++){box.tag();let any=0;for(let i=0;i<6;i++){const a=box.luck577();assert.equal(box.luck577(),a);if(a){any++;assert.ok(a>=.65&&a<=1.15)}lines++;box.lineDone577()}on+=any;if(!any)clean++}
 assert.ok(clean/4000>.2&&clean/4000<.31,clean);assert.ok(on/lines>.43&&on/lines<.55,on/lines)});
test('a replay repeats what each line did',()=>{for(const f of ['33-replay-video.js','33d-backup.js'])assert.ok(read(f).includes('gapLuck577'))});
test('a quick hand on a phone reaches streaks, even on a squeezed pen',()=>{for(const sat of [.8,1,1.35])assert.ok(box.starve577(1.5,{...sq,sat},.45,0,true)>.15,String(sat))});
test('finishing a drip never reads the canvas back',()=>assert.doesNotMatch(read('09b-run-shape.js'),/getImageData/));

test('an iPad splits far less often, and never at the rim of the line',()=>{
 box.size612(1180,820);try{
  let on=0,lines=0;for(let t=0;t<4000;t++){box.tag();for(let i=0;i<6;i++){if(box.luck577())on++;lines++;box.lineDone577()}}
  assert.ok(on/lines>.07&&on/lines<.17,on/lines);
  for(let r=0;r<400;r+=3){const lim=box.gapLevel577(.6,r,.1,77);let rim=0;for(const u of [-.97,-.9,.9,.97])if(box.weak577(u,r,.1,77)<lim)rim++;assert.ok(rim<=1,`${r} ${rim}`)}
 }finally{box.size612(390,844)}});
