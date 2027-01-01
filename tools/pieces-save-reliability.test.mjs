import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const page=readFileSync(new URL('../docs/pieces/index.html',import.meta.url),'utf8');
const saveCode=page.slice(page.indexOf('async function save(force)'),page.indexOf("/* the piece's own little picture"));
function savingFixture(kind,old=null){
 const state={writes:[],toasts:[]},ctx={};
 const box={put:(v,k)=>{state.writes.push([k,v])},get:()=>({th:old})};
 const source=`let saving=null,failed=false,doc={changed:true,id:'piece-a',W:2,H:2,surf:null},act=0;
 const tex={},layers=[{id:'layer-a',n:'Paint',tex,vis:true,op:1,dirty:true}],texs=new Set([tex]);
 const self={},localStorage=new Map(),stroking=()=>false,running=()=>false,touchSave=()=>{},surfPx=null;
 async function readLayer(){return new Uint8Array([21,22,23,255])}
 const tx=async(s,m,f)=>f(box),toast=(t)=>state.toasts.push(t),coat=async()=>{};
 const render=()=>{if(kind==='render')throw Error('low-memory render');return {}};
 const toCanvas=()=>({toBlob:f=>f(kind==='null'?null:new Blob(['jpg'],{type:'image/jpeg'}))}),uvInto=async c=>c;
 `+saveCode+`;return {save,doc,layers};`;
 const env=new Function('state','box','kind','let move=null;'+source)(state,box,kind);return{state,...env}
}
test('an unrenderable thumbnail does not prevent actual artwork from being saved',async()=>{
 const f=savingFixture('render');await f.save(true);
 assert.equal(f.state.writes[0][0],'layer-a');
 assert.equal(new Uint8Array(f.state.writes[0][1])[0],21);
 assert.equal(f.state.writes[1][0],'piece-a');
 assert.equal(f.state.writes[1][1].th,null);
 assert.equal(f.state.writes[1][1].layers[0].id,'layer-a');
 assert.equal(f.doc.changed,false);assert.equal(f.state.toasts.length,0);
});
test('when encoding a new thumbnail fails the saved artwork keeps its previous thumbnail',async()=>{
 const old=new Blob(['old-thumbnail'],{type:'image/jpeg'}),f=savingFixture('null',old);
 await f.save(true);const meta=f.state.writes.find(x=>x[0]==='piece-a')[1];
 assert.equal(meta.th,old);assert.equal(meta.layers[0].id,'layer-a');assert.equal(f.state.toasts.length,0);
 const g=savingFixture('success');await g.save(true);assert.equal(g.state.writes[1][1].th.type,'image/jpeg');
});
const galCode=page.slice(page.indexOf('async function gallery(){'),page.indexOf('/* ---------- one train, several painters'));
function galleryFixture(rows){
 const opened=[],objects=[],children=[];
 const el=()=>({style:{},hidden:true,innerHTML:'',textContent:'',classList:{add(){}},append(x){children.push(x)}});
 const root=el(),gal=el(),toast=el(),make=()=>{
  const o=el(),img=el(),btn=el(),label=el(),e=el();
  e.querySelector=s=>s==='.o'?o:s==='.btn'?btn:s==='.row span'?label:s==='img'&&e.innerHTML.includes('<img')?img:null;
  return e
 };
 const fixture={root,gal,toast,children,opened,objects,document:{createElement:make}};
 const source=`let urls=[],doc={id:'current'};
 const {root,gal,toast,document,opened,objects}=fixture,$=s=>s==='gal'?gal:s==='gl'?root:toast;
 const panel=()=>{},settle=()=>{},close=()=>{},save=async()=>{},tx=async()=>rows,trains=async()=>[],trainCard=()=>{},load=async id=>opened.push(id);
 const URL={createObjectURL(v){if(!(v instanceof Blob))throw TypeError('not a blob');objects.push(v);return 'blob:thumb'},revokeObjectURL(){}};
 `+galCode+';return gallery;';
 const gallery=new Function('fixture','rows',source)(fixture,rows);return{...fixture,gallery}
}
test('a saved piece without a thumbnail appears in the gallery and can be reopened beside normal pieces',async()=>{
 const normal=new Blob(['ok'],{type:'image/jpeg'}),rows=[{id:'saved',at:2,th:null,layers:[{id:'art'}]},{id:'normal',at:1,th:normal,layers:[]}],f=galleryFixture(rows);
 await f.gallery();assert.equal(f.gal.hidden,false);assert.equal(f.children.length,2);
 assert.match(f.children[0].innerHTML,/Saved piece/);assert.match(f.children[1].innerHTML,/<img alt=""/);
 assert.equal(f.objects.length,1);await f.children[0].querySelector('.o').onclick();assert.deepEqual(f.opened,['saved']);assert.equal(f.gal.hidden,true);
});
test('reopening a piece ignores missing or invalid cached preview blobs',()=>{
 const fn=page.slice(page.indexOf('function peekOn(th)'),page.indexOf('async function load(id)'));
 const make=new Function('let peekOff=()=>{},Image=function(){},URL={createObjectURL(){throw TypeError("invalid blob")}};'+fn+';return peekOn')();
 assert.doesNotThrow(()=>make(null));assert.doesNotThrow(()=>make({size:10}));
});
