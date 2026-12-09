function maze() {
    let n = 3 + L,
        edges = [],
        pos = 0,
        target = n * n - 1,
        history = [];
    let path = [0],
        p = 0;
    while (p !== target) {
        let opts = [];
        if (p % n < n - 1) opts.push(p + 1);
        if (p + n < n * n) opts.push(p + n);
        p = opts[rand(opts.length)];
        path.push(p)
    }
    let key = (a, b) => [Math.min(a, b), Math.max(a, b)].join(',');
    let fixed = new Map(path.slice(1).map((b, i) => [key(path[i], b), [path[i], b]]));
    for (let a = 0; a < n * n; a++)
        for (let b of [a % n < n - 1 ? a + 1 : -1, a + n < n * n ? a + n : -1])
            if (b >= 0) {
                let e = fixed.get(key(a, b));
                if (e) edges.push(e);
                else if (rand(5) !== 0) edges.push(rand(2) ? [a, b] : [b, a])
            }
    let xy = i => [35 + i % n * 65, 35 + Math.floor(i / n) * 65];

    function draw() {
        let s = '<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#267ac0"/></marker></defs>';
        for (let [a, b] of edges) {
            let [x, y] = xy(a), [u, v] = xy(b);
            s += `<line x1="${x+(u-x)*.25}" y1="${y+(v-y)*.25}" x2="${x+(u-x)*.72}" y2="${y+(v-y)*.72}" stroke="#267ac0" stroke-width="4" marker-end="url(#arr)"/>`
        }
        for (let i = 0; i < n * n; i++) {
            let [x, y] = xy(i);
            s += `<rect x="${x-17}" y="${y-17}" width="34" height="34" rx="7" fill="${history.includes(i)?'#b8e6ff':'#9cdec6'}"/>`;
            if (i === pos || i === target) s += `<text x="${x}" y="${y+9}" font-size="24" text-anchor="middle">${i===pos?'🚓':'🥷'}</text>`
        }
        // Place one non-overlapping hit area above each square, including the goal icon.
        for (let i = 0; i < n * n; i++) {
            const [x, y] = xy(i);
            s += `<rect data-cell="${i}" x="${x-31}" y="${y-31}" width="62" height="62" fill="transparent" style="cursor:pointer;touch-action:manipulation"/>`;
        }
        art.innerHTML = svg(n * 65 + 5, n * 65 + 5, s);
        art.firstElementChild.onclick = event => {
            const cell = event.target.closest('[data-cell]');
            if (!cell || done) return;
            const to = Number(cell.dataset.cell);
            if (to === pos) return;
            move(to % n - pos % n, Math.floor(to / n) - Math.floor(pos / n));
        };
    }

    function move(dx, dy) {
        if (done) return;
        let x = pos % n + dx,
            y = Math.floor(pos / n) + dy,
            b = y * n + x;
        if (x < 0 || x >= n || y < 0 || y >= n || !edges.some(e => e[0] === pos && e[1] === b)) {
            msg.textContent = 'そちらには いけないよ';
            return
        }
        history.push(pos);
        pos = b;
        draw();
        msg.textContent = '';
        if (pos === target) finish(true);
        else if (!edges.some(e => e[0] === pos)) msg.textContent = 'いきどまり！ もどってみよう'
    } [
        ['↑', 0, -1],
        ['←', -1, 0],
        ['↓', 0, 1],
        ['→', 1, 0]
    ].forEach(([t, x, y]) => btn(t, () => move(x, y)));
    btn('１つもどる', () => {
        if (!done && history.length) {
            pos = history.pop();
            draw();
            msg.textContent = ''
        }
    });
    btn('リセット', () => {
        if (!done) {
            pos = 0;
            history = [];
            draw();
            msg.textContent = ''
        }
    });
    draw()
}
