function overlay() {
    let pts = [];
    for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++) pts.push([40 + x * 80, 40 + y * 80]);
    let pool = [];
    for (let i = 0; i < 25; i++)
        for (let j = i + 1; j < 25; j++) {
            let a = pts[i],
                b = pts[j],
                dx = Math.abs(a[0] - b[0]),
                dy = Math.abs(a[1] - b[1]);
            if (Math.max(dx, dy) === 80) pool.push([i, j])
        }
    let k = [2, 4, 7, 11][l],
        chosen = shuffle(pool.slice()).slice(0, k),
        a = chosen.filter((_, i) => i % 2 === 0),
        b = chosen.filter((_, i) => i % 2 === 1);

    function pic(q) {
        return svg('<rect x="40" y="40" width="320" height="320" fill="#f4fbff" stroke="#173454" stroke-width="4"/>' + q.map(([i, j]) => line(pts[i], pts[j], '#1769df', 7)).join(''))
    }
    $('board').innerHTML = pic(a) + pic(b);
    drawAnswer = () => $('board').innerHTML = pic(chosen);
    let items = [chosen],
        used = new Set([chosen.map(key).sort().join(';')]);
    while (items.length < 4) {
        let q = chosen.slice();
        q.splice(Math.floor(r() * q.length), 1, pick(pool.filter(x => !chosen.includes(x))));
        let id = q.map(key).sort().join(';');
        if (!used.has(id)) {
            used.add(id);
            items.push(q)
        }
    }
    options(items, chosen, pic)
}
