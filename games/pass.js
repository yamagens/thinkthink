function passGame() {
    let w = 2 + L,
        h = 2 + L,
        heights = Array.from({
            length: w
        }, () => 1 + rand(h)),
        a = [];
    for (let x = 0; x < w; x++)
        for (let y = 0; y < 1 + Math.floor(L / 2); y++)
            for (let z = 0; z < heights[x]; z++) a.push([x, y, z]);
    let hole = new Set();
    for (let x = 0; x < w; x++)
        for (let z = 0; z < heights[x]; z++) hole.add(`${x},${z}`);
    let ok = rand(2) === 0;
    if (!ok) {
        let x = rand(w);
        hole.delete(`${x},${heights[x]-1}`)
    } else if (rand(2) && heights.some(v => v < h)) {
        let x = heights.findIndex(v => v < h);
        hole.add(`${x},${heights[x]}`)
    }
    let s = '';
    for (let x = -1; x <= w; x++)
        for (let z = -1; z <= h; z++)
            if (!hole.has(`${x},${z}`)) {
                let p = (i, j) => [30 + (x + 1 + i) * 25, 30 + (x + 1 + i) * 12 + (h - z - j) * 25];
                s += poly([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], '#deb47e')
            } let wall = svg((w + 2) * 25 + 60, (h + 2) * 25 + (w + 2) * 12 + 60, s);
    art.innerHTML = `<div style="width:40%;height:100%;display:grid;place-items:center">${iso(a)}</div><span style="font-size:36px">↗</span><div style="width:48%;height:100%;display:grid;place-items:center">${wall}</div>`;

    function answer(v) {
        if (done) return;
        finish(v === ok, ok ? 'そのまま とおれるよ' : 'かべに ぶつかるよ');
        let s = '';
        for (let x = 0; x < w; x++)
            for (let z = 0; z < h; z++) {
                let needed = z < heights[x],
                    open = hole.has(`${x},${z}`);
                s += `<rect x="${x*30}" y="${(h-z-1)*30}" width="30" height="30" fill="${needed?(open?'#72d9a0':'#ed6262'):(open?'#fff':'#deb47e')}" stroke="#888"/>`
            }
        art.innerHTML = svg(w * 30, h * 30, s)
    }
    btn('○ とおる', () => answer(true));
    btn('× とおらない', () => answer(false))
}
