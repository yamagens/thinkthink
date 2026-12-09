function extend() {
    let k = [3, 4, 5, 7][l],
        p = [];
    let phase = r() * 6.28;
    for (let i = 0; i < k; i++) {
        let a = phase + i * 6.28 / k,
            rad = 100 + r() * 55;
        p.push([200 + Math.cos(a) * rad, 200 + Math.sin(a) * rad])
    }
    let s = '';
    for (let i = 0; i < k; i++) {
        let a = p[i],
            b = p[(i + 1) % k],
            t = .25 + r() * .3,
            h = [.48, .32, .22, .13][l] / 2;
        let f = t => a.map((x, j) => x + (b[j] - x) * t);
        s += line(f(t - h), f(t + h))
    }
    $('board').innerHTML = svg(s);
    drawAnswer = () => $('board').innerHTML = svg(poly(p, '#00b989') + s);
    let items = [p];
    for (let i = 1; i < 4; i++) {
        let q = p.map(a => a.slice());
        if (i === 1) q = q.map(a => [400 - a[0], a[1]]);
        else if (i === 2) q = q.map(a => [400 - a[1], a[0]]);
        else {
            let j = Math.floor(r() * k);
            q[j] = q[j].map((x, j) => x + (j ? 45 : -45))
        }
        items.push(q)
    }
    options(items, p, q => svg(poly(q)))
}
