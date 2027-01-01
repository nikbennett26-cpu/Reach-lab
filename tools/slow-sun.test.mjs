import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const clockSrc=cut('const sunDir=','const SHD='), shadeSrc=cut('function shadeAt','/* one bird, built');
function fixture(surf='gate'){
 const ctx={doc:{id:'p1',surf,light:0,sun:0,W:4300,H:3225},inkOff:false,document:{hidden:false},layers:[{}],surfPx:{},S:{scene:true},calm:{matches:false},NONIGHT:['carpark','midnight'],NOSUN:['under'],NIGHTS:{},nightAsk:{},saved:0,muted:0,updated:0,asked:0,els:{gal:{hidden:true},shop:{hidden:true},street:{style:{}}},dirtyView:false};
 const events={
  cl:(v,a,b)=>Math.max(a,Math.min(b,v)),outNow:()=>['gate','tracks'].includes(ctx.doc.surf)?[.218,.81]:null,
  PXCM:()=>10,surfSc:[0,0,1,1],ambR:(a,b)=>(a+b)/2,$:k=>ctx.els[k],TUBES:{},
  nightTex:()=>{env.asked++;ctx.NIGHTS[ctx.doc.surf]={}},lightUI:()=>env.updated++,touchSave:()=>env.saved++,musicPause:()=>env.muted++
 };
 const env={...events,...ctx};
 const a=new Function('env','with(env){let torch;'+clockSrc+'\n'+shadeSrc+';return{normalDaylight,sunStep,sunlightCover,duskMix,shadeAt,wallSunDir,get:()=>sunWeather,seconds:SUN_SECONDS}}')(env);
 return {env,a,run:(t)=>{for(let i=0;i<t*4;i++)a.sunStep(.25);}};
}
test('outdoor daylight replaces Natural, but fixed and indoor scenes retain their light',()=>{
 const {a,env}=fixture();a.normalDaylight();assert.equal(env.doc.light,1);assert.equal(env.doc.sun,.004);
 env.doc.light=2;a.normalDaylight();assert.equal(env.doc.light,2);
 for(const k of ['under','warehouse','carpark','midnight']){env.doc.surf=k;env.doc.light=1;a.normalDaylight();assert.equal(env.doc.light,0,k)}
});
test('the sun advances over two foreground hours, then enters the existing night mode',()=>{
 const {a,env,run}=fixture();a.normalDaylight();env.doc.sun=0;
 assert.equal(a.seconds,7200);run(60);assert.ok(env.doc.sun>.008&&env.doc.sun<.009);
 assert.equal(a.duskMix(),0);env.document.hidden=true;run(100);const p=env.doc.sun;env.document.hidden=false;
 assert.ok(Math.abs(p-60/7200)<1e-10);env.els.shop.hidden=false;run(100);assert.equal(env.doc.sun,p);env.els.shop.hidden=true;
 env.doc.sun=.8;run(200);assert.equal(a.duskMix(),0);assert.ok(env.asked>=1);
 env.doc.sun=.9;assert.ok(a.duskMix()>.25&&a.duskMix()<.5);
 env.doc.sun=.9999;run(1);assert.equal(env.doc.light,2);assert.equal(env.doc.sun,1);assert.equal(env.muted,1);assert.equal(env.updated,1);assert.ok(env.saved>0);
});
test('natural cloud envelope grows and clears smoothly, with quiet gaps and no permanent hard shadow',()=>{
 const {a,env,run}=fixture('tracks');a.normalDaylight();run(5);assert.equal(a.sunlightCover(),0);run(35);const early=a.sunlightCover();assert.ok(early>0&&early<1);
 run(15);assert.equal(a.sunlightCover(),1);run(60);assert.equal(a.sunlightCover(),0);assert.ok(a.get().wait>0);
 env.S.scene=false;run(1);assert.equal(a.sunlightCover(),0);
 assert.match(s,/col=mix\(col,vec3\(\.87,\.92,\.98\)\*mix\(1\.,k,\.28\),SunCloud\)/);
 assert.match(s,/1\.-\.84\*SunCloud\*\(1\.-Dusk\)/);assert.match(s,/doc.light===1\|\|doc.light===2\|\|airStopped\(\)/);
});
test('Old Quarter keeps a clear sky and its geometric shadow arrives around midday',()=>{
 const {a,env,run}=fixture('gate');a.normalDaylight();run(150);assert.equal(a.sunlightCover(),0);assert.equal(a.get(),null);
 function covered(t){env.doc.sun=t;let total=0,n=0;for(let x=100;x<env.doc.W;x+=100)for(let y=900;y<2600;y+=100){total+=a.shadeAt(x,y);n++}return total/n}
 assert(covered(.004)<.025);assert(covered(.27)<.025);assert(covered(.5)>.1);assert(covered(.65)>.25);
});
test('fixed night and manually selected night mute the existing beat, without changing its setting',()=>{
 const ctx={doc:{surf:'tracks',light:1},S:{music:true},musicVolume:()=>25,musicPage:true,document:{hidden:false},$:()=>({hidden:true,classList:{contains:()=>false}})};
 const f=new Function('env','with(env){'+cut('const musicNight=','function musicInit(')+';return{musicNight,musicAllowed}}')(ctx);
 assert.equal(f.musicAllowed(),true);ctx.doc.light=2;assert.equal(f.musicAllowed(),false);assert.equal(ctx.S.music,true);
 for(const surf of ['midnight','motorway','carpark','parking']){ctx.doc={surf,light:0};assert.equal(f.musicAllowed(),false,surf)}
 ctx.doc={surf:'gate',light:1};assert.equal(f.musicAllowed(),true);assert.match(s,/tracks:\{scan:\['plaster',1\],n:'Trackside'/);
});
