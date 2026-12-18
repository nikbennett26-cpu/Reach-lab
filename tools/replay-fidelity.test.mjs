import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const source=name=>readFileSync(new URL('../src/js/'+name,import.meta.url),'utf8');
const replay=source('33-replay-video.js'),backup=source('33d-backup.js');
const scope={W:400,H:800,pressNow:.62,pressSlow:.47,leanNow:.25,_rngS:42,pen:{sat:1.12},stroke:{pPeak:.78}};
vm.createContext(scope);
vm.runInContext(replay.slice(replay.indexOf('function replayGravity143('),replay.indexOf('function recKey(')),scope);
vm.runInContext(backup.slice(0,backup.indexOf('/* ---------- BACK UP YOUR BREWS ----------')),scope);
const plain=v=>JSON.parse(JSON.stringify(v));
test('low upright tilt survives recording and tag import',()=>{
 const p=plain(scope.replaySample143({x:100,y:600},30,{x:.5,y:.866,m:.16,flat:0}));
 assert.deepEqual(p,[.25,.75,30,.62,.25,.5,.866,.16,.47,42,1.12,.78,0]);
 const q=scope.cleanSeq([{tool:'draw',pts:[p]}])[0].pts[0];
 assert.deepEqual(plain(scope.replayGravity143(q)),{x:.5,y:.866,m:.16,flat:0});
 p[12]=1;assert.equal(scope.replayGravity143(scope.cleanSeq([{tool:'draw',pts:[p]}])[0].pts[0]).flat,1);
});
test('legacy samples keep the previous gravity fallback',()=>{
 const old=[.2,.3,0,.4,.2,.5,.866,.16];assert.equal(scope.replayGravity143(old).flat,1);
 old[7]=.75;assert.equal(scope.replayGravity143(old).flat,0);assert.equal(scope.replayGravity143([.2,.3,0]),null);
});
test('a 12 second hold retains the recorded lift-off',()=>{
 const data={tool:'draw',pts:[[.33,.33,0],[.36,.36,80]],end143:12080};const [loaded]=scope.cleanSeq([data]);
 assert.equal(scope.replayStrokeEnd143(loaded),12080);assert.equal(scope.replayStrokeEnd143({...data,end143:0}),80);
 assert.equal(scope.replayStrokeEnd143({pts:data.pts}),80);
});
test('imported time stays bounded and monotonic',()=>{
 const [{pts,end143}]=scope.cleanSeq([{tool:'buff',pts:[[0,0,-1],[1,1,24],[1,1,8],[1,1,12345678]],end143:23456789}]);
 assert.deepEqual(plain(pts.map(p=>p[2])),[0,24,24,600000]);assert.equal(end143,600000);
});
test('the playback loop keeps the pen down until the recorded lift-off',()=>{
 let now=0,next,ended=0;
 const css={hidden:false,textContent:'',classList:{add(){}}};
 const local={...scope,playOn:false,playTail:false,down:false,stroke:null,pen:{},W:400,H:800,
  PENS:[{id:'test'}],BOTTLES:[],wetSet:new Set(),cur:{id:'wplastic'},closeSheets(){},snapshotPlayState(){return{}},uSnap(){return[{getContext(){return{}}}]},
  bleedL:[],resetBoard(){},clearTimeout(){},v120Timer:0,v120BuildField(){},compose(){},hudFade(){},updatePlaySpdBtn(){},
  $(){return css},cv:{},performance:{now:()=>now},playSpd:1,requestAnimationFrame(fn){next=fn;return 1},
  point134:p=>p,begin(){local.stroke={landDone:true}},feed(){},stamp(){},finishNib143(){},end(){ended++;local.stroke=null},toast(){},videoId143:0,
 };
 vm.runInNewContext(replay.slice(replay.indexOf('function runPlaybackSeq('),replay.indexOf('function startPlayback(')),local);
 local.runPlaybackSeq([{tool:'draw',penId:'test',pts:[[.2,.2,0]],end143:12000}],null);
 next();assert.equal(local.down,true);now=6000;next();assert.equal(local.down,true);assert.equal(ended,0);
 now=12000;next();assert.equal(local.down,false);assert.equal(ended,1);
});
