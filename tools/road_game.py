"""Build reproducible intersection puzzles and trace each solution from its entrance."""
import json
import random
from pathlib import Path
DIRECTIONS=((0,-1),(1,0),(0,1),(-1,0))
rng=random.Random(12112026)
folder=Path(__file__).resolve().parents[1]/'data'/'roadtrace'
folder.mkdir(exist_ok=True)
for level,(cols,rows,minimum,maximum) in enumerate([(2,3,2,4),(3,3,4,6),(4,3,6,9),(4,4,8,13)],1):
    bank=[]
    seen=set()
    while len(bank)<200:
        direction=rng.randrange(4)
        dx,dy=DIRECTIONS[direction]
        x=-1 if dx==1 else cols if dx==-1 else rng.randrange(cols)
        y=-1 if dy==1 else rows if dy==-1 else rng.randrange(rows)
        start=[x,y,direction]
        rules=[-1,0,1]
        if level>1:rng.shuffle(rules)
        signs=[rng.randrange(3) for _ in range(cols*rows)]
        visited=[]
        turns=[]
        while True:
            dx,dy=DIRECTIONS[direction]
            x+=dx
            y+=dy
            if not (0<=x<cols and 0<=y<rows):break
            if (x,y) in visited:break
            visited.append((x,y))
            turn=rules[signs[y*cols+x]]
            turns.append(turn)
            direction=(direction+turn)%4
        if (0<=x<cols and 0<=y<rows) or not minimum<=len(visited)<=maximum:continue
        if len(set(turns))<min(level+1,3):continue
        identity=(tuple(start),tuple(signs),tuple(rules))
        if identity in seen:continue
        seen.add(identity)
        bank.append(dict(cols=cols,rows=rows,start=start,rules=rules,signs=signs))
    (folder/f'{level}.json').write_text(json.dumps(bank,separators=(',',':'))+'\n')
