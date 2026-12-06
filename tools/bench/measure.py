# counts ink below each test's marks (runs) and makes one contact sheet
import json,sys
from PIL import Image,ImageDraw
out=sys.argv[1];R=json.load(open(out+'/results.json'))
# where the marks end (in the 600x500 crop): ink below this line counts as runs
W=Image.new("RGB",(len(set(x['test'] for x in R))*300,len(set(x["brew"] for x in R))*270),(255,255,255));d=ImageDraw.Draw(W)
names=[]; 
for r in R:
  if r['brew'] not in names:names.append(r['brew'])
for r in R:
  L=lambda n:Image.open(f"{out}/{r['brew']}-{r['test']}{n}.png").convert('RGB')
  im=L('');w=L('-w');i0=L('-0')
  from PIL import ImageChops,ImageFilter
  dif=lambda A,B:ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>22 else 0)
  marks=dif(i0,w).filter(ImageFilter.MaxFilter(9))
  ink=dif(im,w)
  runs=ImageChops.subtract(ink,marks)
  if r['test']=='dab':runs=ink.crop((0,178,ink.width,ink.height))  # dabs: everything below the dab spot
  run=sum(1 for v in runs.getdata() if v)
  r['runPx']=run
  i=names.index(r['brew']);j=sorted(set(x['test'] for x in R),key=lambda t:['tag','dab','cross','late','damp'].index(t)).index(r['test'])
  W.paste(im.resize((300,250)),(j*300,i*270));d.text((j*300+6,i*270+252),f"{r['brew']} {r['test']}  runs={run}",fill=(0,0,0))
W.save(out+'/sheet.png');json.dump(R,open(out+'/results.json','w'),indent=1)
for r in R:print(r['brew'],r['test'],'runPx',r['runPx'],'runny',round(r['info']['profile']['runny'],2),'visc',r['info']['visc'],'errs',len(r['errs']))
