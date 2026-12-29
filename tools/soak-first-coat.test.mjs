import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const sink=w=>{const r=s.slice(s.indexOf('const WALLS={')),i=r.search(new RegExp('[{,\\s/]'+w+':\\{')),n=r.slice(i+3).search(/\},\w+:\{/),m=r.slice(i,i+3+n).match(/sink:([\d.]+)/);return m&&+m[1]};
const cover=(k,cap)=>1-Math.exp(-.95*cap*(1-Math.exp(-.9*k/cap)));
test('one heavy coat stays a little thin on bare concrete, two are solid',()=>{for(const w of['tracks','carpark','culvert','under']){const c=cover(8,sink(w));assert.ok(c>.85&&c<.94,w+' '+c);assert.ok(1-(1-c)**2>.98,w)}});
test('the painted blocks of the Warehouse drink less; steel, tiles, trains and the mossy walls are left alone',()=>{assert.ok(sink('warehouse')>sink('carpark'));assert.equal((s.match(/,sink:[\d.]+/g)||[]).length,5);const walls=new Function('return '+s.match(/^const WALLS=(.*);$/m)[1])();assert(walls.brick.spraySink>walls.under.sink,'painted brick does not drink as strongly as bare concrete');assert(walls.brick.spraySink<8,'brick still absorbs a little');assert.equal(walls.brick.sink,undefined,'the old roller behaviour remains')});
test('only bare wall drinks: paint already there seals it, and chrome, flares, rubbing out and Fill are left out',()=>{
 const begin=s.indexOf('sealOn=false;st.sink='),end=s.indexOf('st.wk=',begin);
 assert(begin>=0&&end>begin,'stroke chooses absorption and resets the seal before painting');
 const run=new Function('mat','b','isGls','l','st','erase','surfMap','METAL','S','sealTake','let sealOn=true;'+s.slice(begin,end)+'return {sink:st.sink,sealOn}');
 const check=(material,{roll=false,glass=false,flare=false,erase=false,tar=false,metal=false,map=true}={})=>{
  const st={tar,b:{fl:flare}},calls=[];const r=run(()=>material,{roll},()=>glass,{},st,erase,map,['silver'],{col:metal?'silver':'pink'},()=>calls.push(1));assert.equal(r.sealOn,false,'prior seal reset');return [r.sink||0,calls.length];
 };
 const concrete={sink:2.75},brick={spraySink:5.8},steel={};
 assert.deepEqual(check(concrete),[2.75,1]);assert.deepEqual(check(concrete,{roll:true}),[2.75,1]);assert.deepEqual(check(brick),[5.8,1]);
 for(const o of [{roll:true},{glass:true}])assert.deepEqual(check(brick,o),[0,0]);assert.deepEqual(check(steel),[0,0]);
 for(const o of [{flare:true},{erase:true},{tar:true},{metal:true},{map:false}])assert.equal(check(brick,o)[1],0,'bypass '+JSON.stringify(o));
 assert.match(s,/function sealTake\(\)[^\n]*blendFunc\(gl\.ZERO,gl\.ONE_MINUS_SRC_ALPHA\)/);
 assert.match(s,/e=!q&&!inkOff&&sealOn&&st;/);
 assert.match(s,/e\?\(st.sink\?\?mat\(\)\.sink\)\*/);
 assert.match(s,/sealOn=false;/);
});
