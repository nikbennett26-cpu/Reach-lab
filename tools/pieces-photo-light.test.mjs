import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),cam=r('src/js/30-brew-lab-card.js'),ui=r('src/pieces/studio-ui.js'),page=r('docs/pieces/index.html'),generated=r('docs/pieces/studio.js');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const lens=cut(cam,'function lens752(', '// The bent picture:');
const place=cut(cam,'function flashPlace619(', 'function flashLobe225(');
const pool=cut(ui,'function flashSource159(', 'function flashed(');
const {source,L}=new Function(lens+place+pool+'return{source:flashSource159,L:lens752}')();
function near(a,b,eps=1e-10){assert.ok(Math.abs(a[0]-b[0])<eps&&Math.abs(a[1]-b[1])<eps,JSON.stringify({a,b}))}
test('straight photo with no wide lens keeps the original daylight pool coordinates',()=>{
 near(source({},640,1320,0),[.505,.55]);
 near(source({spot619:[.86,.21]},640,1320,0),[.86,.21]);
 // With no explicit drag the camera uses its normal straight-image default, then bends the whole frame.
 near(source({wide752:1},640,1320,0),[.505,.55]);
});
test('daylight pool follows the actual lens and perspective from the picked photo coordinate',()=>{
 for(const [w,h] of [[640,1320],[1320,990]])for(const angle of [-29,-16,19,29])for(const [u,v] of [[.12,.17],[.84,.22],[.74,.71]]){
  const scene={spot619:[u,v],wide752:1,seed:91827},A=angle*Math.PI/180,a=L(w,h,1,91827).at(u,v);
  const k=.42*Math.sin(A),fit=1/(1+Math.abs(k)),x=a[0]*2-1,s=fit/(1+k*fit*x),expect=[(1+x*s)/2,.5+(a[1]-.5)*s*Math.cos(A)];
  near(source(scene,w,h,angle),expect);
  // Reverse perspective: pool now maps back to the same chosen straight image point.
  const [U,V]=expect;const X=2*U-1,backX=X/(fit*(1-k*X)),backScale=fit/(1+k*fit*backX);
  near([(1+backX)/2,.5+(V-.5)/(backScale*Math.cos(A))],a);
  near(source(scene,w*2,h*2,angle),expect);
 }
 const s={spot619:[.87,.16],wide752:1,seed:91827};
 assert.ok(Math.abs(source(s,640,1320,28)[0]-.87)>.03);
});
test('straight and adjusted pool positions are cached by the actual transformed coordinates',()=>{
 assert.match(ui,/\[u,v\]=flashSource159\(s,ow,oh,angle\),k=\[b===s\.base\?0:s\.index,f,u,v\]\.join\(\)/);
 assert.match(ui,/const \[w,h\]=dims\(s,preview\),angle=\+inputs\[0\]\.value;[^\n]*camera159\(s\.flick915\?s\.base:flashed\(s,w,h,angle\),full,w,h,angle/);
 assert.ok(generated.includes(pool.trim()));
});
test('only photo capture permits remaining wet shine in static lit render; the scene remains frozen',()=>{
 assert.match(page,/wet=shineAny&&l\.id===shineL&&\(!still\|\|photoStill\)/);
 assert.match(page,/function renderDraw\(w,h,\{wall=true,only=-1,lit=false,at=null,photo=false\}\)\{still=true;photoStill=photo;try\{/);
 assert.match(page,/finally\{still=photoStill=false;gl\.disable\(gl\.BLEND\)\}\}/);
 assert.match(page,/base=on\?toCanvas\(capture\(\{wall:true,lit:true,photo:true\}\)\):day,mask=capture\(\{wall:false\}\)/);
 assert.match(page,/async function shot\(\).*render\(doc\.W,doc\.H,\{wall:true,lit:true\}\)/);
});
