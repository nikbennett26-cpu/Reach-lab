import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
const s=readFileSync(new URL('../src/js/15b-stroke-wet-look.js',import.meta.url),'utf8');
const geometry=s.slice(s.indexOf('function railCrossSites215'),s.indexOf('function primeRailCross215'));
const sites=vm.runInNewContext(geometry+';railCrossSites215');
const read=(x,y)=>x>=30&&x<=44&&y>=10&&y<=90?37:0;
test('only the approach side of a transverse crossing briefly loses transfer',()=>{
 const r=sites([5,50,73,50],9,read,()=>.2);
 assert.equal(r.length,1);assert(Math.abs(r[0][0]-30)<.2);assert.equal(r[0][2],1);
 const back=sites([73,50,5,50],9,read,()=>.2);
 assert.equal(back.length,1);assert(Math.abs(back[0][0]-44)<.2);assert.equal(back[0][2],-1)
});
test('dry transfer rejects a side skim, a start on the ridge, and an ineligible underlying film',()=>{
 assert.equal(sites([5,10,75,10],9,read,()=>.2).length,0);
 assert.equal(sites([31,50,73,50],9,read,()=>.2).length,0);
 assert.equal(sites([5,50,73,50],9,read,()=>0).length,0)
});
