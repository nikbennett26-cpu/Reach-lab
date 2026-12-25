/* One train, several painters. Each person paints a whole carriage of their own and sends the train on as a PDF:
   a messenger leaves a PDF alone (pictures get shrunk), and a mate without the app still sees the train in it.
   The carriages sit in the PDF as ordinary JPEGs. One comment line near the end says where each of them is. */
window.HSTrain=(()=>{
 const MAX=2,OLD=6/* the first version made trains of up to six: those still open */,MARK='%HSTRAIN1 ',LINK='https://handstylestudio.com/pieces/?from=start&train=1',
  /* where one carriage is cut from the next: the middle of the gap, as a part of the picture's width */
  CUT={longtrain:[57/2172,1-50/2172],longcarriage:[57/2172,1-53/2172],/* where the two gangways meet */longsprinter:[35/2172,2138/2172]},shape=surf=>surf==='longsprinter'?4.2:3;/* how long one carriage is against its height */
 /* the part of carriage i of n that shows: the first keeps its left end, the last its right end */
 const span=(surf,i,n)=>[i?CUT[surf][0]:0,i<n-1?CUT[surf][1]:1];
 const width=(surf,n)=>{let w=0;for(let i=0;i<n;i++){const[a,b]=span(surf,i,n);w+=b-a}return w*shape(surf)};/* against the height */
 const enc=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255),id=s=>typeof s==='string'&&/^[\w-]{1,40}$/.test(s),num=v=>Number.isFinite(v)&&v>0;
 /* t: {id,surf,cars:[{c,m,at,w,h}]}, pics: a Uint8Array of JPEG for each */
 function pack(t,pics){const n=t.cars.length,S=900,H=S/shape(t.surf),F=96,W=Math.round(width(t.surf,n)*H),parts=[],off=[];let len=0;
  const put=x=>{const b=typeof x==='string'?enc(x):x;parts.push(b);len+=b.length},obj=(k,x)=>{off[k]=len;put(k+' 0 obj\n'+x+'\nendobj\n')},f=v=>+v.toFixed(3);
  let c=`0.04 0.04 0.043 rg 0 0 ${W} ${H+F} re f\n`,x=0;
  t.cars.forEach((_,i)=>{const[a,b]=span(t.surf,i,n);c+=`q ${f(x)} ${F} ${f((b-a)*S)} ${H} re W n ${S} 0 0 ${H} ${f(x-a*S)} ${F} cm /P${i} Do Q\n`;x+=(b-a)*S});
  const say=n<MAX?[`Handstyle Studio train, ${n} of ${MAX} carriages painted`,'Paint the next carriage: tap here, then pick this file.']:[`Handstyle Studio train, ${n===2?'both':'all '+n} carriages painted`,'To see it in the app: tap here, then pick this file.'];
  c+=`BT /F 24 Tf 0.95 0.94 0.92 rg 24 56 Td (${say[0]}) Tj 0 -32 Td 0.7 0.69 0.66 rg (${say[1]}) Tj ET\n`;
  put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H+F}]/Contents 4 0 R/Annots[6 0 R]/Resources<</Font<</F 5 0 R>>/XObject<<${t.cars.map((_,i)=>`/P${i} ${7+i} 0 R`).join('')}>>>>>>`);
  obj(4,`<</Length ${c.length}>>\nstream\n${c}\nendstream`);obj(5,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
  obj(6,`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[0 0 ${W} ${F}]/A<</S/URI/URI(${LINK})>>>>`);
  const cars=t.cars.map((k,i)=>{const p=pics[i];off[7+i]=len;put(`${7+i} 0 obj\n<</Type/XObject/Subtype/Image/Width ${k.w}/Height ${k.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.length}>>\nstream\n`);const o=len;put(p);put('\nendstream\nendobj\n');return{c:k.c,m:k.m,at:k.at,w:k.w,h:k.h,o,l:p.length}});
  put(MARK+JSON.stringify({id:t.id,surf:t.surf,cars})+'\n');const x0=len,N=7+n;
  put(`xref\n0 ${N}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF\n`);
  const out=new Uint8Array(len);let q=0;for(const b of parts){out.set(b,q);q+=b.length}return out}
 /* a file from somebody else: anything not exactly as pack() makes it is turned away */
 function unpack(b){const tail=b.subarray(Math.max(0,b.length-16384));let s='';for(const v of tail)s+=String.fromCharCode(v);const i=s.lastIndexOf(MARK),e=s.indexOf('\n',i);if(i<0||e<0)throw new Error('not a train');
  const j=JSON.parse(s.slice(i+MARK.length,e));if(!id(j.id)||!Object.hasOwn(CUT,j.surf)||!Array.isArray(j.cars)||!j.cars.length||j.cars.length>OLD||new Set(j.cars.map(c=>c?.c)).size!==j.cars.length)throw new Error('not a train');
  const pics=[],cars=j.cars.map(k=>{if(!k||!id(k.c)||![k.m,k.at,k.w,k.h,k.o,k.l].every(num)||k.w>4096||k.h>2048||k.l>12e6||k.o+k.l>b.length)throw new Error('damaged');const p=b.slice(k.o,k.o+k.l);if(p[0]!==255||p[1]!==216||p[p.length-2]!==255||p[p.length-1]!==217)throw new Error('damaged');pics.push(p);return{c:k.c,m:k.m,at:k.at,w:k.w,h:k.h}});
  return{t:{id:j.id,surf:j.surf,cars},pics}}
 /* two copies of the same train: every carriage from both, in the order they were hooked on, the newer picture of each. Gives the carriages and which to take from the second copy */
 function merge(a,b){const m=new Map(a.map(c=>[c.c,{...c,from:0}]));for(const c of b){const o=m.get(c.c);if(!o)m.set(c.c,{...c,from:1});else if(c.at>o.at)m.set(c.c,{...c,m:o.m,from:1})}return[...m.values()].sort((x,y)=>x.m-y.m||(x.c<y.c?-1:1)).slice(0,OLD)}
 return{MAX,CUT,shape,span,width,pack,unpack,merge,LINK}
})();
