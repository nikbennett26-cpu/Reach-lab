import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(process.env.HTML||resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__gateBatQA={
 prepare(){create(0,'gate');doc.light=2;$('intro').hidden=true;$('shop').hidden=true;$('gal').hidden=true;Object.assign(S,{room:true,music:false,snd:false,scene:true});panel(null);ui();wakeAudio();dirtyView=true},
 ready(){return skyFor==='gate'&&!!skyIm&&!!surfPx&&!!hr?.air},
 crop(){view.s=Math.min(innerWidth/doc.W,innerHeight/doc.H);view.x=(innerWidth-doc.W*view.s)/2;view.y=(innerHeight-doc.H*view.s)/2;dirtyView=true;},
 draw(){weatherAirReset();weatherAirStep(.01);weatherAir.b=0;weatherAirStep(.01);const e=weatherAir?.event;if(!e)return null;e.dir=1;e.phase=.4;e.high=.025;e.span=.011;e.speed=5.5;
  const data=[];for(let i=1;i<30;i++){e.time=e.duration*i/30;gateBatDraw(e,1);const c=e.sheet,g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let j=3;j<d.length;j+=4)if(d[j]>80)n++;data.push(n)}
  let i=data.indexOf(Math.max(...data));e.time=e.duration*(i+1)/30;gateBatDraw(e,1);return {kind:e.kind,frames:data,max:Math.max(...data),min:Math.min(...data),room:hr?.profile?.room,err:gl.getError(),style:e.sheet.style.cssText};
 },
 state(){return {event:weatherAir?.event?.kind||null,room:hr?.profile?.room,err:gl.getError(),trouble}},
 stop(){S.scene=false;weatherAirStep(.1);return this.state()},
 day(){S.scene=true;doc.light=0;weatherAirStep(.1);return this.state()}
};
`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();const data=readFileSync(path);if(q.headers.range){const [,a,b]=q.headers.range.match(/bytes=(\d+)-(\d*)/)||[];if(a!=null){const x=+a,y=b?Math.min(+b,data.length-1):data.length-1;r.writeHead(206,{'Content-Type':mime[extname(path)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Range':`bytes ${x}-${y}/${data.length}`,'Content-Length':y-x+1});return r.end(data.subarray(x,y+1))}}r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream','Content-Length':data.length});r.end(data)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h] of [[412,850],[1080,810]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>window.PIECES?.doc&&window.__gateBatQA,{},{timeout:120000});
 await p.evaluate(()=>__gateBatQA.prepare());await p.waitForFunction(()=>__gateBatQA.ready(),{},{timeout:90000});
 await p.evaluate(()=>__gateBatQA.crop());const a=await p.evaluate(()=>__gateBatQA.draw());assert.equal(a.kind,'bat');assert.ok(a.max>4,JSON.stringify(a));assert.equal(a.min,0);assert.equal(a.room,'v10-gate-night.mp3');assert.equal(a.err,0);console.log('GATE',w,h,JSON.stringify(a));
 await p.screenshot({path:'/tmp/gate-bat-'+w+'.png'});
 assert.equal((await p.evaluate(()=>__gateBatQA.stop())).event,null);assert.equal((await p.evaluate(()=>__gateBatQA.day())).event,null);assert.deepEqual(errors,[]);await ctx.close();
}}finally{await b.close();srv.close()}
