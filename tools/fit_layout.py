"""Fit a small conditional layout network. Rebuild with Python 3 and NumPy.
Only synthetic compositional studies are used. No photographs are training data.
The network predicts 7 (x, y, size) tuples in a 1000-unit square.
"""
import json
from pathlib import Path
import numpy as np

rng = np.random.default_rng(117)
# Palm, open windows, pinching hand, two hands. Anchors follow the hand atlas.
seeds = np.array([
    [[488,509,302],[635,269,226],[332,720,234],[716,664,167],[354,310,159],[541,832,145],[215,479,118]],
    [[398,610,283],[604,401,210],[478,168,160],[330,370,141],[632,744,162],[743,547,132],[229,745,119]],
    [[765,297,230],[411,546,328],[560,779,200],[222,411,163],[360,758,132],[853,570,120],[535,284,90]],
    [[509,488,299],[325,341,181],[654,685,183],[275,630,114],[725,385,129],[483,213,107],[477,811,139]]
],float)

def examples(n):
    layout=rng.integers(0,4,n)
    a=seeds[layout].copy()
    # Horizontal drift, spread, material contrast, number, proportions, random offsets.
    motion=rng.uniform(-1,1,(n,3))
    count=rng.integers(1,8,(n,1))
    aspects=rng.uniform(-1,1,(n,7))
    z=rng.uniform(-1,1,(n,7,3))
    inp=np.column_stack([np.eye(4)[layout],motion,(count-4)/3,aspects,z.reshape(n,-1)])
    present=np.arange(7)<count
    a[:,:,:2]+=motion[:,None,:1]*np.array([29,0])
    a[:,:,:2]+=(a[:,:,:2]-500)*motion[:,None,1:2]*.12
    a[:,:,:2]+=z[:,:,:2]*np.array([52,59])
    a[:,:,2]*=1+.14*z[:,:,2]+.038*(6-count)-.07*motion[:,2:3]-.12*abs(aspects)
    w=a[:,:,2]*(1+.42*aspects)
    h=a[:,:,2]*(1-.42*aspects)
    for step in range(5):
        # Push active neighbours apart along the axis of least overlap.
        d=a[:,:,None,:2]-a[:,None,:,:2]
        spans=np.stack([w,h],2)
        overlap=.47*(spans[:,:,None]+spans[:,None,:])-abs(d)
        strength=np.maximum(0,overlap.min(3))*present[:,None,:]*present[:,:,None]
        axis=overlap.argmin(3)
        a[:,:,:2]+=(np.sign(d)*np.eye(2)[axis]*strength[:,:,:,None]).sum(2)*.26
        a[:,:,:2]=np.clip(a[:,:,:2],spans*.48+20,980-spans*.48)
    out=(a.reshape(n,-1)-np.tile([500,500,200],7))/np.tile([240,240,100],7)
    return inp,out

x,y=examples(12288)
xt,yt=examples(800)
w=rng.normal(0,.15,(x.shape[1],64))
v=rng.normal(0,.1,(64,21))
b=np.zeros(64)
c=np.zeros(21)
pars=[w,b,v,c]
mom=[0]*4
var=[0]*4
for step in range(1,4201):
    ids=rng.integers(0,len(x),128)
    u=x[ids]
    hidden=np.tanh(u@w+b)
    d=(hidden@v+c-y[ids])/len(u)
    g=(d@v.T)*(1-hidden**2)
    for i,grad in enumerate((u.T@g,g.sum(0),hidden.T@d,d.sum(0))):
        mom[i]=mom[i]*.9+.1*grad
        var[i]=var[i]*.999+.001*grad**2
        pars[i]-=(.003 if step<3400 else .0007)*mom[i]/(np.sqrt(var[i])+1e-8)
err=abs((np.tanh(xt@w+b)@v+c-yt).reshape(-1,3))*[240,240,100]
print('Mean absolute errors',err.mean(0))
path=Path(__file__).resolve().parents[1]/'palette'/'layout.js'
path.write_text('const paletteNetwork = '+json.dumps([m.round(6).tolist() for m in pars],separators=(',',':'))+';\n')
