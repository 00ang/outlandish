# Finds a crossword for a day's ten words. Usage: python3 tools/make-grid.py COUNTRY WORD COUNTRY WORD ... prints the placements for stories.js.
# A country never crosses its own missing word, so every crossing helps a different story.
import random,json,time,sys
W=sys.argv[1:];PR=dict(zip(W[::2],W[1::2]))
def fits(g,w,r,c,d):
    n=0
    for i,ch in enumerate(w):
        y,x=(r,c+i) if d==0 else (r+i,c);v=g.get((y,x))
        if v:
            if v[0]!=ch or d in v[1]:return -1
            n+=1
        elif any(a in g for a in(((y-1,x),(y+1,x)) if d==0 else ((y,x-1),(y,x+1)))):return -1
    return -1 if any(k in g for k in(((r,c-1),(r,c+len(w))) if d==0 else ((r-1,c),(r+len(w),c)))) else n
def put(g,w,r,c,d):
    for i,ch in enumerate(w):
        k=(r,c+i) if d==0 else (r+i,c);g[k]=(ch,(g[k][1] if k in g else ())+(d,))
best=None;t=time.time();random.seed(7)
while time.time()-t<45:
    ws=W[:];random.shuffle(ws);ws.sort(key=lambda w:-len(w)+random.random()*5);d0=random.randint(0,1)
    g={};put(g,ws[0],0,0,d0);P=[(ws[0],0,0,d0)];ok=True;cross=0
    for w in ws[1:]:
        o=[]
        for (y,x),(ch,ds) in list(g.items()):
            for i,q in enumerate(w):
                if q==ch:
                    for d in(0,1):
                        r,c=(y,x-i) if d==0 else (y-i,x);n=fits(g,w,r,c,d)
                        if n>0:
                            ys=[k[0] for k in g]+[r,r+(len(w)-1)*d];xs=[k[1] for k in g]+[c,c+(len(w)-1)*(1-d)]
                            if max(xs)-min(xs)<11 and max(ys)-min(ys)<12:o.append((max(max(ys)-min(ys),(max(xs)-min(xs)))*2-n*3+random.random()*3,r,c,d,n))
        if not o:ok=False;break
        _,r,c,d,n=min(o);put(g,w,r,c,d);P.append((w,r,c,d));cross+=n
    if not ok:continue
    C={w:{(r,c+i) if d==0 else (r+i,c) for i in range(len(w))} for w,r,c,d in P}
    if any(C[a]&C[b] for a,b in PR.items()):continue
    y0=min(k[0] for k in g);x0=min(k[1] for k in g);h=max(k[0] for k in g)-y0+1;ww=max(k[1] for k in g)-x0+1
    s=max(ww,9)*3+max(h,10)*2-cross*4
    if best is None or s<best[0]:best=(s,ww,h,cross,{w:[r-y0,c-x0,d] for w,r,c,d in P})
print(json.dumps(best[1:]) if best else 'null')
