const $ = id => document.getElementById(id),
    levels = [0, 1, 2, 3];
for (let i = 1; i <= 200; i++) $('num').add(new Option(i + ' もん', i));
let g, l, n, r, answer, selected, done, drawAnswer, attempts = 0,
    correct = 0;

function rng(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296
    }
}

function pick(a) {
    return a[Math.floor(r() * a.length)]
}

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        let j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

function svg(s, v = '0 0 400 400') {
    return `<svg viewBox="${v}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`
}

function line(a, b, c = '#174b91', w = 5) {
    return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
}

function poly(p, c = '#174b91') {
    return `<polygon points="${p.map(x=>x.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`
}

function key(p) {
    return p.join(',')
}

function squares(p) {
    let set = new Set(p.map(key)),
        out = new Set;
    for (let a of p)
        for (let b of p) {
            if (a === b) continue;
            let x = b[0] - a[0],
                y = b[1] - a[1],
                c = [b[0] - y, b[1] + x],
                d = [a[0] - y, a[1] + x];
            if (set.has(key(c)) && set.has(key(d))) out.add([a, b, c, d].map(key).sort().join(';'))
        }
    return [...out]
}

function finish(ok) {
    done = true;
    grade(ok);
    attempts++;
    if (ok) correct++;
    $('msg').textContent = ok ? '○ せいかい！' : '× こたえを みてみよう';
    $('score').textContent = correct + ' / ' + attempts + ' せいかい';
    try {
        localStorage.setItem('komorebi-extra-score', JSON.stringify([correct, attempts]))
    } catch (e) {}
}

function hint() {
    if (!done) {
        done = true;
        $('msg').textContent = 'こたえ';
        drawAnswer()
    }
}

function next() {
    $('num').value = +$('num').value % 200 + 1;
    render()
}

function render() {
    g = $('menu').selectedIndex;
    l = $('level').selectedIndex;
    n = +$('num').value;
    r = rng(12345 + g * 1000000 + l * 10000 + n * 97);
    selected = [];
    done = false;
    $('msg').textContent = '';
    $('choices').innerHTML = '';
    $('instruction').textContent = ['ましかくになる 4つの てんを えらぼう', 'せんを のばすと どんな かたち？', '2まいを かさねると どんな もよう？'][g];
    report(l + 1, n);
    runGame()
}
for (let id of ['menu', 'level', 'num']) $(id).onchange = render;
try {
    [correct, attempts] = JSON.parse(localStorage.getItem('komorebi-extra-score')) || [0, 0]
} catch (e) {}
$('score').textContent = correct + ' / ' + attempts + ' せいかい';
$('menu').selectedIndex = window.initialGame || 0;
render();
window.jump = (L, N) => {
    $('level').selectedIndex = L - 1;
    $('num').value = N;
    render()
};
function options(items,truth,renderItem){let a=shuffle(items);$('choices').innerHTML=a.map((p,i)=>`<button data-i="${i}">${renderItem(p)}</button>`).join('');$('choices').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(done)return;finish(a[i]===truth);b.style.borderColor=a[i]===truth?'#00b989':'#ef3860';$('choices').children[a.indexOf(truth)].style.borderColor='#00b989';drawAnswer()})}
