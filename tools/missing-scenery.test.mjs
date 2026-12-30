import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const lay=s.slice(s.indexOf('function fxLay(M,F){'),s.indexOf('/* all the layers under that light */'));
test('only water is drawn from a copy of the screen, and it has a second way',()=>{
 assert.equal((lay.match(/fxCopy\(/g)||[]).length,2);assert.match(lay,/F\.k==='rip'[\s\S]*fxCopy[\s\S]*F\.k==='flow'[\s\S]*fxCopy/);
 for(const k of['tube:`','lamp:`','car:`']){const i=s.indexOf('\n'+k);assert.ok(i>0,k);assert.ok(!s.slice(i,s.indexOf('}`',i)).includes('scr('),k)}
 assert.match(s,/fxStep,ripStep,gliStep,roomStep,/)});
test('Android saving power does not still the scenery, his own switch does',()=>{
 const line=s.match(/ROBOT=[^\n]*?calm=\{get matches\(\)\{return[^}]*\}\}/)[0];
 const calm=(ua,touch,ask,scene)=>new Function('navigator','calmAsk','S','const '+line+';return calm.matches')({userAgent:ua,maxTouchPoints:touch},{matches:ask},{scene});
 assert.equal(calm('Linux; Android 15',5,true,null),false);assert.equal(calm('X11; Linux x86_64',10,true,null),false);
 assert.equal(calm('Macintosh',0,true,null),true);assert.equal(calm('Linux; Android 15',5,false,false),true)});
test('a preview has a whole number of dots',()=>{assert.match(s,/function testMarkGo\([^)]*\)\{W=Math\.max\(1,Math\.round\(W\)\);H=Math\.max\(1,Math\.round\(H\)\)/)});
test('the television changes at most twice in a second',()=>{const m=s.match(/R\.at=Math\.random\(\)<\.35\?ambR\(([.\d]+),/);assert.ok(+m[1]>=.5)});
test('the room over the shutters has its pictures',()=>{for(const f of['midnight-room.webp','midnight-who.webp'])assert.ok(existsSync(new URL('../docs/pieces/'+f,import.meta.url)))});
