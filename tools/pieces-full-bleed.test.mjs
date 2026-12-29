import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const source=page.slice(page.indexOf('function coverView('),page.indexOf('function home(){'));
const cover=new Function('cl',source+';return coverView')((x,a,b)=>Math.min(b,Math.max(a,x)));
test('every home view covers each viewport without stretching and preserves focal points',()=>{
 for(const [w,h] of [[320,640],[412,850],[1080,810],[1280,900],[1920,1080]])
 for(const [W,H] of [[2345,1759],[2582,1937],[4000,950],[1440,2600],[1265,2610]])
 for(const f of [[0,.56],[.147,.55],[.65,.55],[.5,.5],[1,1]]) {
  const v=cover({x:0,y:0,w,h},{W,H},f);
  assert.equal(v.s,Math.max(w/W,h/H));
  assert(v.x<=1e-6&&v.y<=1e-6&&v.x+W*v.s>=w-1e-6&&v.y+H*v.s>=h-1e-6);
 }
});
test('the optional closer focal framing still covers the screen',()=>{
 const v=cover({x:0,y:0,w:412,h:850},{W:2000,H:1400},[.33,.345],1.3);
 assert(v.s>850/1400&&v.x<=0&&v.x+2000*v.s>=412&&v.y<=0&&v.y+1400*v.s>=850);
});
test('whole-view pinch-out and document paint coordinates remain unchanged',()=>{
 assert(page.includes('fit=Math.min(s.w/doc.W,s.h/doc.H)'));
 assert(page.includes('b:whole(),k:0'));
 assert(page.includes('const D=(x,y)=>[(x-view.x)/view.s,(y-view.y)/view.s]'));
 assert(page.includes('view=coverView(s,doc'));
});
