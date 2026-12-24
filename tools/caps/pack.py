"""python3 tools/caps/pack.py <renders from caps.py> docs/pieces : caps.webp (all side by side, in CAPS order) and cap-<id>.webp (6 across: 24 turns, or 12 slot angles)"""
import sys,re
from PIL import Image
src,out=sys.argv[1:]
ids=[i for i in re.findall(r"^\{id:'(\w+)'",open(out+'/index.html').read(),re.M) if not i.startswith('roll')]
row=Image.new('RGBA',(220*len(ids),264))
for n,k in enumerate(ids):
    m=12 if k=='slot' else 24;im=[Image.open(f'{src}/{k}-{i:02d}.png').convert('RGBA') for i in range(m)]
    row.paste(im[2 if k=='slot' else 0],(220*n,0));s=Image.new('RGBA',(1320,264*(m//6)))
    for i,x in enumerate(im):s.paste(x,(i%6*220,i//6*264))
    s.save(f'{out}/cap-{k}.webp',quality=86,method=6)
row.save(out+'/caps.webp',quality=90,method=6);print(len(ids),ids)
