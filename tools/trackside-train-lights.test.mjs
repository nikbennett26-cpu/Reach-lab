import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const TRACK_PANES='),s.indexOf('/* passCo:'));
const {TRACK_PANES,trainPanePixel,shadePassingTrain,lightTracksideTrain}=new Function('const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;'+code+';return {TRACK_PANES,trainPanePixel,shadePassingTrain,lightTracksideTrain}')();
test('passenger and vestibule panes are inside the original photo, excluding the cab and blank panel',()=>{
 assert.equal(TRACK_PANES.length,13);
 for(const [a,b,k] of TRACK_PANES){assert.ok(a>=180&&b<=1960&&b>a&&k>0&&k<=1.1);assert.ok(b<300||a>540)}
 const windows=TRACK_PANES.slice(0,11);for(let i=1;i<windows.length;i++)assert.ok(windows[i-1][1]<windows[i][0]);
});
test('night interior is warmer and brighter with original seat and fluorescent detail',()=>{
 const at=(r,g,b,x=42,y=40)=>trainPanePixel(r,g,b,x,y,90,82,1);
 assert.deepEqual(at(80,70,60,0,40),[19.2,16.8,14.399999999999999]);
 const dark=at(15,15,15),seat=at(30,30,30),inside=at(69,65,61),tube=at(150,142,122,42,9);
 assert.ok(inside[0]>120&&inside[0]>inside[1]&&inside[1]>inside[2]);
 assert.ok(tube[0]>inside[0]&&tube[1]>inside[1]&&tube[0]<=255);assert.ok(dark[0]<seat[0]&&seat[0]<inside[0]);
 assert.ok(at(69,65,61,42,3)[0]>at(69,65,61,42,77)[0]);
});
test('lighting reads the photo once per pass, preserves the alpha, and chooses end-lamp colour by direction',()=>{
 const run=dir=>{
  const reads=[],writes=[],stops=[],fills=[];
  const g={canvas:{width:2138,height:456},save(){},restore(){},fillRect(...a){fills.push(a)},getImageData(x,y,w,h){reads.push([x,y,w,h]);const data=new Uint8ClampedArray(w*h*4);for(let i=0;i<data.length;i+=4){data[i]=69;data[i+1]=65;data[i+2]=61;data[i+3]=200}return {data}},putImageData(im,x,y){writes.push([x,y,im.data])},createRadialGradient(){return {addColorStop(i,v){if(i===0)stops.push(v)}}},beginPath(){},ellipse(){},fill(){}};
  lightTracksideTrain(g,dir);assert.equal(reads.length,13);assert.equal(writes.length,13);assert.deepEqual(fills[0],[0,0,2138,456]);
  for(const [,,d]of writes)for(let i=3;i<d.length;i+=4)assert.equal(d[i],200);
  return stops
 };
 const l=run(-1),r=run(1);assert.equal(l[0],r[1]);assert.equal(l[1],r[0]);assert.match(l[0],/255,249,217/);assert.match(l[1],/255,40,27/);
});
test('only the night Tracks sprite receives emitted light; saved paint is composited over lit glass',()=>{
 const step=s.slice(s.indexOf('function passStep('),s.indexOf('/* ---------- wings (761)'));
 assert.match(step,/nightShade=nt&&!TUBES\[doc.surf\]/);
 assert.match(step,/if\(nightShade\)\{shadePassingTrain\(g,p.w,p.h\);if\(doc.surf==='tracks'\)lightTracksideTrain\(g,dir\)\}/);
 assert.ok(step.indexOf('lightTracksideTrain(g,dir)')<step.indexOf('g.drawImage(passCo.c'));
 assert.match(s,/style.filter=doc.light===2&&!TUBES\[doc.surf\]&&doc.surf!=='tracks'\?'brightness\(.24\) saturate\(.8\)'/);
 assert.match(step,/if\(stroking\(\)\|\|move\|\|card\)\{quiet=now;passAudioUntil=0;passOut\(\);return\}/);
 assert.match(step,/trainLightSet\(f,surfPx.W\)/);
});
