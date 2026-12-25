# A tiny picture of the whole paint rack, kept inside the page itself, so cans show from the first moment while the sharp ones load: python3 tools/shop/small.py docs/pieces
# Run it after rackmix.py.
import sys,io,re,base64
from PIL import Image
d=sys.argv[1];w=16;im=Image.new('RGB',(61*w,round(20*w*1346/2060)))
for i,(x,n) in enumerate(((1,20),(21,20),(41,20),(0,1))):im.paste(Image.open(f'{d}/bay{i}.webp').convert('RGB').resize((n*w,im.height),Image.LANCZOS),(x*w,0))
b=io.BytesIO();im.save(b,'webp',quality=28,method=6);p=d+'/index.html';s=open(p,encoding='utf8').read()
s,n=re.subn(r'/\*small\*/.*?/\*small\*/',lambda m:'/*small*/background:url(data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+') 0 0/100% 100%/*small*/',s,flags=re.S);assert n==1;open(p,'w',encoding='utf8').write(s);print(im.size,len(b.getvalue()))
