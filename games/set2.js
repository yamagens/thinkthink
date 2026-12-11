const $ = id => document.getElementById(id),
    game = $('game'),
    level = $('level'),
    num = $('num'),
    art = $('art'),
    controls = $('controls'),
    msg = $('msg');
const names = ['つみきはいくつ？', 'どろぼうをつかまえよう', 'くっつけると？', 'オレンジリバーシ', 'とおるかな？', 'どの かけら？', 'さんかく なんまい？', 'きごうの こうさてん'];
names.forEach((x, i) => game.add(new Option(x, i)));
let R, L, Q, done = false,
    stats = {};
try {
    stats = JSON.parse(localStorage.getItem('fiveGameStats') || '{}')
} catch (e) {}

function rand(n) {
    R = (Math.imul(R, 1664525) + 1013904223) >>> 0;
    return Math.floor(R / 4294967296 * n)
}

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        let j = rand(i + 1);
        [a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

function svg(w, h, s) {
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`
}

function btn(t, f) {
    let b = document.createElement('button');
    b.textContent = t;
    b.onclick = f;
    controls.append(b);
    return b
}

function score() {
    let s = stats[game.value + '-' + L] || [0, 0];
    $('score').textContent = `せいかい ${s[0]}/${s[1]}`
}

function finish(ok, extra = '') {
    if (done) return;
    done = true;
    grade(ok);
    let k = game.value + '-' + L,
        s = stats[k] || [0, 0];
    s[0] += +ok;
    s[1]++;
    stats[k] = s;
    try {
        localStorage.setItem('fiveGameStats', JSON.stringify(stats))
    } catch (e) {}
    score();
    msg.textContent = (ok ? '○ せいかい！' : '× ざんねん！') + ' ' + extra;
    msg.style.color = ok ? '#087e65' : '#d32d46'
}

function poly(p, c) {
    return `<polygon points="${p.map(v=>v.join(',')).join(' ')}" fill="${c}" stroke="#514a35" stroke-width="1.5" stroke-linejoin="round"/>`
}

function iso(cubes, reverse = false) {
    let a = cubes.map(([x, y, z]) => reverse ? [-x, -y, z] : [x, y, z]);
    let project = ([x, y, z]) => [(x - y) * 22, (x + y) * 12 - z * 25];
    let all = a.flatMap(([x, y, z]) => [
        [x, y, z],
        [x + 1, y, z],
        [x, y + 1, z],
        [x + 1, y + 1, z + 1]
    ].map(project));
    let xs = all.map(p => p[0]),
        ys = all.map(p => p[1]);
    let s = '';
    a.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
    for (let [x, y, z] of a) {
        let p = (i, j, k) => project([x + i, y + j, z + k]);
        s += poly([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], '#d4a63b') + poly([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], '#ffe36b') + poly([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], '#fff6a2')
    }
    return `<svg viewBox="${Math.min(...xs)-30} ${Math.min(...ys)-35} ${Math.max(...xs)-Math.min(...xs)+60} ${Math.max(...ys)-Math.min(...ys)+70}">${s}</svg>`
}

function load() {
    L = level.selectedIndex;
    Q = Math.max(1, Math.min(200, Math.floor(+num.value || 1)));
    num.value = Q;
    R = (Q * 2654435761 + L * 987643 + Number(game.value) * 765431) >>> 0;
    done = false;
    msg.textContent = '';
    msg.style.color = '#087e65';
    controls.innerHTML = '';
    art.innerHTML = '';
    $('title').textContent = names[+game.value];
    score();
    report(L + 1, Q);
    runGame()
}
game.onchange = level.onchange = () => {
    num.value = 1;
    load()
};
num.onchange = load;
game.value = window.initialGame || 0;
load();
window.jump = (L, N) => {
    $('level').selectedIndex = L - 1;
    $('num').value = N;
    load()
};
