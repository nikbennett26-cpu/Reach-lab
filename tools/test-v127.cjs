const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||'assets/index.html','utf8');
for(const [,code] of h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(code);
assert.doesNotMatch(h,/v125Temp|v125Rain|Rain shower|Temperature: normal/);
const sticker=vm.runInNewContext('('+h.slice(h.indexOf("{id:'sticker',name:"),h.indexOf('];\nlet wetSet'))+')');
const smooth=vm.runInNewContext(h.match(/const SMOOTH=([^;]+);/)[1]);
const pattern=vm.runInNewContext('('+h.slice(h.indexOf('function inkPat('),h.indexOf('return s.pats[key]=p}')+'return s.pats[key]=p}'.length)+')');
const fill=vm.runInNewContext('(s,lc,q,pen={})=>'+h.match(/stk.x.fillStyle=(pen.multi\?multiFill[^;]+)/)[1],{SMOOTH:smooth,inkPat:pattern,multiFill:()=>42,x:1,y:1});
for(const s of [sticker,Object.assign(Object.create(sticker),{wet:1, absorb:0})]){
 for(let i=0;i<1000;i++)assert.equal(fill(s,'#123456',i%12/12),'#123456');
 assert.equal(pattern(s,'#123456',0),'#123456');assert.equal(fill(s,'',0,{multi:true}),42)
}
assert.equal(sticker.absorb,.05);assert.equal(sticker.flatLay,1);
assert.equal(smooth({...sticker,id:'control'}),false);
assert.equal(smooth({id:'control',absorb:0,rough:.03}),true);
console.log('PASS V127 dry and damp sticker fills, preview, multicolour, control surfaces, removal of settings and script syntax');
