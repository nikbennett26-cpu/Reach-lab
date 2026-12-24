import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),page=read('docs/pieces/index.html'),bridge=read('android/pieces/bridge.js'),gradle=read('android/app/build.gradle'),body=read('src/body.html'),card=read('src/js/30-brew-lab-card.js');
test('the Android app copies the painting page in and adds its bridge',()=>{assert.match(gradle,/docs\/pieces/);assert.match(gradle,/bridge\.js/);assert.equal(page.split('</body>').length,2)});
test('everything the bridge touches on the painting page is still there',()=>{for(const id of ['ex','exX','gal','gX','pMore','intro','introGo','toast']){assert.ok(bridge.includes(`'${id}'`)||bridge.includes('#'+id),id);assert.ok(page.includes(`id="${id}"`),id)}assert.match(page,/visibilitychange/);assert.match(page,/k==='escape'/);assert.match(page,/\.download=/)});
test('Go Painting only shows inside the Android app',()=>{assert.match(body,/id="introPaint" hidden/);assert.match(body,/id="goPaint" hidden/);assert.match(card,/if\(window\.AndroidBridge\|\|\/\[\?&\]app=android\//)});
