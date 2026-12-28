# Finds a crossword for a day's ten words: country, missing word, country, missing word. Usage: edit W, run, copy the placements into stories.js.
import random,json,time
W=['ITALY','CHEESE','MEXICO','PASTRY','NORWAY','PENGUIN','VIETNAM','RATS','IRELAND','BANKS']
PR=dict(zip(W[::2],W[1::2]));PR.update({v:k for k,v in PR.items()})
def fits(g,w,r,c,d):
    n=0
    for i,ch in enumerate(w):
        y,x=(r,c+i) if d==0 else (r+i,c)
        v=g.get((y,x))
        if v:
            if v[0]!=ch or d in v[1]:return -1
            n+=1
        else:
            for a in ((y-1,x),(y+1,x)) if d==0 else ((y,x-1),(y,x+1)):
                if a in g:return -1
    e=((r,c-1),(r,c+len(w))) if d==0 else ((r-1,c),(r+len(w),c))
    if any(k in g for k in e):return -1
    return n
def put(g,w,r,c,d):
    for i,ch in enumerate(w):
        k=(r,c+i) if d==0 else (r+i,c);g[k]=(ch,(g[k][1] if k in g else ())+(d,))
best=None;t=time.time()
while time.time()-t<40:
    ws=W[:];random.shuffle(ws);ws.sort(key=lambda w:-len(w)+random.random()*5)
    g={};P=[];put(g,ws[0],0,0,random.randint(0,1));P=[(ws[0],0,0,0 if (0,1) in g else 1)];ok=True;cross=0
    for w in ws[1:]:
        o=[]
        for (y,x),(ch,ds) in list(g.items()):
            for i,q in enumerate(w):
                if q==ch:
                    for d in(0,1):
                        r,c=(y,x-i) if d==0 else (y-i,x);n=fits(g,w,r,c,d)
                        if n>0:
                            ys=[k[0] for k in g]+[r,r+(len(w)-1)*d];xs=[k[1] for k in g]+[c,c+(len(w)-1)*(1-d)]
                            o.append((max(max(ys)-min(ys),(max(xs)-min(xs)))*2-n*3+random.random()*3,r,c,d,n))
        if not o:ok=False;break
        _,r,c,d,n=min(o);put(g,w,r,c,d);P.append((w,r,c,d));cross+=n
    if not ok:continue
    C={w:{(r,c+i) if d==0 else (r+i,c) for i in range(len(w))} for w,r,c,d in P}
    if any(C[w]&C[PR[w]] for w in W):continue
    ys=[k[0] for k in g];xs=[k[1] for k in g];h=max(ys)-min(ys)+1;ww=max(xs)-min(xs)+1
    if ww>10 or h>11:continue
    s=max(ww,8)*3+h*2-cross*4
    if best is None or s<best[0]:best=(s,ww,h,cross,[(w,r-min(ys),c-min(xs),d) for w,r,c,d in P],{f'{k[0]-min(ys)},{k[1]-min(xs)}':v[0] for k,v in g.items()})
print(best[:5]);g=best[5]
for y in range(best[2]):print(' '.join(g.get(f'{y},{x}','.') for x in range(best[1])))
json.dump(best[1:],open('grid.json','w'))
