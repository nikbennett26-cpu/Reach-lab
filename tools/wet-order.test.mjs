import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const liquid={comp:'source-over'},dye={comp:'multiply'},chrome={comp:'source-over',chrome:1},
 future={comp:'source-over',future:1},etch={comp:'source-over',etch:1},solid={comp:'source-over',solid:1};
const pen={tip:'chisel',fill:'mix-a-custom'};
const code=readFileSync(new URL('../src/js/15f-roller-crossings.js',import.meta.url),'utf8');
const api=vm.runInNewContext(code+';({wetOrderInk194,wetTransfer194})',{
 pen,isDyeInk:k=>k===dye,alcoholGlassActive192:()=>false,curCol:()=>'#65a0bc',
 silverDense192:()=>false,brightNibPaint191:()=>false
});
test('any carried liquid gets wet crossing order, not just a particular nib or stock recipe',()=>{
 for(const i of [liquid,dye,chrome,future,{...liquid,fluid:1}])assert(api.wetOrderInk194(i));
 for(const i of [null,etch,solid,{comp:'destination-out'}])assert(!api.wetOrderInk194(i));
 pen._wetOrder194=0;assert(!api.wetOrderInk194(liquid));delete pen._wetOrder194;
});
test('the under-film mixes more when paint is translucent',()=>{
 assert(api.wetTransfer194(dye,{})<api.wetTransfer194(chrome,{}));
 assert(api.wetTransfer194(chrome,{})<api.wetTransfer194(liquid,{}));
 assert(api.wetTransfer194(liquid,{})<1);
});
