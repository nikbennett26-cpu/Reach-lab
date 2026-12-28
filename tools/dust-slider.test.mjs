import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),cam=r('src/js/30-brew-lab-card.js'),ui=r('src/pieces/studio-ui.js'),body=r('src/body.html');
test('Dust sits right under Flash, shows with it, and both apps read, reset and rest it',()=>{
 assert(/id="flash159"[^\n]*\n\s*<label data-with="flash">Dust<input id="dust159"[^>]*value="30"/.test(body));
 for(const s of [cam,ui]){assert(s.includes("l.dataset.with===b.dataset.t"));assert(s.includes("s.dust826=+$s('dust').value/30"));assert(s.includes("$s('dust').value='30'"));assert(s.includes("$s('dust').disabled"));assert(/\$s\('real'\),\$s\('dust'\)\]/.test(s))}
 assert.equal(cam.split('dust826:v.c.dust').length,3,'the video takes it along both ways')});
