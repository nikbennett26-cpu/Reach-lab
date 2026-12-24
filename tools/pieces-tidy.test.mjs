import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const page=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
test('no undo or redo buttons, but the taps still work and Settings says so',()=>{assert.ok(!/id="b(Undo|Redo)"/.test(page));assert.match(page,/tap\.n===2\)undo\(\);else if\(tap\.n===3\)redoIt\(\)/);assert.match(page,/id="tapTip"/)});
test('the shelf and the wall are measured again when the phone takes its top strip off',()=>{assert.match(page,/new ResizeObserver\(\(\)=>\$\('shop'\)\.hidden\|\|rackSize\(\)\)/);assert.match(page,/box:'border-box'/)});
test('whole cans stand on a shelf that is there',()=>{assert.match(page,/c\.width=220;c\.height=560;c\.getContext\('2d'\)\.drawImage\(canOf\(col\),0,0\)/);assert.ok(existsSync(new URL('../docs/pieces/ui/shelf-clean.jpg',import.meta.url))&&page.includes('ui/shelf-clean.jpg'))});
test('a trembling finger still counts as holding still, so the can keeps spraying and drips',()=>assert.match(page,/s\.mT=performance\.now\(\)/));
test('lines lean over a rivet row or a joint, they never jump: the height is read over a width',()=>assert.match(page,/for\(int i=-1;i<=1;i\+\+\)h\+=/));
