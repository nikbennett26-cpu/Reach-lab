import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8');
test('the cardboard is on the bar, once',()=>{assert.equal(s.split('id="bCard"').length,2);const a=s.indexOf('<footer id="bar"'),b=s.indexOf('</footer>',a),i=s.indexOf('id="bCard"');assert(i>a&&i<b)});
test('nothing lands under the cardboard, the dust round a line included',()=>{assert(s.includes('n.a+=(dusty(n.a)-n.a)*card(v);'));assert(!s.includes('n.a=dusty(n.a);'))});
test('fingers on the card move the card, not the wall, and a palm before the Pencil is undone',()=>{assert(s.includes('if(cardGrab()){tap=null;return}gest();return}'));assert(s.includes('if(cardGrab())return;lone=e.pointerId'));assert(s.includes('cardBack();pts.clear()'))});
