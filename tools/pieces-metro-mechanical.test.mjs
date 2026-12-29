import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../docs/pieces/',import.meta.url);
const s=readFileSync(new URL('index.html',root),'utf8');
const base=s.indexOf('const HEAR='),end=s.indexOf('const hearScene=',base);
const H=new Function(s.slice(base,end)+';return HEAR;')();
const fields=new Function('return '+s.match(/const fields=(\{.*?\});/s)[1])();
const late=new Function('return '+s.match(/const lateFields=(\{.*?\});/s)[1])();
test('parked Brussels metro has only its own quiet mechanical room bed',()=>{
 const m=H.metro;
 assert.equal(m.room,'snd-metro-mechanical.mp3');
 assert(existsSync(new URL(m.room,root)));
 assert.equal(m.mechanical,1);
 assert.equal(m.len,24);
 assert(m.vol<=.1);
 assert(!m.amb&&!m.bits&&!m.train&&!m.bell&&!m.cars&&!m.drip);
 assert(!fields.metro?.length&&!late.metro?.length);
 assert(H.subway.train&&H.subway.bell&&H.longtrain.amb);
});
test('metro visual sweep does not need a train recording',()=>{
 const amb=s.slice(s.indexOf('function ambStep('),s.indexOf('/* dust in the light of the Subway'));
 assert(amb.includes('if(!M.sweep&&(M.swAt-=d)<0)'));
 assert(amb.includes('M.swAt=ambR(55,115)'));
 assert(!amb.includes('hearNext')&&!amb.includes('hr?.amb'));
 for(const k of ['M.flAt','M.dropAt','M.tubes','M.motes','M.dust'])assert(amb.includes(k),k);
});
