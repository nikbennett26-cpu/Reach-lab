# builds the unlocked bench copy of the current app, with a test hook that can bottle a recipe
import sys
s=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','index.html')).read()
s=s.replace("function proOn(){try{return localStorage.getItem('rlPro')==='1'}catch(_){return false}}",'function proOn(){return true}')
k="function wetAt(x,y){";assert s.count(k)==1
hook="""window.__rlB={wa:(x,y)=>+waterAt(x,y).toFixed(3),wet:(x,y)=>+wetAt(x,y).toFixed(3),dr:()=>drips.map(d=>({Y:+d.y.toFixed(1),y0:d.y0s,spd:d.spd,F:d._F,lk:d.lk,maxT:d.maxT,age:d.age,done:d.done,y:+(d.y-(d.y0s||0)).toFixed(1),v:d.vol,rh:d.rh?{thx:d.rh.thx,tyX:d.rh.tyX,ms:d.rh.ms}:null,st:d.stop||d.dead||0})),ly:(x,y)=>{const i=Math.floor(y/C)*GW+Math.floor(x/C);return [lyG[i],+fh[i].toFixed(3),+fw[i].toFixed(2),inkG[i]]},brew:(R,col)=>{const m={base:R.base,pot:R.pot,bind:R.bind,thin:R.thin,pigs:new Set(R.pigs),amt:Object.fromEntries(R.pigs.map(i=>[i,1])),add:new Set(R.add||[])};const r=mixRead(m);const B={id:'bench'+Math.random().toString(36).slice(2),brand:'Bench',name:R.name,ink:r.t,colors:[col||r.mc],props:r.pr,humect:0,gloss:0,shift:0,shake:0,juice:+r.juice.toFixed(2),label:R.name,note:'',recipe:{base:R.base,pot:R.pot,bind:R.bind,thin:R.thin,pigs:R.pigs,amt:m.amt,add:R.add||[]}};BOTTLES.push(B);fillPen(pen,B,true);return {ink:r.t,juice:B.juice,visc:r.pr.viscMul,dry:r.pr.tauMul,profile:inkProfile()}}};"""
s=s.replace(k,hook+k,1)
open(sys.argv[1],'w').write(s)
