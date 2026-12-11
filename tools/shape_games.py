"""Build the two silhouette games from edge-connected, congruent triangles."""
import json
import random
from itertools import combinations
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / 'data'
rng = random.Random(20261211)

def neighbors(cell):
    x,y,t = cell
    d = 1 if t else -1
    return {(x,y,1-t),(x+d,y,1-t),(x,y+d,1-t)}

def normalized(shape):
    x0=min(x for x,y,t in shape)
    y0=min(y for x,y,t in shape)
    return tuple(sorted((x-x0,y-y0,t) for x,y,t in shape))

def vertices(cell):
    x,y,t=cell
    return [(x+1,y),(x+1,y+1),(x,y+1)] if t else [(x,y),(x+1,y),(x,y+1)]

def simple(shape):
    edges=set()
    for c in shape:
        v=vertices(c)
        for a,b in zip(v,v[1:]+v[:1]):
            if (b,a) in edges:edges.remove((b,a))
            else:edges.add((a,b))
    nxt=dict(edges)
    if len(edges)!=len(nxt):return False
    start=next(iter(nxt))
    p=start
    for step in range(len(nxt)):
        p=nxt[p]
        if p==start:return step+1==len(nxt)
    return False

def grow(size,blocked=frozenset(),start=None):
    region={start or (0,0,rng.randrange(2))}
    while len(region)<size:
        border=set.union(*(neighbors(c) for c in region))-region-blocked
        if not border:return None
        choices=sorted(border)
        weights=[1+5*len(neighbors(c)&region)**2 for c in choices]
        region.add(rng.choices(choices,weights)[0])
    return region if simple(region) else None

def placements(piece,target):
    x,y,t=piece[0]
    result=[]
    for a,b,k in target:
        if k!=t:continue
        p={(i+a-x,j+b-y,h) for i,j,h in piece}
        if p<=target:result.append(p)
    return result

def can_cover(lists,left):
    if not lists:return not left
    return any(p<=left and can_cover(lists[1:],left-p) for p in lists[0])

def make_pieces(level):
    count=[2,2,3,4][level]
    total=[4,5,6,7][level]
    pieces=[]
    target=set()
    for i in range(count):
        start=None
        if target:start=rng.choice(sorted(set.union(*(neighbors(c) for c in target))-target))
        part=grow(rng.randint(2,4+level),target,start)
        if not part:return
        pieces.append(part)
        target|=part
    if not simple(target):return
    candidates=list(map(normalized,pieces))
    if len(set(candidates))!=count:return
    for _ in range(40):
        p=grow(rng.choice(list(map(len,pieces))))
        if p and normalized(p) not in candidates:candidates.append(normalized(p))
        if len(candidates)==total:break
    if len(candidates)!=total:return
    fits=[placements(p,target) for p in candidates]
    for combo in combinations(range(total),count):
        if combo==tuple(range(count)):continue
        if sum(len(candidates[i]) for i in combo)==len(target) and can_cover([fits[i] for i in combo],target):return
    # Keep coordinates of the correct pieces for the answer illustration.
    choices=pieces+[set(p) for p in candidates[count:]]
    order=list(range(total))
    rng.shuffle(order)
    return dict(kind=rng.randrange(2),choices=[sorted(choices[i]) for i in order],answer=[order.index(i) for i in range(count)])

def make_count(level):
    size=rng.randint(*[(3,9),(5,12),(8,16),(11,20)][level])
    shape=grow(size)
    if shape:return dict(kind=rng.randrange(2),tiles=normalized(shape))

def examples():
    square={(x,y,t) for x in range(2) for y in range(2) for t in (0,1)}
    tri={(0,0,0),(0,0,1),(1,0,0),(0,1,0)}
    house={(0,0,0),(0,0,1),(1,0,0),(1,0,1),(0,1,2),(1,1,0)}
    return [dict(kind=1,tiles=sorted(tri)),dict(kind=0,tiles=sorted(house)),dict(kind=0,tiles=sorted(square))]

if __name__=='__main__':
    for name,make in [('assemble',make_pieces),('tilecount',make_count)]:
        folder=DATA/name
        folder.mkdir(exist_ok=True)
        seen=set()
        for level in range(4):
            bank=[]
            while len(bank)<200:
                q=examples()[len(bank)] if name=='tilecount' and level==0 and len(bank)<3 else make(level)
                if not q:continue
                signature=(q['kind'],normalized(q['tiles'])) if name=='tilecount' else (q['kind'],tuple(sorted(normalized(p) for p in q['choices'])))
                if signature in seen:continue
                seen.add(signature)
                bank.append(q)
            (folder/f'{level+1}.json').write_text(json.dumps(bank,separators=(',',':'))+'\n')

    # Apply the current rotation rules after rebuilding the original seed sequence.
    from rotating_pieces import build
    build()
