// Diagnostic coupon, not an app surface or a mocked screenshot.
// Use the production contact, wicking, and bolt-height functions.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const js=fs.readFileSync(path.join(__dirname,'../src/js/05e-micro-surface.js'),'utf8');
const {response,wick,bolt}=vm.runInNewContext(js.slice(0,js.indexOf('const microWall230'))+';({response:microResponse230,wick:microWick230,bolt:microBolt230})');
const W=1200,H=424,ramp=(t)=>{t=C(t);return t*t*(3-2*t)},C=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function hash(x,y){let q=Math.imul(x,374761393)+Math.imul(y,668265263);q=Math.imul(q^(q>>>13),1274126177);return ((q^(q>>>16))>>>0)/4294967295}
function n(x,y){const a=Math.floor(x),b=Math.floor(y),u=ramp(x-a),v=ramp(y-b);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}
const out=Buffer.alloc(W*H*3),zbuf=new Float32Array(W*H),lab=new Uint8Array(W*H),pbuf=new Float32Array(W*H),gapbuf=new Float32Array(W*H),obuf=new Float32Array(W*H),sb=new Float32Array(W*H),ab=new Float32Array(W*H),gb=new Float32Array(W*H);
const center=x=>113+x*.172,boltCx=763,boltCy=center(boltCx)+6,boltR=42;
const chipEdge=y=>509+65*(n(11,y/62)-.5)+37*(n(y/39,6)-.5)+16*(n(y/9.4,5)-.5);
const woodGrain=(x,y)=>x+3.1*Math.sin(y*.012+x*.02)+1.7*Math.sin(y*.036+x*.013)+6.6*Math.sin(y*.006);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=y*W+x,low=n(x/24,y/25),fine=n(x/2.2,y/2.3),tone=n(x/8,y/7.5),salt=hash(x,y);
 let h,por,oil=0,gap=0,steel=0,ao=0,g=0,k;
 if(x<300){
  const p=C((.40-fine)*5.6)*C((tone-.23)*3);
  h=(fine-.52)*.48+(tone-.55)*.34-p*.49;
  por=.57+.32*C(p+low*.33);ao=p*.75;k=0;
  out[i*3]=112+low*40+tone*17-p*56+salt*13;out[i*3+1]=63+low*24+tone*15-p*34;out[i*3+2]=41+low*15+tone*13-p*25;
 }else if(x<600){
  const edge=x-chipEdge(y),island=edge>1.1;
  const crack= Math.abs(edge)<2.8,underside=edge>=1.2&&edge<10;
  const s=n(x/7,y/4.5);
  h=(island?.45:-.18)+(fine-.45)*.12+(underside?.37:0)-(crack?.65:0);
  gap=crack?.85:0;ao=crack?.8:underside?.62:0;por=island?.075:.25+.22*tone;steel=island?.12:.32;k=1;
  const a=crack?[34,35,33]:underside?[114,100,72]:island?[78,105,98]:[143,119,91];
  for(let q=0;q<3;q++)out[i*3+q]=a[q]+s*13+fine*11;
 }else if(x<900){
  const a=micro(x-boltCx,y-boltCy),d=Math.hypot(x-boltCx,y-boltCy)/boltR;
  h=a.h+(fine-.48)*.10;gap=a.gap;ao=a.ao;oil=a.oil;steel=.55+.43*a.steel;por=.055;k=2;
  const f=d<1.02&&a.steel>.9,ring=a.ao;
  const gr=136+tone*11+fine*17+(f?27:0)-ring*58-oil*34+7*Math.sin(y/2.4+n(x/4,y/16)*.29);
  out[i*3]=gr*.94;out[i*3+1]=gr;out[i*3+2]=gr*1.015;
 }else{
  const u=woodGrain(x,y),fiber=.53*n(u/2.15,y/57)+.29*n(u/4.2,y/112)+.18*n(u/13,y/180);
  const groove=C((.50-fiber)*4.7),splinter=C((fiber-.61)*4.5);
  h=.14+.59*splinter-.65*groove+(fine-.5)*.11;ao=groove*.49;gap=splinter>.72?.39*splinter:0;por=.68+.23*groove;g=.93;k=3;
  out[i*3]=143+fiber*66+fine*10-groove*26;
  out[i*3+1]=98+fiber*49+fine*8-groove*31;
  out[i*3+2]=59+fiber*40+fine*6-groove*26;
 }
 zbuf[i]=h;pbuf[i]=por;gapbuf[i]=gap;obuf[i]=oil;sb[i]=steel;ab[i]=ao;gb[i]=g;lab[i]=k;
}
function micro(x,y){return bolt(x,y,boltR,.30,true)}
let a0=0,a1=0,a2=0,a3=0;
for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
 const i=y*W+x,h=zbuf[i],dx=(zbuf[i+1]-zbuf[i-1])*.70,dy=(zbuf[i+W]-zbuf[i-W])*.7,k=(zbuf[i+1]+zbuf[i-1]+zbuf[i+W]+zbuf[i-W]-4*h)*.68;
 const r=response(h,dx,dy,k,ab[i],pbuf[i],obuf[i],gapbuf[i],sb[i],.78,.9),p=lab[i],f=n(x/3,y/4),u=woodGrain(x,y);
 // One centerline, one base color and nib width. Capillary wetting widens
 // only beside the line, and the fastener redirects ink around its shoulder.
 const bh=Math.hypot(x-boltCx,y-boltCy)/boltR,curve=p===2&&bh<1.75?8*Math.exp(-Math.pow((bh-1.13)/.33,2))*Math.sin((x-boltCx)/19):0;
 const d=Math.abs(y-center(x)-curve+1.05*Math.sin(x/23)), edge=25.5+4.3*(n(x/71,5)-.5)+2.25*(n(x/9.1,18)-.5)+1.8*(n(x/3.9,22)-.5);
 const wk=wick(pbuf[i],gb[i],.58);
 const along=p===3?wk.along*(.65+2.52*n(u/1.15,y/24))*C((.91-n(u/2.2,y/52))*1.9):wk.across*(.37+2.3*f);
 const fringe=ramp((edge+along+2.5-d)/Math.max(1,along+2.4))*ramp((d-edge+3)/4)*(.14+(p===3?.61:.45)*pbuf[i]);
 let alpha=ramp((edge+1.4-d)/3.7)*(.79+.09*f)*Math.min(1,r.transfer*1.15)*(1-.18*r.uptake)+fringe;
 if(p===2&&r.pocket>.31&&r.lip<.40&&d<edge+10){alpha=Math.max(alpha,r.pocket*.74*ramp((edge+10-d)/13));a2++}
 if(p===3&&d>edge){alpha*=.51+.49*n(u/1.15,y/49)}
 alpha=C(alpha);
 if(gapbuf[i]>.66&&d<edge-4){assert(alpha<.56);a1++}
 if(p===0&&alpha>.23)a0++;
 if(p===3&&d>edge+4&&alpha>.04)a3++;
 const dull=1-r.rough,cut=32*ab[i],shine=Math.pow(C(.69-dx*2.3-dy*3.5),4)*r.spec*91;
 const baseShade=C((-dx*.70-dy*.78)*100-cut,-66,57),shift=(dull*.17+r.spec*.69)*shine;
 const ink=[36+r.shade*.52+shine*.83+16*r.uptake,28+r.shade*.48+shine*.85+7*r.uptake,76+r.shade*.64+shine+shift];
 for(let q=0;q<3;q++){const j=i*3+q;out[j]=C((out[j]+baseShade)*(1-alpha)+ink[q]*alpha,0,255)}
}
assert(a0>4000&&a1>25&&a2>100&&a3>20,JSON.stringify({a0,a1,a2,a3}));
fs.writeFileSync(process.argv[2]||'/tmp/micro-swatch.ppm',Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),out]));
console.log({rustStrokePixels:a0,visibleGapPixels:a1,boltPooling:a2,grainFringePixels:a3});
