"""Generate and audit one-way grids. A move into the current trail rewinds it."""
from collections import Counter
from pathlib import Path
import json, random, sys
root=Path(__file__).resolve().parents[1]/'data'/'maze'

def roads(n):
    return [(a,b) for a in range(n*n) for b in (a+1 if a%n<n-1 else -1,a+n) if 0<=b<n*n]

def inspect(n,bits):
    goal=n*n-1
    out=[[] for _ in range(n*n)]
    incoming=[[] for _ in out]
    for (a,b),bit in zip(roads(n),bits,strict=True):
        if bit=='0': a,b=b,a
        out[a].append(b)
        incoming[b].append(a)
    good={goal}
    queue=[goal]
    for a in queue:
        for b in incoming[a]:
            if b not in good: good.add(b);queue.append(b)
    if 0 not in good:return
    # Enumerate simple solutions, stopping at the second one.
    paths=[]
    def visit(route):
        a=route[-1]
        if a==goal:paths.append(route);return
        for b in out[a]:
            if b in good and b not in route and len(paths)<2:visit(route+[b])
    visit([0])
    if not paths or (n>=4 and len(paths)!=1):return
    path=min(paths,key=len)

    # Only count branches that can never return to the goal by following arrows.
    # Depth includes the first wrong step. Do not count loops as extra steps.
    def depth(a,seen):
        children=[b for b in out[a] if b not in seen]
        if not children:return (1,1)
        limits=[depth(b,seen|{b}) for b in children]
        return 1+min(x for x,y in limits),1+max(y for x,y in limits)
    forks={}
    for i,a in enumerate(path[:-1]):
        choices=[depth(b,{b}) for b in out[a] if b not in good]
        if choices:forks[i]=max(choices)
    if n==3 and not forks:return
    if n==4 and (len(forks)<2 or max(x for x,y in forks.values())<2):return
    if n>=5:
        need=n-3
        deep=[i for i,(lo,hi) in forks.items() if lo>=n-2]
        if len(deep)<need or max(forks[i][1] for i in deep)<(5 if n==5 else 7):return
        if min(deep)>len(path)//2 or max(deep)-min(deep)<n-3:return
        if len(forks)<n-1 or len(path)<2*n+1:return
        if n==6 and len(path)<15:return
    return path,forks

def generate(n):
    rng=random.Random(271228+n)
    edges=roads(n)
    result=[];freq=Counter()
    neighbors=[[] for _ in range(n*n)]
    for a,b in edges:
        neighbors[a].append(b)
        neighbors[b].append(a)
    for _ in range(2000000):
        bits=format(rng.getrandbits(len(edges)),f'0{len(edges)}b')
        if n==6:
            trail=[0]
            while trail[-1]!=n*n-1 and len(trail)<19:
                choices=[v for v in neighbors[trail[-1]] if v not in trail]
                if not choices:break
                trail.append(rng.choice(choices))
            if len(trail)<15 or trail[-1]!=n*n-1:continue
            rank={v:i for i,v in enumerate(trail)}
            signs=list(bits)
            for i,(a,b) in enumerate(edges):
                if a in rank and b in rank:
                    delta=rank[b]-rank[a]
                    signs[i]='1' if delta==1 or delta < -1 else '0'
                elif (a in rank or b in rank) and rng.random()<0.65:
                    signs[i]='1' if a in rank else '0'
            bits=''.join(signs)
        if bits in result:continue
        info=inspect(n,bits)
        if not info:continue
        p=tuple(info[0])
        if freq[p]>={3:200,4:14,5:4,6:2}[n]:continue
        freq[p]+=1;result.append(bits)
        if len(result)==200:return result
    raise RuntimeError((n,len(result),len(freq)))

if __name__=='__main__':
    for n in range(3,7):
        file=root/f'{n-2}.json'
        if '--build' in sys.argv:
            bank=generate(n)
            file.write_text(json.dumps(bank,indent=2)+'\n')
        bank=json.loads(file.read_text())
        assert len(bank)==len(set(bank))==200
        assert all(len(x)==2*n*(n-1) and set(x)<=set('01') for x in bank)
        info=[inspect(n,x) for x in bank]
        assert all(info)
        print(n,len(bank),Counter(len(p)-1 for p,f in info),'forks',Counter(len(f) for p,f in info),flush=True)
