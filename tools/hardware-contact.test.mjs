import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const code=readFileSync(new URL('../src/js/05b-hardware-runs.js',import.meta.url),'utf8');
const base={a:30,z:65,y:55,v:62,k:2,catchRun:true};
function fixtures(){
 const g={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},ellipse(){},quadraticCurveTo(){},clip(){},rect(){}};
 return vm.runInNewContext(code+';({fittingContact180,fittingRoute180,fittingReleaseSpot180,fittingLip213,fittingGreenLip214,fittingLipSpot213,catchFitting180,releaseFitting180})',
 {baked:{x:g},overL:{},need:()=>({x:g}),mixHex:()=> '#dddddd',dirty:false,W:200,H:200,TAU:6.283,
  gDir:()=>({x:0,y:1}),hardware173:[base],coverOn:true,overOn:false,coverHit:(x,y)=>y<=base.v+2});
}
test('a quick falling drop hits a narrow handle even when both endpoints miss',()=>{
 const {fittingContact180}=fixtures(),hit=fittingContact180([base],45,46,47,73);
 assert.equal(hit.h,base);assert(Math.abs(hit.y-base.y)<.15);assert.equal(fittingContact180([base],22,42,22,75),null);
});
test('rounded corners, excluded hinges and upward tracks are respected',()=>{
 const {fittingContact180}=fixtures();
 assert.equal(fittingContact180([base],30,50,30,55.1),null);
 assert.equal(fittingContact180([{...base,catchRun:false}],45,47,45,74),null);
 assert.equal(fittingContact180([base],45,74,45,47),null);
});
test('a small bead stays and a larger one leaves less paint in the new thread',()=>{
 const {catchFitting180,releaseFitting180}=fixtures();
 const low={x:43,y:62,gy:1,r:1,vol:.15,em:1,col:'#121212'};
 assert(catchFitting180(low,43,52));releaseFitting180(low,.05);assert(low.fit180);
 releaseFitting180(low,.25);assert(low.dead);
 const high={x:56,y:66,gy:1,r:1.8,vol:1.2,em:1,spd:40,col:'#ffffff',pts:[56,51,1]};
 assert(catchFitting180(high,56,50));
 releaseFitting180(high,.4);assert(!high.dead);assert.equal(high.fit180,null);
 assert(high.y>base.v+2&&Math.abs(high.x-56)<=3&&high.vol<1.2&&high.vol>.4);
 assert.equal(high.gx,0);assert.equal(high.lx,high.x);assert.equal(high.srcCell,-1);assert.equal(high.pts.at(-1),-1);
});

test('wide hardware drains near impact and never searches out to a distant corner',()=>{
 const {fittingRoute180,fittingReleaseSpot180}=fixtures();
 const h={...base,z:120,v:96},hit={h,x:76,y:55};
 const q=fittingRoute180(hit,1.8,1.35,false,.4,.9);
 assert(Math.abs(q.end-hit.x)<=2.2+1e-8);
 const release=fittingReleaseSpot180(q,200,200,()=>false);
 assert(Math.abs(release.x-hit.x)<=3&&release.y>h.v);
 assert.equal(fittingReleaseSpot180(q,200,200,x=>Math.abs(x-hit.x)<=3),null);
});

test('the Red Door bolt chooses one near corner and avoids a mask pinhole',()=>{
 const {fittingLip213,fittingLipSpot213}=fixtures();
 const h={...base,front207:true,lip213:{left:31,right:64}};
 const l=fittingLip213({h,x:40,y:55}),r=fittingLip213({h,x:53,y:55});
 assert.equal(l.corner,31);assert.equal(r.corner,64);
 assert(l.lipY<h.v&&l.lipY>h.y);
 const spot=fittingLipSpot213({h,lip:r},200,200,(x,y)=>x<67.5&&y>=65);
 assert(spot.x>67.5&&spot.x-r.corner<6&&spot.y>h.v);
 assert.equal(fittingLipSpot213({h,lip:l},200,200,x=>x<60),null);
});

test('Green Box strap routes to its own cap or lock eye; the lock body uses its own corners',()=>{
 const {fittingGreenLip214,fittingLipSpot213}=fixtures();
 const h={...base,a:20,z:100,v:72,green214:{left:22,inner:63,eye:77,right:98,rise:1.75}};
 const left=fittingGreenLip214({h,x:40,y:55}),mid=fittingGreenLip214({h,x:59,y:55}),right=fittingGreenLip214({h,x:87,y:55});
 assert.deepEqual([left.corner,mid.corner,right.corner],[22,63,98]);
 assert.equal(mid.lipY,70.25);
 const spot=fittingLipSpot213({h,lip:mid},200,200,(x,y)=>x>61&&y>=h.v);
 assert(spot.x<61&&spot.x>=57.4);
 const lock={...h,a:72,z:90,green214:{left:73,right:89,eye:null,inner:null,rise:1}};
 assert.deepEqual([76,85].map(x=>fittingGreenLip214({h:lock,x,y:55}).corner),[73,89]);
});
