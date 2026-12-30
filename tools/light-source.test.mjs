import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const [SKY,K]=new Function(s.match(/const SKYKEY=[\s\S]*?\}\},\n/)[0].replace(/,\n$/,'')+';return[SKYKEY,KEYS]')();
test('every wall has a light the highlights can come from, never more than three, always in front of the wall',()=>{
 for(const l of[SKY,...Object.values(K).flatMap(k=>[k.d,k.n].filter(Boolean))]){assert.ok(l.length>0&&l.length<=3);for(const[x,y,z,w]of l){assert.ok(z>.1&&w>0&&w<=1);assert.ok(x>-.5&&x<1.5&&y>-1&&y<1)}}
});
test('walls with lamps of their own at night say where those are',()=>{for(const w of s.match(/FLOOD=\[([^\]]*)\]/)[1].match(/\w+/g))assert.ok(K[w]?.n,w)});
/* the same sums as keyLight: where on a wall full of chrome does it shine? */
function where(l,W=60,H=40,A=4/3){let X=0,Y=0,T=0;const n=v=>{const r=Math.hypot(...v);return v.map(q=>q/r)};for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W,y=(j+.5)/H,V=n([(.5-x)*A*.45,(y-.5)*.45,1.7]);let h=0;for(let a=0;a<12;a++)for(let b=0;b<12;b++){const sw=[Math.cos(a*.5236)*.42,Math.cos(b*.5236)*.42];for(const[kx,ky,kz,kw]of l){const d=[(kx-x)*A,y-ky,kz],r=d[0]**2+d[1]**2+d[2]**2,g=kw/(1+r/(.25+2*kz*kz)),L=n(d),q0=n(L.map((v,m)=>v+V[m])),q=[q0[0]/Math.max(q0[2],.2),q0[1]/Math.max(q0[2],.2)],c=Math.min(1,.4/Math.max(Math.hypot(...q),.001)),m=Math.hypot(sw[0]-q[0]*c,sw[1]-q[1]*c),t=Math.min(1,Math.max(0,(Math.sqrt(r)-.4)/1.8)),b2=.17+.13*t*t*(3-2*t);h+=Math.exp(-m*m/(2*b2*b2))*g}}h*=h;X+=x*h;Y+=y*h;T+=h}return[X/T,Y/T]}
test('the shine gathers on the side the lamp is on',()=>{
 const b=where(K.brick.n),r=where(K.shutter.n),t=where(K.tracks.n);assert.ok(b[0]<.42&&b[1]<.45,'Brooklyn at night: top left '+b);assert.ok(r[0]>.55,'Shutter at night: right '+r);assert.ok(t[0]>.58,'Tracks at night: right '+t);
});
