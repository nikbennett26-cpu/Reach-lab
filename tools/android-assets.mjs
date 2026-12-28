// The web files the Android app carries, laid out as android/app/build.gradle's copyWeb does: node tools/android-assets.mjs <assets folder>
import {cpSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),out=process.argv[2];if(!out)throw new Error('Give the assets folder');
mkdirSync(out,{recursive:true});rmSync(out+'/pieces',{recursive:true,force:true});
cpSync(root+'index.html',out+'/index.html');cpSync(root+'ipad.html',out+'/ipad.html');cpSync(root+'manifest.webmanifest',out+'/manifest.webmanifest');cpSync(root+'brand',out+'/brand',{recursive:true});
cpSync(root+'docs/pieces',out+'/pieces',{recursive:true,filter:f=>!f.endsWith('manifest.webmanifest')});cpSync(root+'android/pieces/bridge.js',out+'/pieces/bridge.js');
const p=out+'/pieces/index.html',s=readFileSync(p,'utf8');if(s.split('</body>').length!==2)throw new Error('The painting page has no single </body>');
writeFileSync(p,s.replace('</body>','<script src="bridge.js"></script></body>'));
