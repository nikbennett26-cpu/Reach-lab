import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const i=s.indexOf('function trainPassLead('),j=s.indexOf('function hearTrain(',i);
const lead=new Function(s.slice(i,j)+';return trainPassLead')();
const tracks={w:2138,k:1.9608,v:1500};
const subway={w:2154,cars:4,k:1/.6,v:8348};
test('recorded trackside stereo crossover at 10.6s matches visual center, independent of device/crop',()=>{
 for(const span of [2896,2240,1500,900,540]){
  const A={centre:10.6,lead:8.2};
  const center=(span+tracks.w*tracks.k)/(2*tracks.v);
  const delay=lead(A,tracks,span);
  assert.ok(Math.abs(delay+center-10.6)<1e-8);
  assert(delay>8&&delay<10);
 }
 assert.equal(lead({lead:4},subway,1500),4,'subway retains its existing approach clock');
 assert.ok(s.includes('hearTrain(pass.dir,right-left)'));
 assert.ok(s.includes("Object.assign(HEAR.tracks,{train:'v3-fx-tracks.mp3',lead:8.2,centre:10.6,tvol:.42})"));
});
test('Parked Longtrain relay, platform clank, chime and far train wait for each other',()=>{
 const guard=s.slice(s.indexOf("if(A.place==='longtrain'&&(H.remote"),s.indexOf(' hearFarTrain(H,A);',s.indexOf("if(A.place==='longtrain'&&(H.remote")));
 const now=200,ac={currentTime:100};
 const fn=new Function('H','A','ac','now',guard+';return true');
 for(const busy of [{remote:{}},{pending:true},{pauseUntil:101}]){
  const H={bit:0,bell:0,...busy};
  assert.equal(fn(H,{place:'longtrain'},ac,now),undefined);
  assert.equal(H.bit,204);assert.equal(H.bell,204);
 }
 const H={bit:0,bell:0,pauseUntil:99};assert.equal(fn(H,{place:'longtrain'},ac,now),true);assert.equal(H.bit,0);
 assert.equal(fn({bit:0,bell:0,remote:{}},{place:'subway'},ac,now),true,'do not delay unrelated subway behavior');
 assert.ok(s.includes("if(A.place==='longtrain')H.pauseUntil=Math.max(H.pauseUntil||0,ac.currentTime+2.9+ambGap(7,15))"));
 assert.ok(s.includes("if(A.place==='longtrain')H.pauseUntil=Math.max(H.pauseUntil||0,ac.currentTime+4.6+ambGap(7,15))"));
});
test('far-off rail approach remains audible without extending the existing visible beam window',()=>{
 const start=s.indexOf('const trainLightAllowed='),end=s.indexOf('let trainLight=',start);
 const frame=new Function('cl',s.slice(start,end)+';return trainLightFrame')((v,a,b)=>Math.max(a,Math.min(b,v)));
 assert.equal(frame('tracks',true,{wait:5.5,lead:8.7,d:0,dir:1},2000),null);
 assert.ok(frame('tracks',true,{wait:2,lead:8.7,d:0,dir:1},2000).a>0);
 assert.equal(frame('tracks',false,{wait:2,lead:8.7,d:0,dir:1},2000),null);
 assert.ok(frame('subway',false,{wait:2,lead:4,d:0,dir:1},2000).a>0);
});
