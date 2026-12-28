"""Treina a rede de silhuetas e compara com a versão anterior.

Na raiz, com NumPy: python scripts/treinar.py [saida.json] [--validacao]
Com --validacao, separa 5 mil imagens de treino para escolher ajustes sem olhar
o conjunto de teste. Sem a opção, treina com tudo e mede no teste.
O modelo de referência é .cache/model-0.1.0.json, se existir.
"""
import gzip, json, os, sys, time, urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
os.environ["OPENBLAS_NUM_THREADS"]="3"
import numpy as np
SHORTS=10 # Classe extra, simulada a partir das calças.
GROUPS=np.array([0,1,2,3,2,4,0,4,5,4,1])
HIDDEN=128
rng=np.random.default_rng(18)
def load(split):
    def fetch(suffix,offset):
        f=Path(".cache")/(split+"-"+suffix+".gz")
        f.parent.mkdir(exist_ok=True)
        if not f.exists():
            urllib.request.urlretrieve("https://raw.githubusercontent.com/zalandoresearch/fashion-mnist/master/data/fashion/"+f.name,f)
        return np.frombuffer(gzip.open(f).read()[offset:],dtype=np.uint8)
    raw=fetch("images-idx3-ubyte",16).reshape(-1,28,28).astype('f')
    limit=np.maximum(12,np.percentile(raw,90,axis=(1,2))*.19)[:,None,None]
    return np.clip(raw/limit/2,0,1),fetch("labels-idx1-ubyte",8).astype(int)
def bilinear(img,x,y):
    """img (n,28,28), coordenadas (n,k). Fora da imagem vale zero."""
    pad=np.pad(img,((0,0),(1,2),(1,2))).reshape(len(img),-1)
    x=np.clip(x+1,0,29);y=np.clip(y+1,0,29)
    a=x.astype(int);b=y.astype(int);fx=x-a;fy=y-b
    at=lambda i,j:np.take_along_axis(pad,(b+j)*31+a+i,1)
    return (at(0,0)*(1-fx)+at(1,0)*fx)*(1-fy)+(at(0,1)*(1-fx)+at(1,1)*fx)*fy
SIZE=64
gy,gx=[a.ravel()-(SIZE-1)/2 for a in np.mgrid[0:SIZE,0:SIZE].astype('f')]
def warp(img,angle=0,flip=None,dx=0,dy=0,cover=44):
    """Silhueta de cada peça girada, espelhada e deslocada em uma tela maior."""
    n=len(img);col=lambda v:np.broadcast_to(np.asarray(v,'f'),n)[:,None]
    r=np.deg2rad(col(angle));z=cover/SIZE
    x=gx*z-col(dx);y=gy*z-col(dy)
    u=np.cos(r)*x+np.sin(r)*y;v=-np.sin(r)*x+np.cos(r)*y
    if flip is not None:u=u*np.where(flip,-1,1)[:,None]
    return bilinear(img,u+13.5,v+13.5).reshape(n,SIZE,SIZE)>.5
def features(mask):
    """Mesma normalização de src/domain/vision.ts: caixa com 22 de 24 pontos."""
    n=len(mask);cols=mask.any(1);rows=mask.any(2)
    left=cols.argmax(1);right=SIZE-1-cols[:,::-1].argmax(1)
    top=rows.argmax(1);bottom=SIZE-1-rows[:,::-1].argmax(1)
    scale=22/np.maximum(right-left+1,bottom-top+1)
    grid=(np.arange(48)-23.5)/2
    x=np.rint(grid/scale[:,None]+((left+right)/2)[:,None]).astype(int)
    y=np.rint(grid/scale[:,None]+((top+bottom)/2)[:,None]).astype(int)
    ok=((y>=0)&(y<SIZE))[:,:,None]&((x>=0)&(x<SIZE))[:,None,:]
    out=mask[np.arange(n)[:,None,None],np.clip(y,0,SIZE-1)[:,:,None],np.clip(x,0,SIZE-1)[:,None,:]]&ok
    return out.reshape(n,24,2,24,2).mean((2,4),dtype='f').reshape(n,576)
def shorts(img):
    """Corta as pernas da calça e alarga a peça, mais na barra que na cintura."""
    n=len(img);rows=(img>.5).any(2);cols=(img>.5).any(1)
    top=rows.argmax(1);tall=28-rows[:,::-1].argmax(1)-top
    middle=(cols.argmax(1)+27-cols[:,::-1].argmax(1))/2
    keep=tall*rng.uniform(.42,.68,n)
    y,x=[a.ravel() for a in np.mgrid[0:28,0:28].astype('f')]
    y=np.broadcast_to(y,(n,784));part=y/keep[:,None]
    wide=rng.uniform(1.1,1.8,n)[:,None]*(1+rng.uniform(0,.35,n)[:,None]*part)
    out=bilinear(img,(x-13.5)/wide+middle[:,None],y+top[:,None])
    out=np.where(part<=1,out,0).reshape(n,28,28)
    return np.roll(out,4,1)
def pairs(img):
    """Dois pés do mesmo calçado, um deles mais inclinado e deslocado."""
    n=len(img);flip=rng.random(n)<.5;same=rng.random(n)<.7
    one=warp(img,rng.uniform(-15,15,n),flip,rng.uniform(2,11,n),rng.uniform(0,7,n),64)
    two=warp(img,rng.uniform(-70,70,n),flip^~same,-rng.uniform(2,11,n),-rng.uniform(0,7,n),64)
    return one|two
def turned(img,limit):return warp(img,rng.uniform(-limit,limit,len(img)),rng.random(len(img))<.5)
VIEWS={"normal":warp,"espelho":lambda v:warp(v,0,np.ones(len(v),bool)),
    "8":lambda v:turned(v,8),"25":lambda v:turned(v,25),"30":lambda v:turned(v,30),
    "bermuda20":lambda v:turned(shorts(v),20),"bermuda30":lambda v:turned(shorts(v),30),"par":pairs}
def job(task):
    global rng
    view,img,seed=task
    rng=np.random.default_rng(seed)
    return features(VIEWS[view](img))
def render(pool,sets,seed):
    """Gera as silhuetas em paralelo. A semente por bloco mantém o resultado reproduzível."""
    tasks=[(view,img[i:i+2000]) for view,img,_ in sets for i in range(0,len(img),2000)]
    parts=pool.map(job,[(*task,(seed,i)) for i,task in enumerate(tasks)])
    return np.concatenate(list(parts)),np.concatenate([y for *_,y in sets])
def training(pool,img,y):
    pants=np.concatenate([img[y==1]]*2);feet=np.isin(y,[5,7,9])
    return render(pool,[("normal",img,y),("8",img,y),("30",img,y),
        ("bermuda30",pants,np.full(len(pants),SHORTS)),("par",img[feet],y[feet])],1)
def testing(pool,img,y):
    pants=img[y==1];feet=np.isin(y,[5,7,9])
    sets={"padrão":("normal",img,y),"espelhadas":("espelho",img,y),"inclinadas até 25°":("25",img,y),
        "calçado com bico à direita":("espelho",img[feet],y[feet]),
        "pares de calçado simulados":("par",img[feet],y[feet]),
        "bermudas simuladas":("bermuda20",pants,np.full(len(pants),SHORTS))}
    return {name:render(pool,[one],2) for name,one in sets.items()}
def fit(x,y,epochs=16,batch=256):
    k=len(GROUPS)
    P=[rng.normal(0,.055,shape).astype('f') for shape in [(576,HIDDEN),(HIDDEN,),(HIDDEN,k),(k,)]]
    m=[0]*4;s=[0]*4;step=0
    for epoch in range(epochs):
        rate=.002*(1 if epoch<epochs*.6 else .3 if epoch<epochs*.85 else .1)
        order=rng.permutation(len(x))
        for i in range(0,len(x),batch):
            pick=order[i:i+batch];z=x[pick];w,b,v,c=P
            h=np.maximum(0,z@w+b);logits=h@v+c
            p=np.exp(logits-logits.max(1,keepdims=True))
            d=p/p.sum(1,keepdims=True)
            d[np.arange(len(pick)),y[pick]]-=1
            d/=len(pick);dh=(d@v.T)*(h>0);step+=1
            for j,(param,g) in enumerate(zip(P,[z.T@dh,dh.sum(0),h.T@d,d.sum(0)])):
                m[j]=.9*m[j]+.1*g;s[j]=.999*s[j]+.001*g*g
                param-=rate*(m[j]/(1-.9**step)/(np.sqrt(s[j]/(1-.999**step))+1e-7)).astype('f')
    return P
def predict(P,x):
    w,b,v,c=P
    return (np.maximum(0,x@w+b)@v+c).argmax(1)
def unpack(path):
    w,b,v,c=[np.array(a,'f')/10000 for a in json.loads(Path(path).read_text())]
    return w.reshape(576,-1),b,v.reshape(len(b),-1),c
if __name__=="__main__":
    args=[a for a in sys.argv[1:] if a!="--validacao"]
    out=Path(args[0] if args else "assets/model.json");start=time.time()
    img,y=load("train")
    if "--validacao" in sys.argv:
        check=(img[55000:],y[55000:]);img,y=img[:55000],y[:55000]
    else:check=load("t10k")
    with ProcessPoolExecutor(4) as pool:
        x,label=training(pool,img,y)
        cases=testing(pool,*check)
    print(len(x),"silhuetas de treino",round(time.time()-start),"s",flush=True)
    P=fit(x,label)
    out.write_text(json.dumps([np.rint(a*10000).astype(int).ravel().tolist() for a in P],separators=(',',':')))
    print("treino concluído",round(time.time()-start),"s")
    old=Path(".cache/model-0.1.0.json")
    models=([("0.1.0",unpack(old))] if old.exists() else [])+[("novo",unpack(out))]
    for name,(a,truth) in cases.items():
        row=[f"{title} {np.mean(GROUPS[predict(p,a)]==GROUPS[truth]):.2%}" for title,p in models]
        print(f"{name:28}",len(a),"| grupos:"," → ".join(row))
    a,truth=cases["padrão"]
    for title,p in models:
        guess=GROUPS[predict(p,a)]
        print(title,"por grupo",[f"{np.mean(guess[GROUPS[truth]==g]==g):.1%}" for g in range(6)])
