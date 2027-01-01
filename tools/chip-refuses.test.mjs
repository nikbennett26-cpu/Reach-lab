import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('the spray has three ways and laying a line four, and the one that works is kept',()=>{for(let k=0;k<7;k++)assert(k===0?s.includes('#if KD<1'):s.includes(`#if KD<0||KD==${k}\n`),'kind '+k);assert(s.includes('#if CUT<2')&&s.includes('#if CUT<1')&&s.includes('#if CUT>2'));assert(s.includes('localStorage.pieces_gl=JSON.stringify(glW)'));assert(s.includes('let h=heal()'))});
test('every #if in the drawing programs is closed',()=>{assert.equal(s.split('\n').filter(l=>/^#if/.test(l)).length,s.split('\n').filter(l=>/^#endif/.test(l)).length)});
test('pictures go by way of the screen when a hidden one is refused, and by hand when that is refused too',()=>{assert(s.includes('if(!any)viaCv=true'));assert(s.includes('if(glErr())hidBad=true'));assert(s.includes('d=onScreen(w,h,q)')&&s.includes('d=byHand(w,h,q)'));assert(!/cv\.width=w;cv\.height=h/.test(s),'the screen keeps its size');assert(s.includes('ly.th=toCanvas(new ImageData(d,w,h))'))});
test('the strip of wall pictures is named after how many walls are in it',()=>{const i=s.indexOf('const WALLS={'),w=new Function(s.slice(i,s.indexOf('\n/* the joints between',i))+';return WALLS')(),n=Object.keys(w).length,f=`walls-${n}.webp`;assert(s.includes(`url(${f})`),f);assert(existsSync(new URL('../docs/pieces/'+f,import.meta.url)));assert(s.includes(`40%/calc(${n}00%*1.03) auto`))});

test('a way that loses the paint without an error is ruled out before a picture is made',()=>{assert(s.includes('if(only<0)wayCheck()'));assert(s.includes('if(!e&&seen(d)){hidOk=true;return}hidBad=true'))});
