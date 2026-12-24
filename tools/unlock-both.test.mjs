import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),tag=read('src/js/29c-paywall.js'),un=read('docs/pieces/unlock.js'),page=read('docs/pieces/index.html');
test('both apps check codes and take payment in exactly the same way',()=>{for(const k of [/const RL_PUB=.*?;/,/const RL_REVOKED=.*?;/,/const RL_ALPHA=.*?;/,/STRIPE_LINK='[^']+',UNLOCK_API='[^']+'/]){assert.ok(tag.match(k),String(k));assert.equal(un.match(k)?.[0],tag.match(k)[0])}for(const k of ['rlPro','rlCode','rlBuyRef','rlBuyCode'])assert.ok(un.includes(`'${k}'`)&&tag.includes(`'${k}'`),k)});
test('the photo walls and rollers are locked, dark grey, white and the caps are free',()=>{assert.match(page,/b\.dataset\.s\|\|b\.dataset\.c&&CAPS\.find\(c=>c\.id===b\.dataset\.c\)\.roll/);assert.ok(page.indexOf('src="unlock.js"')>0&&page.indexOf('src="unlock.js"')<page.indexOf('const HS=window.HSUnlock'))});
test('the tagging app ignores resting palms',()=>{const p=read('src/js/18-pointer-input.js');assert.match(p,/if\(handTouch669\(e\)\)return/);assert.match(p,/if\(idle\)\{lone669=/);assert.match(read('src/body.html'),/id="penOnly"/)});
test('the Main menu and Go buttons look exactly the same in both apps',()=>{const a=read('src/styles.css').match(/#moreSheet #away \.btn\{([^}]+)\}/)[1],b=page.match(/#away \.btn\{([^}]+)\}/)[1];assert.equal(a,b)});
test('the painting app has the tagging app\'s own camera, up to date',async()=>{const {studio}=await import('./build-studio.mjs');assert.equal(read('docs/pieces/studio.js'),studio());for(const id of ['bStudio','exP'])assert.ok(page.includes(`id="${id}"`));assert.match(read('android/pieces/bridge.js'),/\['studio159','exit159'\]/)});
