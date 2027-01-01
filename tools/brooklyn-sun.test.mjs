import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),l=s.split('\n'),g=n=>l.find(x=>x.startsWith(n));
const dir=new Function(g('const sunDir=')+g('const wallSunDir=').replace('surf=doc.surf','surf')+';return wallSunDir')();
test('Brooklyn has the same sun as Old Quarter, other walls their own morning (908)',()=>{for(const t of[0,.004,.3,.5,1])assert.deepEqual(dir(t,'brick'),dir(t,'gate'));assert.notDeepEqual(dir(0,'brick'),dir(0,'shutter'));let x=dir(0,"brick")[0]-.001;for(let t=0;t<=1;t+=.01){const v=dir(t,'brick')[0];assert.ok(v>x&&v-x<.1,'no jump');x=v}});
