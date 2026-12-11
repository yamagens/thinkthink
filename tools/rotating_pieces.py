"""Build rotation puzzles. Area conservation certifies uniqueness even at arbitrary angles."""
import json
import random
from math import cos, sin, sqrt, tau
from itertools import combinations
from pathlib import Path

import shape_games as geometry

DATA = Path(__file__).resolve().parents[1] / 'data' / 'assemble'


def unique_area(areas, answer, hidden):
    target = sum(areas[i] for i in answer)
    sizes = range(1, len(areas) + 1) if hidden else [len(answer)]
    return all(sum(areas[i] for i in subset) != target or set(subset) == set(answer)
               for size in sizes for subset in combinations(range(len(areas)), size))


def make_question(rng, level, count, total):
    occupied = set()
    pieces = []
    for i in range(count):
        border = sorted(set.union(*(geometry.neighbors(c) for c in occupied)) - occupied) if occupied else []
        piece = geometry.grow(rng.randint(3, 6 + level), occupied, rng.choice(border) if border else None)
        if not piece:
            return
        occupied.update(piece)
        pieces.append(piece)
    if not geometry.simple(occupied):
        return
    sizes = [len(p) for p in pieces]
    for _ in range(100):
        decoy_sizes = rng.choices(range(2, max(sizes) + 4), k=total-count)
        if unique_area(sizes + decoy_sizes, range(count), level == 3):
            break
    else:
        return
    for size in decoy_sizes:
        piece = geometry.grow(size)
        if not piece:
            return
        pieces.append(piece)
    if len({geometry.normalized(p) for p in pieces}) != total:
        return
    order = list(range(total))
    rng.shuffle(order)
    kind = rng.randrange(2)
    sections = 6 if kind else 8
    turns = [rng.randrange(sections) for _ in order]
    def changes_outline(index):
        # Compare corner points of the outline after a proper rotation.
        boundary = {}
        for cell in pieces[order[index]]:
            corners = geometry.vertices(cell)
            for a,b in zip(corners,corners[1:]+corners[:1]):
                if (b,a) in boundary:
                    del boundary[b,a]
                else:
                    boundary[a,b] = True
        after = dict(boundary.keys())
        points = set()
        for a,b in boundary:
            c = after[b]
            if (b[0]-a[0])*(c[1]-b[1]) != (b[1]-a[1])*(c[0]-b[0]):
                x,y = b
                points.add(complex(x+y/2,y*sqrt(3)/2) if kind else complex(x,y))
        center = sum(points)/len(points)
        angle = tau*turns[index]/sections
        factor = complex(cos(angle),sin(angle))
        def rounded(z):
            return round(z.real,6),round(z.imag,6)
        return {rounded((z-center)*factor) for z in points} != {rounded(z-center) for z in points}

    answer = [order.index(i) for i in range(count)]
    if not any(changes_outline(i) for i in answer):
        return
    return dict(kind=kind,choices=[sorted(pieces[i]) for i in order], answer=answer, turns=turns)


def build():
    rng = random.Random(2026121103)
    geometry.rng = rng
    for level in (1,2,3):
        counts = [2 if level == 1 else 3]*200 if level < 3 else [2,3,4,5]*50
        rng.shuffle(counts)
        bank,seen = [],set()
        while len(bank)<200:
            q=make_question(rng,level,counts[len(bank)],(0,5,6,7)[level])
            if not q: continue
            key=(q['kind'],tuple(sorted(geometry.normalized(p) for p in q['choices'])))
            if key in seen: continue
            seen.add(key)
            bank.append(q)
        (DATA/f'{level+1}.json').write_text(json.dumps(bank,separators=(',',':'))+'\n')


if __name__ == '__main__':
    build()
