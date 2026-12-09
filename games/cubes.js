function cubesGame() { // one row or two rows: every column has an exposed outer face in one of the opposite views
    let w = 3 + L,
        d = L < 2 ? 1 : 2,
        a = [];
    for (let x = 0; x < w; x++)
        for (let y = 0; y < d; y++) {
            let h = 1 + rand(2 + L);
            for (let z = 0; z < h; z++) a.push([x, y, z])
        }
    art.innerHTML = `<div style="width:46%;height:100%;display:grid;place-items:center">${iso(a)}<small>まえから</small></div><div style="width:46%;height:100%;display:grid;place-items:center">${iso(a,true)}<small>うしろから</small></div>`;
    let v = 0;
    btn('−', () => {
        if (!done) out.textContent = v = Math.max(0, v - 1)
    });
    let out = btn('0', () => {});
    btn('＋', () => {
        if (!done) out.textContent = ++v
    });
    btn('けってい', () => finish(v === a.length, `ぜんぶで ${a.length}こ`))
}
