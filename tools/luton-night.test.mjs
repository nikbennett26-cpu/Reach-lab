import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const py=readFileSync(new URL('./walls/luton_night.py',import.meta.url),'utf8'),im=readFileSync(new URL('../docs/pieces/lamp-luton.webp',import.meta.url));
test("the light on the van's paint is kept without loss, or a plain fill shows squares",()=>{assert.equal(im.toString('latin1',8,12),'WEBP');assert.equal(im.toString('latin1',12,16),'VP8L');assert.match(py,/IMWRITE_WEBP_QUALITY,101/)});
