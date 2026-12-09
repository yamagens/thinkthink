function maze() {
    let n = 3 + L,
        edges = [],
        pos = 0,
        target = n * n - 1,
        history = [];
    // Row-major order, right then down. A 1 points right/down, a 0 left/up.
    const bits = bank.maze[L][Q - 1];
    const connect = (a, b) => edges.push(bits[edges.length] === '1' ? [a, b] : [b, a]);
    for (let a = 0; a < n * n; a++) {
        if (a % n < n - 1) connect(a, a + 1);
        if (a + n < n * n) connect(a, a + n);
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
            s += `<rect x="${x-17}" y="${y-17}" width="34" height="34" rx="7" fill="${history.includes(i)?'#b8e6ff':'#9cdec6'}" stroke="${history.includes(i)?'#3183b6':'none'}" stroke-width="1.8"/>`;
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
            const index = history.indexOf(to);
            if (index !== -1) return rewind(index);
            move(to % n - pos % n, Math.floor(to / n) - Math.floor(pos / n));
        };
    }

    function rewind(index) {
        if (done || index < 0 || index >= history.length) return;
        pos = history[index];
        history.length = index;
        msg.textContent = '';
        draw();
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
        const previous = history.indexOf(b);
        if (previous !== -1) return rewind(previous);
        history.push(pos);
        pos = b;
        draw();
        msg.textContent = '';
        if (pos === target) finish(true);
        else if (!edges.some(([a,b]) => a === pos && !history.includes(b))) msg.textContent = 'いきどまり！ あおい マスを タップして もどろう'
    }
    [
        ['↑', 0, -1],
        ['←', -1, 0],
        ['↓', 0, 1],
        ['→', 1, 0]
    ].forEach(([t, x, y]) => btn(t, () => move(x, y)));
    btn('１つもどる', () => rewind(history.length - 1));
    btn('リセット', () => rewind(0));
    draw();
}
