function square() {
    let N = [5, 7, 9, 11][l],
        target = [6, 10, 17, 25][l],
        all = [];
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) all.push([x, y]);
    let p, sol;
    while (true) {
        let a = pick(all),
            b = pick(all),
            x = b[0] - a[0],
            y = b[1] - a[1];
        if (!x && !y || l >= 2 && (!x || !y) || l === 0 && x && y) continue;
        let c = [b[0] - y, b[1] + x],
            d = [a[0] - y, a[1] + x];
        p = [a, b, c, d];
        if (p.some(q => q.some(z => z < 0 || z >= N))) continue;
        sol = p.map(key).sort().join(';');
        for (let q of shuffle(all.slice())) {
            if (p.some(z => key(z) === key(q))) continue;
            if (squares([...p, q]).length === 1) p.push(q);
            if (p.length === target) break
        }
        if (p.length === target) break
    }
    answer = sol;
    let f = q => q.map(z => 30 + z * 340 / (N - 1));

    function paint(show = false) {
        let s = '';
        for (let i = 0; i < N; i++) {
            s += line(f([i, 0]), f([i, N - 1]), '#d2dfec', 2) + line(f([0, i]), f([N - 1, i]), '#d2dfec', 2)
        }
        if (show) {
            let a = sol.split(';').map(k => k.split(',').map(Number)),
                cx = a.reduce((s, q) => s + q[0], 0) / 4,
                cy = a.reduce((s, q) => s + q[1], 0) / 4;
            a.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
            s += poly(a.map(f), '#00b989')
        }
        p.forEach((q, i) => {
            let [x, y] = f(q);
            s += `<circle cx="${x}" cy="${y}" r="${Math.min(15,120/N)}" fill="${selected.includes(i)?'#f43d86':'#253e63'}"/><circle data-i="${i}" cx="${x}" cy="${y}" r="${Math.min(25,165/N)}" fill="transparent"/>`
        });
        $('board').innerHTML = svg(s);
        $('board').querySelectorAll('[data-i]').forEach(e => e.onclick = () => {
            if (done) return;
            let i = +e.dataset.i;
            selected = selected.includes(i) ? selected.filter(j => j !== i) : [...selected, i];
            if (selected.length === 4) {
                finish(selected.map(j => key(p[j])).sort().join(';') === answer);
                paint(true)
            } else paint()
        })
    }
    drawAnswer = () => paint(true);
    paint()
}

