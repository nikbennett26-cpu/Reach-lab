import cv2,numpy as np,sys
D='/home/claude/reach-lab/docs/pieces/'
F={'brick':'brick','shops':'shops','shutter':'shutter','gate':'gate','beck':'beck','tracks':'tracks','warehouse':'warehouse','luton':'luton','under':'under','midnight':'midnight','motorway':'motorway','subway':'subway','carpark':'carpark','water':'water','culvert':'culvert','longtrain':'longtrain','longsprinter':'longsprinter','metro':'metro','hopper':'hopper','panel':'panel','parking':'parking'}
for k,f in F.items():
    a=cv2.imread(D+f+'.webp',cv2.IMREAD_UNCHANGED)
    if a is None:print(k,'none');continue
    a=a[...,:3];a=cv2.resize(a,(900,int(900*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA)[...,::-1].astype(float)
    Y=a@[.30,.59,.11];mx=a.max(2);mn=a.min(2);sat=(mx-mn)/(mx+1)
    q=np.percentile(Y,[.5,2,10,50,90,98,99.5])
    def cast(m):
        m=m&(sat<.22);n=m.sum()
        if n<300:return '  -  '
        c=a[m].mean(0);return '%.2f/%.2f'%(c[0]/c[1],c[2]/c[1])
    dk=a[(Y<=q[1])].mean(0)
    print('%-13s'%k,'pct',q.round().astype(int),'dark',dk.round().astype(int),'shad',cast((Y>10)&(Y<60)),'mid',cast((Y>=60)&(Y<150)),'high',cast((Y>=150)&(Y<250)))
