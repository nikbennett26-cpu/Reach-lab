import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),s=code.slice(code.indexOf('vec4 onWall('),code.indexOf('float thinRun('));
const clamp=x=>Math.max(0,Math.min(1,x)),step=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
function film(a,coverage,{dark=1,pale=0,neutral=1,rough=.055,run=0,metal=0,glass=0,reach=.976,rail=0}={}){
 const body=neutral*Math.max(dark,pale)*step(.19,.68,a),sealed=(1-step(.075,.26,rough))*(1-run)*(1-metal)*(1-glass),access=step(.27,.83,reach)*(1-.78*rail);
 if(body<=.001||sealed<=.001)return coverage;
 return coverage+(Math.max(coverage,1-Math.exp(Math.log(1-Math.min(a,.998))*(1+3.25*body)))-coverage)*sealed*access
}
test('dense neutral films seal coloured enamel, without generating coverage outside light mist',()=>{
 assert.equal(film(0,0),0);assert.equal(film(.12,.12),.12);assert.equal(film(.19,.19),.19);
 for(const color of [{dark:1},{dark:0,pale:1}]){
  let last=0;for(let i=0;i<100;i++){const a=i/100,k=film(a,a,color);assert.ok(k>=last&&k<=1);last=k}
  assert.ok(film(.65,.65,color)>.97);assert.ok(film(.85,.85,color)>.999)
 }
});
test('opaque film preserves rough masonry, chrome, glass, drips, colourful paint and inaccessible seams',()=>{
 for(const opt of [{rough:.36},{metal:1},{glass:1},{run:1},{neutral:0},{reach:0}])assert.equal(film(.65,.45,opt),.45);
 assert.ok(film(.65,.45,{rail:1})<film(.65,.45,{rail:0}));
 assert.match(s,/float optical=-log\(1\.-min\(t.a,\.998\)\)/);
 assert.match(s,/a=mix\(a,max\(a,opaqueFilm\),sealed\*access\)/);
 assert.match(s,/return t\*m.r/);
 assert.match(s,/float s=m.g\*2\./);
});
