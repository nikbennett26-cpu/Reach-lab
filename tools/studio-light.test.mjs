import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),cam=r('src/js/30-brew-lab-card.js'),ui=r('src/pieces/studio-ui.js'),page=r('docs/pieces/index.html'),bridge=r('android/pieces/bridge.js');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
test('the studio script and the bridge are whole',()=>{new vm.Script(r('docs/pieces/studio.js'));new vm.Script(bridge)});
/* the app's save code comes in two kinds, and asking the older one the newer way threw on every picture */
for(const kind of ['old','new'])test('a photo saves through the '+kind+' kind of app',async()=>{const log=[],w={window:{},Date,setTimeout,clearTimeout,Promise,String,Uint8Array};
 const strict=(n,f)=>(...a)=>{if(a.length!==n)throw Error('Method not found');return f(...a)};
 w.window.AndroidBridge=kind==='old'?{begin:strict(2,()=>'1'),append:strict(1,b=>{log.push(b);return true}),cancel:strict(0,()=>{}),finish:strict(1,()=>'1Saved to Pictures/HandstyleStudio')}
  :{begin:strict(2,()=>'job'),append:strict(2,(i,b)=>{log.push(b);return i==='job'}),cancel:strict(1,()=>{}),finish:strict(2,()=>setTimeout(()=>w.window.__rlSaveDone(true,'Saved to Pictures/HandstyleStudio'),5))};
 const src='let busy=false;const toast=()=>{},b64=async p=>"x"+p.size;'+cut(bridge,'async function native(','/* the photo studio lies over')+'window.HSKeep='+cut(bridge,'async(f,name)=>{let last','\n')+'\nwindow.HSKeep';
 const keep=vm.runInNewContext(src,w),blob=n=>({size:n,type:'image/png',slice:(a,b)=>blob(Math.min(b,n)-a)});
 assert.equal(await keep(blob(2000000),'a.png'),'Saved to Pictures › HandstyleStudio');assert.equal(log.length,3)});
test('each thing throws the flash back by its shape',()=>{const f=vm.runInNewContext('('+cut(cam,'function metal819(','\nlet peel225')+')'),at=(k,u,v,dx=0,dy=0)=>f([0,0,1,1,k,1],u,v,dx,dy,.5,0,0);
 assert(at('h',.5,.5)>4*at('h',.5,.1),'a rail shines along its middle');assert(at('h',.5,.5,.4)>.3*at('h',.5,.5),'and far along');assert(at('v',.5,.5)>4*at('v',.1,.5));assert(at('g',.5,.5)>8*at('g',.5,.5,.3),'glass only gives a small burst');assert.equal(at('w',.5,.5),0);assert(at('r',.5,.5,1)>.10*at('r',.5,.5),'a clear strip catches light far out')});
test('every wall with metal has its things inside the picture, and the houses behind stay out of the flash',()=>{const {FAR,THINGS}=new Function(cut(page,'const FAR={','/* the same, on this')+';return{FAR,THINGS}')();for(const [id,l] of Object.entries(THINGS))for(const q of l){assert(q[0]>=0&&q[2]<=1&&q[1]>=0&&q[3]<=1&&q[0]<q[2]&&q[1]<q[3],id);assert('bhvspgw'.includes(q[4]))}assert(THINGS.panel.some(q=>q[4]==='b'));assert(FAR.panel>.15&&FAR.panel<.25);assert(cam.includes('flashPeel225,metal819,camera159b]'),'the video worker has it too')});
test('time passes in daylight and then gets the light of the hour',()=>{assert(ui.includes('x.drawImage(s.day||s.base,0,0)'));assert(ui.includes('relight(s,x,w,h)'));assert(ui.includes('for(const k of [1,.75,.5])'))});
test('the night flash: a white core and a long slope, no square sparkle on a piece, panel greys only on Roadside (821)',()=>{assert(cam.includes('if(!things&&bump617&&'));assert(cam.includes('flash&&gloss&&!things?'));assert(cam.includes('scene.ribbed819?bare819?.38:.72:.12'));assert(page.includes("ribbed:doc.surf==='panel'"))});
