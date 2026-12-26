// Rebuild only the standalone iPad page and the website's pages.
import { writeFileSync } from 'node:fs';
import { writeWeb } from './build-app-web.mjs';
import { join } from 'node:path';
import { renderPages, root } from './render.mjs';

const html = renderPages()['ipad.html'];
writeFileSync(join(root, 'ipad.html'), html);
console.log('Built ipad.html');
writeWeb();
