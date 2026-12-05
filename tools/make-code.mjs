// Makes Reach Lab unlock codes. PRIVATE: needs your code-signing key, which is never committed.
// Usage: node tools/make-code.mjs <path-to-reachlab-code-private.pem> [how-many] [site-url]
// Each code is 6 random bytes (the code's id) plus a signature of them, written in 14 groups of 8 letters/numbers.
// The app checks the signature with the public key inside it, so no server is needed.
import {createPrivateKey,sign,randomBytes} from 'node:crypto';import {readFileSync,appendFileSync} from 'node:fs';
const [,,keyPath,n='1',site='https://raw.githack.com/nikbennett26-cpu/reach-lab/main/index.html']=process.argv;
if(!keyPath){console.error('Usage: node tools/make-code.mjs <private-key.pem> [how-many] [site-url]');process.exit(1)}
const key=createPrivateKey(readFileSync(keyPath));const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const b32=b=>{let bits=0,v=0,o='';for(const x of b){v=(v<<8)|x;bits+=8;while(bits>=5){o+=A[(v>>>(bits-5))&31];bits-=5}}if(bits)o+=A[(v<<(5-bits))&31];return o};
for(let i=0;i<+n;i++){const id=randomBytes(6);const sig=sign('sha256',id,{key,dsaEncoding:'ieee-p1363'});
 const code=b32(Buffer.concat([id,sig])).match(/.{1,8}/g).join('-');
 console.log(code+'\n  link: '+site+'?unlock='+code.replace(/-/g,'')+'\n  id: '+id.toString('hex')+'\n');
 try{appendFileSync('reachlab-codes-issued.log',new Date().toISOString()+' '+id.toString('hex')+'\n')}catch(_){}}
