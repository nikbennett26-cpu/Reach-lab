import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const r=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('a buyer who is stuck finds the same address everywhere',()=>{for(const p of['src/body.html','docs/pieces/index.html','docs/index.html','docs/privacy.html'])assert(r(p).includes('mailto:irlab.uk@gmail.com'),p);assert(r('src/js/29c-paywall.js').includes('email irlab.uk@gmail.com'))});
