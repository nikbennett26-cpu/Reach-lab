/* ---------- Blackbook: save pages, compare two side by side ---------- */
const usedPens=new Set();


function bookSnap(big){const tw=big==='native'?W*dpr:big?Math.min(1080,W*dpr):Math.min(540,W),sc=tw/W,c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext('2d');
 for(const L of bleedL){baked.x.save();baked.x.setTransform(1,0,0,1,0,0);baked.x.globalAlpha=L.a;if(L.comp)baked.x.globalCompositeOperation=L.comp;baked.x.drawImage(L.c,L.x,L.y);baked.x.restore();freeC(L.c);if(L.free)L.free()}bleedL.length=0;chromes.forEach(finChrome);chromes.length=0;
<<<<<<< Updated upstream
 x.drawImage(baked.c,0,0,c.width,c.height);{x.save();x.globalCompositeOperation='source-over';gvUpdate();x.globalAlpha=ghostOpacity202();x.drawImage(ghostV.c,0,0,c.width,c.height);x.globalAlpha=1;if(smearOn)x.drawImage(smearC.c,0,0,c.width,c.height);x.restore()}if(etchOn&&etchL.c.width){renderETV(etS?etvP:0);x.globalAlpha=etK;x.drawImage(ETV,0,0,c.width,c.height);x.globalAlpha=1}
 /* what stands in front of the ink on screen stands in front of it in the picture too: the masked parts of the wall (frames, ledges, handles, seats), then runs that ran over them */try{drawNeonThrough(x,c.width,c.height)}catch(_){}try{const k=sc/dpr;x.globalAlpha=1;x.globalCompositeOperation='source-over';for(const p of doorDepth)x.drawImage(p.cv,p.l*k,p.top*k,p.cv.width*k,p.cv.height*k);if(coverOn&&coverC&&coverC.width)x.drawImage(coverC,0,(typeof coverYd==='number'?coverYd:0)*k,coverC.width*k,coverC.height*k);if(typeof overOn!=='undefined'&&overOn&&overL.c.width)x.drawImage(overL.c,0,0,overL.c.width*k,overL.c.height*k)}catch(_){}return c.toDataURL('image/jpeg',big==='native'?.95:.8)}
=======
 x.drawImage(baked.c,0,0,c.width,c.height);{const dkSurf=cur&&cur.id==='plastic';x.save();x.globalCompositeOperation=dkSurf?'source-over':'multiply';gvUpdate();x.drawImage(ghostV.c,0,0,c.width,c.height);if(smearOn)x.drawImage(smearC.c,0,0,c.width,c.height);x.restore()}if(etchOn&&etchL.c.width){renderETV(etS?etvP:0);x.globalAlpha=etK;x.drawImage(ETV,0,0,c.width,c.height);x.globalAlpha=1}
 /* what stands in front of the ink on screen stands in front of it in the picture too: the masked parts of the wall (frames, ledges, handles, seats), then runs that ran over them */try{drawNeonThrough(x,c.width,c.height)}catch(_){}try{const k=sc/dpr;x.globalAlpha=1;x.globalCompositeOperation='source-over';if(coverOn&&coverC&&coverC.width)x.drawImage(coverC,0,(typeof coverYd==='number'?coverYd:0)*k,coverC.width*k,coverC.height*k);if(typeof overOn!=='undefined'&&overOn&&overL.c.width)x.drawImage(overL.c,0,0,overL.c.width*k,overL.c.height*k)}catch(_){}return c.toDataURL('image/jpeg',big==='native'?.95:.8)}
>>>>>>> Stashed changes

