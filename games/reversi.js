const dirs = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1]
];

function flips(b, n, i) {
    if (b[i]) return [];
    let out = [];
    for (let [dx, dy] of dirs) {
        let x = i % n + dx,
            y = Math.floor(i / n) + dy,
            t = [];
        while (x >= 0 && x < n && y >= 0 && y < n && b[y * n + x] === 2) {
            t.push(y * n + x);
            x += dx;
            y += dy
        }
        if (x >= 0 && x < n && y >= 0 && y < n && b[y * n + x] === 1) out.push(...t)
    }
    return out
}

function reversi() {
    let n = 5 + +(L > 1),
        k = L + 1,
        b = Array(n * n).fill(0),
        solution = []; // construct disjoint horizontal/vertical rows, then reverse legal moves to create dependencies
    for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
            if (rand(3) !== 0) b[y * n + x] = 1;
    let final = b.slice();
    for (let t = 0; t < k; t++) {
        let cand = [];
        for (let i = 0; i < b.length; i++)
            if (b[i] === 1)
                for (let [dx, dy] of dirs) {
                    let x = i % n + dx,
                        y = Math.floor(i / n) + dy,
                        run = [];
                    while (x >= 0 && x < n && y >= 0 && y < n && b[y * n + x] === 1) {
                        run.push(y * n + x);
                        x += dx;
                        y += dy
                    }
                    for (let j = 1; j < run.length; j++) {
                        let c = b.slice();
                        c[i] = 0;
                        run.slice(0, j).forEach(q => c[q] = 2);
                        let f = flips(c, n, i),
                            test = c.slice();
                        test[i] = 1;
                        f.forEach(q => test[q] = 1);
                        if (test.join() === b.join()) cand.push([c, i])
                    }
                }
        if (!cand.length) break;
        let [c, i] = cand[rand(cand.length)];
        b = c;
        solution.unshift(i)
    }
    if (!solution.length) {
        b = Array(n * n).fill(0);
        b[0] = 1;
        b[1] = 2;
        solution = [2]
    }
    let initial = b.slice(),
        history = [],
        remaining = solution.length;

    function draw() {
        let s = '';
        for (let i = 0; i < b.length; i++) {
            let x = i % n * 42,
                y = Math.floor(i / n) * 42;
            s += `<g data-i="${i}"><rect x="${x}" y="${y}" width="42" height="42" fill="#39594f" stroke="#75958a"/><circle cx="${x+21}" cy="${y+21}" r="17" fill="${['#30483f','#ffb92e','#9b35d4'][b[i]]}" stroke="#829a8f"/></g>`
        }
        art.innerHTML = svg(n * 42, n * 42, s);
        art.querySelectorAll('[data-i]').forEach(e => e.onclick = () => play(+e.dataset.i));
        label.textContent = 'のこり ' + remaining
    }

    function play(i) {
        if (done || !remaining) return;
        let f = flips(b, n, i);
        if (!f.length) {
            msg.textContent = 'はさめるところに おこう';
            return
        }
        history.push(b.slice());
        b[i] = 1;
        f.forEach(j => b[j] = 1);
        remaining--;
        draw();
        if (!b.includes(2)) finish(true);
        else if (!remaining) msg.textContent = 'まだ むらさきがあるよ。もどってみよう';
        else msg.textContent = ''
    }
    let label = btn('', () => {});
    btn('１つもどる', () => {
        if (!done && history.length) {
            b = history.pop();
            remaining++;
            draw();
            msg.textContent = ''
        }
    });
    btn('リセット', () => {
        if (!done) {
            b = initial.slice();
            history = [];
            remaining = solution.length;
            draw();
            msg.textContent = ''
        }
    });
    draw()
}
