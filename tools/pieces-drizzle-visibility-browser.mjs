import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('docs'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.jpg':'image/jpeg'};
const raw=readFileSync(process.env.HTML||resolve(root,'pieces/index.html'),'utf8'),marker='\n}\n</script>\n</body>';
const hook=`
window.__weatherTest={
 prepare(){create(0,'midnight');$('intro').hidden=true;$('shop').hidden=true;Object.assign(S,{room:false,music:false,snd:false,scene:true});ui();},
 timer(){weatherAirReset();weatherAirStep(.01);return weatherAir.r},
 prepareFrame(){weatherAirReset();weatherAirStep(.01);weatherAir.r=0;weatherAirStep(.01);weatherAir.event.time=5;weatherAirDrizzle(weatherAir.event,1);return {timer:weatherAir.r,duration:weatherAir.event.duration,drops:weatherAir.event.drops.length}},
 measure(){const e=weatherAir.event,c=e.beam, data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,b=0,weighted=0,max=0;for(let i=3;i<data.length;i+=4){if(data[i]>10)n++;if(data[i]>40)b++;weighted+=data[i];max=Math.max(max,data[i]);}return {n,b,weighted,max,canvas:[c.width,c.height],bounds:[c.style.left,c.style.top,c.style.width,c.style.height],active:e.kind,water:e.water.width};},
 pause(){const previous=weatherAir.r;window.HS_pause_before=previous;return previous},
 afterPaint(){return {timer:weatherAir?.r,old:window.HS_pause_before,event:weatherAir?.event||null}},
 start(kind){weatherAirReset();if(kind==='aircraft'){weatherAirStep(.01);weatherAir.a=0;}else{weatherAirStep(.01);weatherAir.r=0;}weatherAirStep(.01);weatherAirStep(.1);return this.state()},
 state(){return {surface:doc.surf,active:weatherAir?.event?.kind||null,nodes:weatherAir?.event?.nodes.map(n=>({type:n.tagName,left:n.style.left,top:n.style.top,width:n.style.width,height:n.style.height,opacity:n.style.opacity,draw:n.tagName==='CANVAS'&&n.width>0&&n.height>0}))||[],err:gl.getError()}},
 stop(){S.scene=false;weatherAirStep(.1);return this.state()},
 crop(){view.s=Math.min(innerWidth/doc.W,innerHeight/doc.H);view.x=(innerWidth-doc.W*view.s)/2;view.y=(innerHeight-doc.H*view.s)/2;dirtyView=true;}
};
`;
assert.ok(raw.includes(marker));const html=raw.replace(marker,hook+marker);
const srv=createServer((q,r)=>{const p=new URL(q.url,'http://localhost').pathname,path=resolve(root,'.'+p);if(p==='/pieces/index.html')return r.writeHead(200,{'content-type':'text/html'}).end(html);if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile())return r.writeHead(404).end();const data=readFileSync(path);if(q.headers.range){const [,a,b]=q.headers.range.match(/bytes=(\d+)-(\d*)/)||[];if(a!=null){const x=+a,y=b?Math.min(+b,data.length-1):data.length-1;r.writeHead(206,{'Content-Type':mime[extname(path)]||'application/octet-stream','Accept-Ranges':'bytes','Content-Range':`bytes ${x}-${y}/${data.length}`,'Content-Length':y-x+1});return r.end(data.subarray(x,y+1))}}r.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream','Content-Length':data.length});r.end(data)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [w,h] of [[412,850],[1080,810]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/pieces/index.html?from=start',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PIECES?.doc&&window.__weatherTest);
 await p.evaluate(()=>window.__weatherTest.prepare());await p.waitForFunction(()=>PIECES.surfPx&&PIECES.doc.surf==='midnight',{timeout:60000});
 await p.evaluate(()=>__weatherTest.crop());const timer=await p.evaluate(()=>__weatherTest.timer());const stats=await p.evaluate(()=>__weatherTest.prepareFrame());let data=await p.evaluate(()=>__weatherTest.measure());console.log(w,h,JSON.stringify({timer,stats,data}));await p.screenshot({path:'/tmp/drizzle-'+(process.env.OLD?'old':'v2')+'-'+w+'.png'});if(!process.env.OLD){assert.ok(timer>=11&&timer<=25);assert.ok(stats.duration>=18&&stats.duration<=22&&stats.drops===48);assert.ok(data.n>=50&&data.b>=12,JSON.stringify(data));await p.evaluate(()=>__weatherTest.pause());await p.mouse.move(w*.4,h*.5);await p.mouse.down();await p.waitForTimeout(200);await p.mouse.up();const x=await p.evaluate(()=>__weatherTest.afterPaint());assert.ok(!x.event&&x.timer>25&&x.timer<=x.old,JSON.stringify(x));}let a=await p.evaluate(()=>__weatherTest.start('drizzle'));assert.equal(a.active,'drizzle');assert.ok(a.nodes.every(n=>n.draw),JSON.stringify(a));assert.equal(a.err,0);await p.mouse.move(w*.4,h*.5);await p.mouse.down();await p.waitForTimeout(200);await p.mouse.up();assert.equal((await p.evaluate(()=>__weatherTest.state())).active,null);
 a=await p.evaluate(()=>__weatherTest.start('aircraft'));assert.equal(a.active,'aircraft');assert.equal(a.nodes[0].type,'I');assert.equal(a.err,0);assert.equal((await p.evaluate(()=>__weatherTest.stop())).active,null);assert.deepEqual(errors,[]);console.log(w,h,JSON.stringify(a));await ctx.close();
}}finally{await b.close();srv.close()}
