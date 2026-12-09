function joinGame() {
    let n = 3 + L;
    let a = Array.from({
            length: n * n
        }, () => rand(2)),
        b = Array.from({
            length: n * n
        }, () => rand(2));

    function pic(a, b) {
        let s = '';
        for (let y = 0; y < n; y++)
            for (let x = 0; x < n * (b ? 2 : 1); x++) {
                let v = x < n ? a[y * n + x] : b[y * n + x - n];
                s += `<rect x="${x*20}" y="${y*20}" width="20" height="20" fill="${v?'#0879ce':'#fff5c9'}"/>`
            }
        return svg(n * 20 * (b ? 2 : 1), n * 20, s)
    }
    art.innerHTML = `<div style="width:28%">${pic(a)}</div><span>＋</span><div style="width:28%">${pic(b)}</div>`;
    let opts = [
        [a, b, true]
    ];
    for (let i = 0; i < 3; i++) {
        let c = a.slice(),
            d = b.slice();
        let j = (i + rand(n * n - 3)) % (n * n);
        c[j] ^= 1;
        d[(j + i) % d.length] ^= 1;
        while (opts.some(o => o[0].join() + o[1].join() === c.join() + d.join())) {
            c[rand(c.length)] ^= 1
        }
        opts.push([c, d, false])
    }
    shuffle(opts).forEach(([c, d, ok]) => {
        let el = btn('', () => {
            finish(ok);
            art.innerHTML = pic(a, b)
        });
        el.className = 'choice';
        el.innerHTML = pic(c, d)
    })
}
