import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
test('every wall that is shown is in the list once, by the kind of place',()=>{const P=JSON.parse(cut("const PLACES=[[","];{const l=").replace('const PLACES=','').replace(/'/g,'"')+']'),all=P.flatMap(p=>p[1]);assert.equal(new Set(all).size,all.length);assert(all.length===20);for(const k of all)assert(new RegExp('[{,/]'+k+':\\{').test(s)||s.includes('WALLS.'+k+'={'),k)});
