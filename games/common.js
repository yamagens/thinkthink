// One range selector per game. Changing the range leaves the current attempt in place.
const questionRanges = new WeakMap();
function showQuestionRange(box, list, currentId, drawButtons) {
  const perPage = 10;
  let control = questionRanges.get(box);
  if (!control) {
    const bar = document.createElement('div');
    bar.className = 'question-ranges';
    const arrow = (label, flip) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(flip?'m9 5 7 7-7 7':'m15 5-7 7 7 7')+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      return button;
    };
    const prev = arrow('まえの 10もん', false), next = arrow('つぎの 10もん', true);
    const select = document.createElement('select');
    select.setAttribute('aria-label','もんだいの ばんごうの はんい');
    bar.append(prev,select,next);
    box.before(bar);
    control = {page:0, count:-1, group:null, selected:null, bar, prev, next, select};
    questionRanges.set(box,control);
    const go = number => {
      control.page = Math.max(0,Math.min(select.options.length-1,number));
      control.paint();
    };
    prev.addEventListener('click',()=>go(control.page-1));
    next.addEventListener('click',()=>go(control.page+1));
    select.addEventListener('change',()=>go(Number(select.value)));
  }
  if (control.count !== list.length) {
    control.count = list.length;
    control.select.replaceChildren();
    for (let begin=0;begin<list.length;begin+=perPage) {
      const option=document.createElement('option');
      option.value=String(begin/perPage);
      option.textContent=(begin+1)+'〜'+Math.min(begin+perPage,list.length)+'もん';
      control.select.append(option);
    }
  }
  const group=list[0]?.id;
  if (group!==control.group || currentId!==control.selected) {
    const current=list.findIndex(item=>item.id===currentId);
    control.page=Math.floor(Math.max(0,current)/perPage);
    control.selected=currentId;
    control.group=group;
  }
  control.paint=()=>{
    const start=control.page*perPage;
    control.bar.hidden=list.length<=perPage;
    control.prev.disabled=control.page===0;
    control.next.disabled=start+perPage>=list.length;
    control.select.value=String(control.page);
    drawButtons(list.slice(start,start+perPage),start);
  };
  control.paint();
}


// Original artwork. The sprites use a 64 by 64 view box; the map uses 800 by 460.
const ART = (() => {
  const squirrel = `
    <ellipse cx="32" cy="58.8" rx="23" ry="3" fill="#634830" opacity=".16"/>
    <g stroke="#70432e" stroke-linejoin="round" stroke-linecap="round">
      <path d="M32 51C20 57 8 50 6 40c-1.6-7.8 2.7-12.1 2.3-17.1-.3-3-1.8-5-4.4-6.4 5.6-1.1 9.3 0 11.5 1.6-1.7-5.8 1.2-10.8 7.8-13-1.2 3.1.2 6.1 3.7 9.4 5.7 5.5 6.5 11.7 2.7 18.7-3.8 6.9-3.9 11.7 2.4 12.7z" fill="#b46438" stroke-width="1.75"/>
      <path d="M25.4 47.3c-7.3 1.6-13-3-12.6-9.4.2-4.1 3.3-7.1 3.2-11.5-.1-2.8-1.4-5.1-3.2-6.9 3.2.7 6.5 3 7.5 6 .7-3.6.2-6.5-1.4-9.5 4.3 2.5 6.5 6.7 5.5 11.8-1 5.1-6.6 12.7 1 19.5z" fill="#eaa261" stroke="none"/>
      <path d="M13.2 43.8c-2.1-1.9-2.8-4.6-2.3-7m5.6-15.7 1.5 1.6" fill="none" stroke="#f6bc79" stroke-width="1.3"/>
      <path d="M37 32c-6.8 1.2-9 6.2-9.8 11.6-.5 3.7-2.7 6-2.4 9.2.2 4 3.9 6.2 8.7 5.2l3.7-.8c1.5 1.1 4.4 1.7 7.1 1.2l6.5-.6c1.3-.2 2.1-1.4 1-2.5-1.2-1.2-3.4-1.7-5.6-1.7 2-3.2 2.3-6.1 1.9-9.1-.9-6.6-3.7-13.6-11.1-12.5z" fill="#c97641" stroke-width="1.7"/>
      <path d="M41 35c-.8 4.1 1.5 7.2 2.4 10.7.7 2.7.3 5.9-1.2 8.4 3.8-.5 6.1-4.6 5.4-9.5-.6-4.5-3.2-8.3-6.6-9.6z" fill="#f7ddae" stroke="none"/>
      <path d="M32.3 54.1c1.4.2 3.4 1.3 4.9 3.1m7.8-.7 1.6.8" stroke-width="1.1" fill="none"/>
      <path d="M34 34.9c2 3.7 6.7 7.6 10.1 9.7l2.1-2.5c-4.2-2.7-7.5-6-9.1-8.8z" fill="#146f72" stroke="#375748" stroke-width=".9"/>
      <path d="m28.5 42.9 8.6-.2c1.4 0 2 .7 2.2 1.9l.6 6.3c.1 1.3-.7 2.2-2 2.4l-8.5.6c-1.5.1-2.4-.8-2.4-2.1l-.4-6.7c-.1-1.2.5-2 1.9-2.2z" fill="#147d83" stroke="#375748" stroke-width="1.3"/>
      <path d="m27.4 44.2 10.9-.7-.4 3.9c-3.2 1.4-6.2 1.5-9.7.6z" fill="#53c9c0" stroke="#375748" stroke-width="1"/>
      <rect x="32.4" y="47.3" width="2.9" height="2.7" rx=".7" fill="#f1c36b" stroke="none"/>
      <path d="M45 39c2.1 1.9 4.2 3.3 7.5 2.9 1.7-.2 2.8 1.6 1.1 2.7-3.6 2.4-8.7 1.6-11.1-1.2" fill="#cb7c46" stroke-width="1.3"/>
      <path d="M35.2 21c-1.4-1.7-2.3-7.9-1.9-12.8 3.7 1.9 6.5 4.1 8.8 7.8 1.6-.1 2.9 0 4.7.4C48 12 50.5 8.5 53.1 7c1.6 4.8 1.8 9.9.8 14 2 1.9 2.8 4.6 4.1 6.4 1.3 2 4.2 2.1 4.3 4.2.1 2.8-3.9 5.2-7.3 6.1-4.7 1.2-9.1.1-12-1.3-3.8 1.1-7.5.1-9.5-2.2l2.8-.2c-5.5-3-5.2-8.6-1.1-13z" fill="#d9884c" stroke-width="1.7"/>
      <path d="M35 11.9c2 1.3 3.5 3.3 4.6 5.4l-3.4 1.3c-.8-2.2-1.1-4.5-1.2-6.7zm16.8-.6c.8 2.5.8 5.4.2 8.4l-3.7-2c.7-2.6 1.7-4.5 3.5-6.4z" fill="#f1b39a" stroke="none"/>
      <path d="M38.2 29.6c1.1-2.4 3.2-3.1 5.1-1.9 2.7 1.5 4.5 3.5 7.6 3.8 2.5.3 5.9-1.4 8.4-1.1 1 .1 1.8.6 2.2 1.4-.9 2.6-3.8 4.1-7 4.9-4.1 1.1-8.6.1-11.5-1.2-2.1.5-4.6.6-6.5-.4l2.4-.8c-1.2-.8-1.6-2.8-.7-4.7z" fill="#ffebc9" stroke="none"/>
      <path d="M44 22.2c1.1-1.1 2.3-1.2 3.5-.6" fill="none" stroke-width="1"/>
      <ellipse cx="48.6" cy="25.4" rx="2" ry="2.45" fill="#3e342a" stroke="none"/>
      <circle cx="49.2" cy="24.6" r=".68" fill="#fff8e9" stroke="none"/>
      <ellipse cx="43.4" cy="29.7" rx="2.4" ry="1.4" fill="#e99c78" stroke="none"/>
      <path d="M58.4 28.6c1.1-.6 3.2.1 3.3 1.4.1.8-.7 1.6-1.7 1.8-1.1-.4-2.5-2.1-1.6-3.2z" fill="#48382b" stroke="none"/>
      <path d="M56.4 33.7c1.4.4 2.5-.2 3.3-1.1" fill="none" stroke-width=".9"/>
    </g>
`;

  const mailbox = `
    <ellipse cx="32" cy="58.7" rx="22" ry="3.1" fill="#634830" opacity=".16"/>
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="m29.3 38.5-1.4 18.9 7.4.4.7-19.4z" fill="#b17a4c" stroke="#775538" stroke-width="1.6"/>
      <path d="m31.5 46-.6 8.1m2.2-3.5-.2 4.8" fill="none" stroke="#d19c69" stroke-width="1.2"/>
      <path d="M25.1 54.7c-2.2.8-3.5 2.3-4.6 4 3.4.6 14.4 1.4 19.9.1-.9-1.5-3.3-3.6-4.9-4.2-3.5.7-7.1.7-10.4.1z" fill="#94a574" stroke="none"/>
      <path d="M15.1 36.7h32.8l-1.3 6.1-30.3.7z" fill="#9e6646" stroke="#754e38" stroke-width="1.7"/>
      <path d="M11.2 37.2V20.8c0-8 3.9-13.4 11.8-14l14.5-1c9.1-.5 15.3 5.6 15.3 14.4v16.2c-.1 2.2-1.1 3.4-3 3.7L26 42z" fill="#e3455c" stroke="#744539" stroke-width="1.8"/>
      <path d="m33.6 8.6 7.1-.3c5.5.1 9.3 5.1 9.3 11l-14.6 1.1z" fill="#ff7981" stroke="none"/>
      <path d="m35 23.3 15.4-1.2v12.7c0 1.3-.6 2.1-2 2.3l-13.6 1.1z" fill="#cb3856" stroke="none"/>
      <path d="M8.8 39.1V22.2c0-9 4.1-14.7 12-14.7 7.7 0 12.2 5.5 12.2 14v18.7z" fill="#fa5367" stroke="#794c3c" stroke-width="1.75"/>
      <path d="M11.4 37.1V22c0-6.9 3.2-11.8 9.1-11.8 6.1 0 9.9 4.5 9.9 11.6v15.9z" fill="none" stroke="#ff9fa8" stroke-width="1.25"/>
      <rect x="13.8" y="20.6" width="13.6" height="3.4" rx="1.6" fill="#714a40" stroke="none"/>
      <g transform="rotate(3 21 30)">
        <rect x="15.3" y="27" width="11.6" height="7.7" rx=".9" fill="#fff0cd" stroke="#a36749" stroke-width=".8"/>
        <path d="m15.8 27.6 5.2 3.6 5.3-3.5" fill="none" stroke="#c68560" stroke-width="1"/>
      </g>
      <path d="m39.5 25.4-.7-20.8 10.5-.4-2 3.8 2.3 3.1-8 .5.4 13.5z" fill="#f1b854" stroke="#805d3b" stroke-width="1.35"/>
      <circle cx="40.3" cy="25.5" r="2.7" fill="#f4cc80" stroke="#815c3c" stroke-width="1.1"/>
      <path d="M18.4 58.4c-.2-3.4-2-6.3-4.6-7.7 0 3.2.8 5.7 3 7.6m24.1.8c.3-2.7 2.3-4.9 4.7-6.1-.1 2.9-1.6 5-3 6.1z" fill="#7f9b71" stroke="none"/>
      <path d="M20.2 58.7c-.1-2.4.6-4.2 1.1-5.2m23.5 6.1 2.7-1.9" fill="none" stroke="#64866b" stroke-width="1.2"/>
    </g>
`;

  const brand = `
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="M29 29c-.8-6.8 2.3-15.7 10.3-19.2 6.1-2.7 10.3-1.3 13.1-2.3-.2 5.1-1.9 12.2-7.4 16.3-4.7 3.7-9.9 4.7-16 5.2z" fill="#59ca9a"/>
      <path d="M25.3 37.4c3.9-10.1 10.6-17.1 17.3-22.7" fill="none" stroke="#3b6653" stroke-width="2.1"/>
      <g transform="rotate(-9 31 39)">
        <rect x="7" y="25" width="46" height="29" rx="4" fill="#ffffff" stroke="#365d4b" stroke-width="2.2"/>
        <path d="M8.2 27.6 28.7 42c1 .7 2 .8 3 .1l19.9-14.3M10 51.5l12.5-10.6m27.9 11.6L37.8 41.7" fill="none" stroke="#365d4b" stroke-width="1.8"/>
        <path d="M30.2 41.5c-1.7-3-5.1-1.5-4.9 1.1.3 2.5 5.2 4.9 5.2 4.9s4.7-3 4.5-5.3c-.3-2.5-3.1-3.4-4.8-.7z" fill="#c77358"/>
      </g>
    </g>
`;

  function fir(x, y, scale, shades = 0) {
    const schemes = [
      ['#75d18a', '#35ac78', '#197a68'],
      ['#97e4ad', '#65cc9c', '#36927a'],
      ['#74cfb3', '#4ab798', '#228b79'],
    ];
    const [light, mid, dark] = schemes[shades];
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-.8-4V5" stroke="#ac9474" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M.1-32C-2.5-27.5-5.6-23.6-8.5-20.8l3.1.3c-2.2 4.2-4.7 7.1-8.3 10.3l4.8.2c-1.8 3.7-4 5.9-7.1 8.9C-7.2 1.2 5.8 1.6 15-1c-3.1-3.8-5.4-6.4-7.4-9.4l4.4.3c-3.7-4.4-6.1-7.2-8.1-11l3.2.4C4.6-24.4 2.3-28.1.1-32z" fill="${light}"/>
      <path d="M.1-32C1-24.4 1-20.4-.5-17.8l3.9.6c-1.4 4.5-2.6 7.1-5.1 9.6l5.3-.4C2.3-4.2 1.3-1.4-.5 1.1 5.4 1.4 11.1.4 15-1c-3.1-3.8-5.4-6.4-7.4-9.4l4.4.3c-3.7-4.4-6.1-7.2-8.1-11l3.2.4C4.6-24.4 2.3-28.1.1-32z" fill="${mid}"/>
      <path d="m-4.5-12.7 2.6-1.8m6.7 9.1 2.8.7" stroke="${dark}" stroke-width=".85" fill="none" stroke-linecap="round"/></g>`;
  }

  function broadleaf(x, y, scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="m-.4-7 .2 12" fill="none" stroke="#a28e71" stroke-width="3.1" stroke-linecap="round"/>
      <path d="M-.4-33c-5.6 0-8.4 3.5-9 8.7-5.1 1-7.7 5.3-6.1 10.3-3.1 4.6-.6 10.7 4.3 12.1C-8.8 1.8-3.7 2.7.2 1c4.8 2.2 9.5-.2 11.2-3.3 5.1-1.4 6.9-7.1 4.2-11.5 1.4-5-1.1-9.4-6.4-10.8-.7-5.8-4.7-8.5-9.6-8.4z" fill="#87db83"/>
      <path d="M6.9-27.1c.7 3.3-.4 5.6-2.2 7.1 3.8 3.4 3.6 7-.4 9.9C6-6.1 4-2.2.2 1c4.8 2.2 9.5-.2 11.2-3.3 5.1-1.4 6.9-7.1 4.2-11.5 1.4-5-1.1-9.4-6.4-10.8-.5-1.6-1.4-2.2-2.3-2.5z" fill="#59bf78"/>
      <path d="M-9-16.4c1-2 2.4-3.3 4.1-3.7m-4.7 9.8 1.4-1.6" fill="none" stroke="#a9f2b8" stroke-width="1.8" stroke-linecap="round"/></g>`;
  }

  function grass(x, y, size = 1) {
    return `<path transform="translate(${x} ${y}) scale(${size})" d="m-3.2-.7-2.2-3M0-.4.5-5.2m2.1 4.5 2.2-2.6" fill="none" stroke="#6cb598" stroke-width="1.4" stroke-linecap="round"/>`;
  }

  function flowers(x, y, size = 1) {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M0 2.2c0-3-.8-5.1-1.2-7M0 1.6c1.1-3 2.6-5.6 4.8-7.8" fill="none" stroke="#328e71" stroke-width="1.2" stroke-linecap="round"/>
      <g fill="#ff7384"><circle cx="-2.7" cy="-5" r="1.9"/><circle cx="-.1" cy="-5.2" r="1.7"/><circle cx="-1.4" cy="-7" r="1.7"/></g>
      <g fill="#a484f3"><circle cx="3.8" cy="-6.6" r="1.5"/><circle cx="6.4" cy="-6.4" r="1.6"/><circle cx="5.3" cy="-8.1" r="1.6"/></g></g>`;
  }

  const background = `
    <rect width="800" height="460" fill="#fbfffe"/>
    <path d="M0 0h250c-22 9-48 11-70 10-19-1-33 2-57 11-29 12-54 9-73 28C29 69 24 94 0 104z" fill="#d8f8e6"/>
    <path d="M0 0h174c-27 11-60 7-86 20C55 36 45 33 33 52 18 74 11 85 0 87z" fill="#b5ebcd"/>
    <path d="M629 0h171v97c-17-20-18-31-39-46-17-12-48-15-74-23-21-7-35-18-58-28z" fill="#e0f9ee"/>
    <path d="M737 0h63v46c-9-10-21-16-31-20-13-5-26-13-32-26z" fill="#c3f0d7"/>
    <path d="M0 395c17 5 26 18 44 25 21 8 38 7 67 15 27 8 58 14 90 10 24-3 35 7 57 15H0z" fill="#dcf8ea"/>
    <path d="M0 415c13-2 35 16 53 21 29 8 65 10 81 24H0z" fill="#b9edce"/>
    <path d="M569 460c26-10 50-12 67-17 33-12 40-27 73-38 35-11 65-7 91-21v76z" fill="#d6f8ed"/>
    <path d="M638 460c40-5 54-23 76-32 27-11 57-8 86-21v53z" fill="#b1eedb"/>
    <path d="M669 460c31-6 42-20 66-27 22-7 48-6 65-15v42z" fill="#8be2ef"/>
    <path d="M695 460c22-7 32-15 47-19 19-5 43-5 58-12v31z" fill="#50c4e6"/>
    <g fill="none" stroke="#e9ffff" stroke-linecap="round" stroke-width="1.7">
      <path d="M724 445c8.5-1.6 13.2-3.1 18.1-5.6m1.4 8.8 6.7-1.2m24.5-10.8 14.3-3.1m-20 18.1c4.7-1 10.4-1.8 13.3-2.7"/>
    </g>
    ${[
      fir(9, 48, 1.41, 1), fir(34, 34, 1.3, 2), broadleaf(57, 14, 1.03),
      fir(4, 71, 1.38, 0), fir(27, 54, 1.07, 0), fir(60, 29, .91, 1),
      fir(82, 19, .99, 2), fir(108, 10, .73, 1),
      fir(744, 12, .9, 1), broadleaf(766, 19, 1.12), fir(780, 30, 1.2, 2),
      fir(803, 48, 1.41, 0), broadleaf(799, 60, .87),
      fir(-1, 429, 1.13, 1), broadleaf(15, 451, 1.3), fir(40, 461, 1.48, 2),
      fir(64, 460, 1.03, 0), broadleaf(94, 470, 1.01),
      fir(780, 408, .75, 1), fir(797, 400, .98, 2),
    ].join('')}
    ${[[126,17,.75],[203,15,.57],[23,110,.8],[15,160,.47],[50,199,.65],[24,319,.72],
       [45,403,.75],[143,441,.74],[206,433,.5],[370,446,.7],[492,440,.66],[562,454,.64],
       [648,427,.77],[755,394,.63],[777,315,.8],[757,257,.58],[781,170,.71],[753,75,.84],
       [675,27,.72],[610,15,.6],[385,21,.56]].map(t => grass(...t)).join('')}
    ${[[91,29,.72],[20,120,.86],[85,445,.93],[157,451,.65],[637,439,.78],[768,99,.85]].map(t => flowers(...t)).join('')}
    <g fill="#a2c4c4"><ellipse cx="115" cy="433" rx="4.7" ry="2" transform="rotate(10 115 433)"/><ellipse cx="123" cy="435" rx="2.1" ry="1.3"/><ellipse cx="721" cy="34" rx="3.3" ry="1.6"/><ellipse cx="715" cy="33" rx="1.4" ry=".9"/><ellipse cx="54" cy="296" rx="2.9" ry="1.4"/></g>`;

  return { squirrel, mailbox, background, brand };
})();

const $ = selector => document.querySelector(selector);
const names = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
const icons = {
  brand:'<rect x="6" y="6" width="15" height="12" rx="2"/><path d="m7 7 6.6 5.4L20 7M2 9h5m-6 3h5m-3 3h3"/><path d="M15.8 4.8c.5-2.2 2.2-3.2 4-3.1.2 1.9-.9 3.6-3.6 3.7" fill="currentColor" stroke="none"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 0 1 5.5.5c0 2.2-2.8 2.2-2.8 4.2m0 2.3v.3"/>',
  map:'<path d="m2.5 5.5 6-2 7 2.2 6-2v15l-6 2-7-2.2-6 2zM8.5 4v14.5m7-12.8v14.6"/>',
  leaf:'<path d="M4 18C.5 7.5 10 4 20 3c1.3 10-4.1 17-13.8 14.5m-2.8 3C6.8 15 10.2 11 15.8 7.7"/>',
  letter:'<rect x="2.3" y="4.7" width="19.4" height="14.4" rx="2"/><path d="m3 6 9 7 9-7"/>',
  undo:'<path d="m8 5-5 5 5 5M3.8 10h10a6 6 0 1 1 0 12" transform="translate(0 -1)"/>',
  again:'<path d="M5.1 8a7.7 7.7 0 1 1-.6 7M4.5 3.5v5.7h5.7"/>',
  history:'<path d="M3 5v5.1h5.1M4 9a8.1 8.1 0 1 1-.1 5m8-7v5l3 2"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM15 8a6 6 0 0 1 0 8m2.7-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  compare:'<path d="M3 19V9l8 5 9-10M3 19l8-7 9 2"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m7.4 12 3.1 3.3 6.2-7"/>',
  tap:'<path d="M8.5 11V5.8a2 2 0 0 1 4 0v5l1.2-.7a2 2 0 0 1 2.6.8 2 2 0 0 1 3 1.2l.5 3.7c.4 2.7-1.1 5-3.9 5.2h-3.8c-1.5 0-2.4-.7-3.4-1.9l-4.5-5.7c-1.4-2.1.3-3.6 1.8-2.8l2.5 1.8M4.4 6a6 6 0 0 1 2-4"/>'
};
function iconImage(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}
function icon(name){return '<span class="ico" aria-hidden="true">'+iconImage(name)+'</span>';}
document.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML=iconImage(el.dataset.icon);el.setAttribute('aria-hidden','true');});
const storageKey = 'komorebi-post.paths.v1';
let saved = {};
try { const raw=JSON.parse(localStorage.getItem(storageKey)); if(raw && typeof raw==='object') saved=raw; } catch {}
const cleanIds = list => new Set(Array.isArray(list) ? list.filter(id=>typeof id==='string') : []);
const solved = cleanIds(saved.solved);
const missed = cleanIds(saved.missed);
const last = (saved.last && typeof saved.last==='object' && !Array.isArray(saved.last)) ? saved.last : {};
let sound = saved.sound===true;
let level = [1,2,3,4].includes(saved.level) ? saved.level : 1;
let puzzle, path, answer, state, showingBest, reviewMode=false, hint='';
let audioContext;
function persist(){
  try {localStorage.setItem(storageKey,JSON.stringify({solved:[...solved],missed:[...missed],last,sound,level}));return true;}catch{return false;}
}
function tone(notes){
  if(!sound)return;
  try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    if(!audioContext)audioContext=new C();
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
    notes.forEach((freq,i)=>{
      const time=audioContext.currentTime+i*.12, osc=audioContext.createOscillator(), gain=audioContext.createGain();
      osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.08,time+.012);gain.gain.exponentialRampToValueAtTime(.001,time+.20);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(time);osc.stop(time+.21);
    });
  }catch{}
}
function renderSound(){
  const el=$('#sound');el.setAttribute('aria-pressed',String(sound));el.setAttribute('aria-label',sound?'おとを けす':'おとを だす');
  el.innerHTML=icon(sound?'sound':'mute')+'<span class="sound-text">おと '+(sound?'あり':'なし')+'</span>';
}
$('#sound').addEventListener('click',()=>{sound=!sound;persist();renderSound();tone([523,659]);});
const help=$('#instructions');
$('#help').addEventListener('click',()=>help.showModal());
$('#closeHelp').addEventListener('click',()=>help.close());$('#play').addEventListener('click',()=>help.close());
help.addEventListener('click',e=>{if(e.target!==help)return;const r=help.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)help.close();});
renderSound();
function leafBadge(n){
  if(n===4)return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="m12 2.4 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/></svg>';
  const unit='<path d="M2 12C.7 5.6 6.3 3 11.8 3.2c.5 6.2-2.8 10.4-8.5 9.8" fill="currentColor"/><path d="m2 14 7.5-8" stroke="#fffef1" stroke-width=".85" fill="none"/>';
  const places=n===1?[[5,2,1.15]]:n===2?[[0,5,.88],[10,0,1.1]]:[[0,6,.8],[7,0,.9],[14,7,.8]];
  return '<svg viewBox="0 0 26 20" aria-hidden="true">'+places.map(([x,y,k])=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+unit+'</g>').join('')+'</svg>';
}
