import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),a=s.indexOf('LEAKS=['),z=s.indexOf('\n',s.indexOf('function leakAt(i)'));
const leak=(C,view,doc)=>Function('clear','view','doc','surfSc','const '+s.slice(a,z)+';return leakAt')(()=>C,view,doc,[0,0,1,1]);
test('on a phone both drips land in view, above the bar (867)',()=>{const C={x:0,y:58,w:412,h:706},view={s:.507,x:-388,y:0},doc={W:2345,H:1759},f=leak(C,view,doc),X=x=>x/1448*doc.W*view.s+view.x,Y=y=>y/1086*doc.H*view.s;for(const i of[0,1]){const[x,y]=f(i);assert.ok(X(x)>20&&X(x)<392);assert.ok(y>=886&&Y(y)<C.y+C.h-10)}assert.notEqual(f(0)[0],f(1)[0])});
test('with the floor behind the toolbar a drop still falls, and lands behind it (882)',()=>{const p=leak({x:0,y:58,w:400,h:600},{s:.489,x:-373,y:0},{W:2345,H:1759})(0);assert.ok(p&&p[1]===948);assert.equal(leak({x:0,y:58,w:20,h:600},{s:.489,x:-373,y:0},{W:2345,H:1759})(0),null)});
test('pale colours let the wall through in a fill, dark ones do not',()=>{assert.match(s,/thin=solid\|\|METAL\.includes\(col\)\|\|col===TAR\?1:mix\(1,/);assert.match(s,/skl\?2\.1\*/)});
test('a device that asks for less movement is told once',()=>assert.match(s,/localStorage\.calmTold='1'/));
