const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const baseroot=process.env.BENCH_BASE;
assert(baseroot,'Set BENCH_BASE to an exact copy of unmodified 7.99.490');
const root=path.resolve(__dirname,'..'),token='\n}\n</script>\n<script>/* inside the Android app';
const fixture=`
window.qaPhoto226=(variant)=>{
 const w=784,h=1312,canvas=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const c=canvas(),m=canvas(),o=canvas(),x=c.getContext('2d'),mx=m.getContext('2d');
 const grad=x.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#386361');grad.addColorStop(1,'#0f1018');x.fillStyle=grad;x.fillRect(0,0,w,h);
 x.lineWidth=44;x.lineCap='round';mx.lineWidth=44;mx.lineCap='round';
 for(const [col,xx] of [['#070709',225],['#f5f2ee',396],['#353876',575]])for(const p of [x,mx]){
  p.strokeStyle=col;p.beginPath();p.moveTo(xx,230);p.bezierCurveTo(xx-120,425,xx+94,515,xx+48,792);p.stroke()
 }
 x.strokeStyle='#d5d6d4';x.lineWidth=2;x.beginPath();x.moveTo(394,257);x.bezierCurveTo(300,425,470,515,443,721);x.stroke();
 const scene={mask:mx.getImageData(0,0,w,h).data,inks:new Uint8Array(inkG.length).fill(1),p:2,mono166:variant===2,sharp174:.62,real188:.60,panes165:[[.17,.20,.89,.92,.6,.36,1]],flashRough221:.15};
 camera159(c,o,w,h,variant===0?0:23,variant===0?0:variant===1?.71:1,variant===0?0:.22,scene);
 return o.toDataURL('image/png')
};`;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']});
 try{
 for(const file of ['index.html','ipad.html']){
  const out=[];
  for(const dir of [baseroot,root]){
   const html=fs.readFileSync(path.join(dir,file),'utf8');assert.equal(html.split(token).length,2);
   const p=await b.newPage({...devices[file==='ipad.html'?'iPad (gen 7) landscape':'Pixel 7']});
   await p.route('https://handstyle.test/**',r=>r.fulfill({body:html.replace(token,fixture+token),contentType:'text/html'}));
   await p.goto('https://handstyle.test/'+file);
   out.push(await p.evaluate(()=>[0,1,2].map(n=>qaPhoto226(n))));
   await p.close();
  }
  assert.deepEqual(out[0],out[1]);
  console.log(file,'three full-resolution renderer PNGs byte-identical');
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
