"""Na raiz, execute python scripts/treinar.py com NumPy e Pillow."""
import gzip, json, os, urllib.request
from pathlib import Path
os.environ["OPENBLAS_NUM_THREADS"]="2"
import numpy as np
from PIL import Image
rng=np.random.default_rng(18)
def load(split):
    def fetch(suffix,offset):
        f=Path(".cache")/(split+"-"+suffix+".gz")
        f.parent.mkdir(exist_ok=True)
        if not f.exists():
            urllib.request.urlretrieve("https://raw.githubusercontent.com/zalandoresearch/fashion-mnist/master/data/fashion/"+f.name,f)
        return np.frombuffer(gzip.open(f).read()[offset:],dtype=np.uint8)
    raw=fetch("images-idx3-ubyte",16).reshape(-1,28,28)
    y=fetch("labels-idx1-ubyte",8)
    x=np.zeros((len(y),24,24),np.float32)
    for i,img in enumerate(raw):
        mask=img>max(12,np.percentile(img,90)*0.19)
        im=Image.fromarray((mask*255).astype(np.uint8))
        im=im.crop(im.getbbox())
        im.thumbnail((22,22),Image.Resampling.BILINEAR)
        w,h=im.size
        x[i,(24-h)//2:(24-h)//2+h,(24-w)//2:(24-w)//2+w]=np.asarray(im)/255
    return x.reshape(-1,576),y
x,y=load("train")
test,truth=load("t10k")
w,b,v,c=[rng.normal(0,.055,shape).astype('f') for shape in [(576,96),(96,),(96,10),(10,)]]
m=[0]*4
s=[0]*4
step=0
for epoch in range(18):
    for batch in np.array_split(rng.permutation(len(x)),300):
        z=x[batch]
        h=np.maximum(0,z@w+b)
        logits=h@v+c
        p=np.exp(logits-logits.max(1,keepdims=True))
        d=p/p.sum(1,keepdims=True)
        d[np.arange(len(batch)),y[batch]]-=1
        d/=len(batch)
        dh=(d@v.T)*(h>0)
        step+=1
        for i,(param,g) in enumerate(zip([w,b,v,c],[z.T@dh,dh.sum(0),h.T@d,d.sum(0)])):
            m[i]=.9*m[i]+.1*g
            s[i]=.999*s[i]+.001*g*g
            param-=(.002 if epoch<13 else .0006)*m[i]/(1-.9**step)/(np.sqrt(s[i]/(1-.999**step))+1e-7)
labels=np.array([0,1,2,3,2,4,0,4,5,4])
weights=[np.rint(a*10000).astype(int).ravel().tolist() for a in [w,b,v,c]]
Path("assets/model.json").write_text(json.dumps(weights,separators=(',',':')))
pred=(np.maximum(0,test@w+b)@v+c).argmax(1)
print("10 classes",np.mean(pred==truth),"6 grupos",np.mean(labels[pred]==labels[truth]))
