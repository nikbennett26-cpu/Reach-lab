// 856: pigment, liquid, soaked and dried are kept apart
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync('docs/pieces/index.html','utf8');
test('pigment goes with its layer and is saved beside it',()=>{assert.match(s,/if\(a\.m\)\{if\(massOf\(b\)\)blit1\(a\.m,b\.m/);assert.match(s,/s\.put\(z,l\.id\+'\|m'\)/);assert.match(s,/s\.delete\(l\.id\+'\|m'\)/);assert.match(s,/massOff=true;P_MA=null/)});
