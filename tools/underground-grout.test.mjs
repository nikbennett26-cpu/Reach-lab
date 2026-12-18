import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const grout=read('05c-underground-grout.js'),photo=read('05-photo-surfaces.js');
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)),sm=v=>v*v*(3-2*v);
const scope=vm.createContext({clamp,sm,DYEINK:{alcohol:true},joint142:()=>({yj:100,jr:1,xj:70,jc:2,dy:-3,dx:20,hw:1.4})});
vm.runInContext(grout+'\n'+photo.slice(photo.indexOf('function tileRun142'),photo.indexOf('function point134')),scope);
test('runny dye spreads farther and loses more liquid to grout than fuller paint',()=>{
 const a=scope.tileGroutResponse181(1.5,.9,.55,true),b=scope.tileGroutResponse181(1.5,.9,1.65,false);
 assert(a.length>b.length&&a.load>b.load&&a.neck<b.neck);
 assert(a.load<.9&&b.load<.9);
});
test('one crossing creates one anchored absorbent trace and consumes a little paint',()=>{
 const d={x:91,y:102,r:1.6,vol:.9,spd:60,em:1,gx:0,gy:1,ph:1.6,ty:'alcohol'};
 scope.tileRun142(d,90,97,.02,10,1);const q=d.groutWick181,v=d.vol;
 assert(q.hz&&q.y===100&&q.left>0&&q.right>0);assert(v>0&&v<.9);
 scope.tileRun142(d,90,97,.02,350,1);
 assert.equal(d.vol,v);assert.equal(d.groutWick181,q);
});
test('the joint stays matte and a narrower thread reforms smoothly on glaze',()=>{
 const d={r:1.8,vol:1,spd:30,ty:'alcpaint'};
 scope.tileGroutContact181(d,'y',1,{yj:100,hw:1.5},44,1,.5);
 assert.equal(scope.tileGroutGloss181(d,44,90),1);
 assert(scope.tileGroutGloss181(d,44,100)<.2);
 assert(scope.tileGroutGloss181(d,44,103,44,98)<.2);
 assert.equal(scope.tileGroutGloss181(d,44,115),1);
 const w=[98,100,101.5,105,124].map(y=>scope.tileGroutNeck181(d,44,y));
 assert(w[0]===1&&w[1]>w[2]&&w[2]<.82&&w[3]>w[2]&&w[4]===1);
});
test('matte and reformed width follow lateral gravity, not the screen Y axis',()=>{
 const d={r:1.7,vol:.7,spd:25,ty:'alcohol'};
 scope.tileGroutContact181(d,'x',-1,{xj:100,hw:1},44,1,.5);
 assert.equal(scope.tileGroutNeck181(d,110,44),1);
 assert(scope.tileGroutNeck181(d,99,44)<.8);
 assert.equal(scope.tileGroutNeck181(d,70,44),1);
});
