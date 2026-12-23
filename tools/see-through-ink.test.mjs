import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const ink=read('js/15u-violet-thin.js'),card=read('js/30-brew-lab-card.js'),page=read('body.html');
const i=ink.indexOf('function filmLight619'),light=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+ink.slice(i,ink.indexOf('\n',i))+';return filmLight619')();
test('thin ink is only as bright as the wall behind it',()=>{assert.equal(light(.9),1);assert.ok(light(.12)<.45);assert.ok(light(.3)>light(.12))});
test('one coat of alcohol ink lets the wall through and recordings remember it',()=>{assert.match(ink,/function seeThrough619/);for(const f of ['js/33-replay-video.js','js/33d-backup.js'])assert.ok(read(f).includes('seeThrough619'))});
test('photo looks are colour or black and white only',()=>{assert.ok(!page.includes('look159')&&!page.includes('looksTab159'));assert.ok(page.includes('colour159')&&page.includes('mono159'));assert.ok(!card.includes('looks171'))});
const j=card.indexOf('function flashPlace619'),place=new Function(card.slice(j,card.indexOf('\n',j))+';return flashPlace619')();
test('the flash lands where it was dragged, straight on or at an angle',()=>{const [u,v]=place(.2,.7,0);assert.ok(Math.abs(u-.2)<1e-9&&Math.abs(v-.7)<1e-9);const c=place(.5,.5,.3);assert.ok(Math.abs(c[0]-.5)<1e-9&&Math.abs(c[1]-.5)<1e-9)});
test('a crossing filters the ink below it: thin over thin stays coloured, over thick goes dark',()=>{
 const m=ink.match(/clamp\(\(n\/Math\.max\(8,b\)-\.07\)\*2\.7\+\.05,\.05,1\)/);assert.ok(m);
 const f=new Function('n','b','const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));return '+m[0]);
 assert.equal(f(200,200),1);assert.ok(f(60,200)>.5);assert.ok(f(18,200)<.15);
 for(const x of ['js/33-replay-video.js','js/33d-backup.js'])assert.ok(read(x).includes('underCoat620'))});
test('alcohol colour opens up on long pulls only, never on short strokes or at corners',()=>{
 const a=ink.indexOf('function longPull620'),b=ink.indexOf('// The colour is worked out point by point',a);
 const f=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t),screenPace610=()=>1;'+ink.slice(a,b)+';return longPull620')();
 const line=(pts,step=3)=>{const P=[];let d=0;for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[u,v]=pts[i],L=Math.hypot(u-x,v-y);for(let t=0;t<L;t+=step){P.push([x+(u-x)*t/L,y+(v-y)*t/L,d+t])}d+=L}return [P,d]};
 const top=p=>{const [P,d]=line(p);return Math.max(...f(P,d,10))};
 assert.ok(top([[0,0],[70,0]])<.02);const long=[...Array(40)].map((_,i)=>top([[i*9,0],[i*9+260+i,0]]));assert.ok(Math.min(...long)>.15);const bright=long.filter(v=>v>.7).length;assert.ok(bright>=3&&bright<=18,'only some long pulls go bright: '+bright);
 assert.ok(top([[0,0],[70,0],[10,40],[80,60],[20,100]])<.05);
 const [P,d]=line([[0,0],[250,0],[100,150]]),o=f(P,d,10),c=P.findIndex(p=>p[2]>=250);assert.ok(o[c]<.05)});
const wet=read('js/06-wet-ink-flow.js');
test('rollerball runs differ from their neighbours in size, reach and width',()=>{const i=wet.indexOf('const hash623'),f=new Function('const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));'+wet.slice(i,wet.indexOf('function dripPress616'))+';return {rollSplit623,rollVary623}')();
 const v=[...Array(200)].map((_,i)=>f.rollVary623(i*9,300)),k=[...Array(200)].map((_,i)=>f.rollSplit623(.7,i));assert.ok(Math.max(...v.map(a=>a.reach))/Math.min(...v.map(a=>a.reach))>3);assert.ok(Math.max(...v.map(a=>a.wide))<1.3&&Math.min(...v.map(a=>a.wide))>.75);assert.ok(k.some(x=>x<.46)&&k.some(x=>x>.8));
 for(const x of ['js/33-replay-video.js','js/33d-backup.js'])assert.ok(read(x).includes('rollRun623')&&read(x).includes('roughSeam623'))});
test('a new user meets the wall first, and no test names show',()=>{assert.ok(!page.includes('pools test'));assert.ok(!read('js/31-get-app-guide.js').includes('setTimeout(maybeGetApp,2500)'));assert.ok(!read('js/30-brew-lab-card.js').includes('coach.hidden=false},500)'))});
