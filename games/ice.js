const ICE_PUZZLES = bank.ice;

window.IceGame = (() => {
  const el = suffix => document.getElementById('ice'+suffix);
  const bank = ICE_PUZZLES, stages = [[], ...[1,2,3,4].map(n=>bank.filter(q=>q.level===n))];
  const find = new Map(bank.map(q=>[q.id,q]));
  const names = ['', 'やさしい','ふつう','むずかしい', 'たつじん'];
  const dirs = {U:[-1,0,'↑','うえ'], R:[0,1,'→','みぎ'], D:[1,0,'↓','した'], L:[0,-1,'←','ひだり']};
  const key = 'komorebi-post.ice.v1';
  const helpHTML = '<ol><li>やじるしか、ゆびで なぞって、すべる むきを えらぼう。</li><li>わかれみちでも、まえに こおりが あれば まっすぐ すべるよ。こおりの はしで とまったら、つぎの むきを えらぼう。</li><li>ピンクの はたの マスで とまったら、ゴール！</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>ゴールは旗のマスで停止したときです。通過しただけなら、その先の氷の端まで進みます。来た方向に戻ることもできます。「ひとつ もどる」で直前のすべりを取り消せます。「こたえを みる」を選ぶと、最短の手順を1手ずつ再生でき、その問題が復習に入ります。盤面に指を置いて上下左右になぞるほか、方向ボタンやキーボードの矢印でも進めます。</p></div>';
  let saved = {};
  try { saved=JSON.parse(localStorage.getItem(key))||{}; } catch {}
  const known = values => new Set(Array.isArray(values)?values.filter(id=>find.has(id)):[]);
  const good=known(saved.good),missed=known(saved.missed);
  const last=saved.last && typeof saved.last==='object' ? saved.last : {};
  let level=stages[saved.level]?.length ? Number(saved.level) : 1;
  let puzzle, cols, stops=[], route='', mode='playing', review=false, timer=null, gesture=null, message='';
  const padButtons=[...el('Pad').querySelectorAll('[data-ice-dir]')];
  const unit=60, margin=12;
  const center=c=>[margin+(c%cols+.5)*unit,margin+(Math.floor(c/cols)+.5)*unit];
  const pending=()=>stages[level].filter(q=>missed.has(q.id));
  function lastInLevel(){const q=find.get(last[level]);return q?.level===level?q:stages[level][0];}
  function save(){
    if(!puzzle)return;
    try{localStorage.setItem(key, JSON.stringify({level,last,good:[...good],missed:[...missed],attempt:{id:puzzle.id,route,mode}}));}catch{}
  }
  function destination(c,d) {
    const [dy,dx]=dirs[d];
    let y=Math.floor(c/cols),x=c%cols;
    while(puzzle.map[y+dy]?.[x+dx]==='.'){y+=dy;x+=dx;}
    return y*cols+x;
  }
  function place(c,ms=0){
    const [x,y]=center(c),style=el('Animal').style;
    style.transition=ms?'transform '+ms+'ms cubic-bezier(.22,.46,.22,1)':'none';
    style.transform='translate('+x+'px,'+y+'px)';
  }
  function cancel(){
    if(timer!==null){clearTimeout(timer);timer=null;}
    if(gesture!==null && el('Board').hasPointerCapture?.(gesture.id))el('Board').releasePointerCapture(gesture.id);
    gesture=null;
  }
  function pet() {
    const penguin=stages[level].indexOf(puzzle)%2===0;
    if(penguin) return '<ellipse cy="18" rx="18" ry="5" fill="#256681" opacity=".25"/><g stroke-linejoin="round"><path d="M-10-4Q-24-1-23 9q2 5 12-3m19-10q14 4 15 14-4 4-12-4" fill="#246284" stroke="#143b64" stroke-width="1.6"/><path d="M-7 14q-8 1-8 6 5 4 13 0m5-6q9 1 12 6-5 4-13 0" fill="#ff9860" stroke="#a74e30" stroke-width="1.4"/><path d="M-16 3q0-22 14-23 18-3 20 20 2 18-16 19-17-1-18-16z" fill="#20527b" stroke="#12395e" stroke-width="1.9"/><path d="M-11-4c-2-9 9-10 12-3 5-8 14-5 13 3 3 9 1 18-12 19-11 0-15-10-13-19z" fill="#f9fdff"/><g fill="#122e50"><circle cx="-5.2" cy="-6.2" r="1.9"/><circle cx="8" cy="-6.2" r="1.9"/></g><path d="m-2.5-2 9-.5-4.8 5z" fill="#ff942f" stroke="#c5642b" stroke-width=".9"/><path d="M-8 5q-4 1-5-1m22 1q4 1 5-1" stroke="#ff96ab" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
    return '<ellipse cy="15" rx="22" ry="5" fill="#256681" opacity=".25"/><g stroke-linecap="round" stroke-linejoin="round"><path d="M-10 0q-5-10-12-10-1 4 3 10-8-4-9-1 0 7 14 10" fill="#91d4e6" stroke="#326e88" stroke-width="1.6"/><path d="M-18 4q2-8 15-9 3-12 14-12 13 0 14 12 4 12-9 17-12 8-30 0-6-3-4-8z" fill="#dcf9fc" stroke="#31728a" stroke-width="1.9"/><path d="M-7 9q3 4 10 2-1 7-8 8-6-2-2-10z" fill="#9fd6e5" stroke="#428099" stroke-width="1.4"/><g fill="#173b54"><circle cx="6.3" cy="-5.2" r="2"/><circle cx="18.4" cy="-5.5" r="1.8"/><path d="M9.8-1q3.7-2.8 7-.7-1.3 3.6-3.2 3.7z"/></g><path d="M13.5 2q-1 4-3.5 2.5m3.5-2.5q1 3 3.5 1.5M5 1l-8-1m7.5 4-7 2m22-6 6-1m-5 4 5 1" fill="none" stroke="#47788c" stroke-width="1.2"/><path d="m-12 2 1 0m4-2 1 0m-2 5 1 0" stroke="#83b9cc" stroke-width="2"/></g>';
  }
  function drawMap() {
    const width=puzzle.map[0].length*unit+margin*2,height=puzzle.map.length*unit+margin*2;
    el('Map').setAttribute('viewBox','0 0 '+width+' '+height);
    el('Board').style.setProperty('--ice-ratio',width/height);
    let ice='',joints='',shore='',shines='';
    for(let y=0;y<puzzle.map.length;y++){
      for(let x=0;x<cols;x++){
        if(puzzle.map[y][x]!=='.')continue;
        const X=margin+x*unit,Y=margin+y*unit;
        ice+='<rect x="'+X+'" y="'+Y+'" width="60.3" height="60.3" fill="'+(['#e2fbff','#edfdff','#d9f7ff'][(x+y*2)%3])+'"/>';
        if(puzzle.map[y-1]?.[x]!=='.')shore+='M'+X+' '+Y+'h60'; else joints+='M'+X+' '+Y+'h60';
        if(puzzle.map[y]?.[x-1]!=='.')shore+='M'+X+' '+Y+'v60'; else joints+='M'+X+' '+Y+'v60';
        if(puzzle.map[y+1]?.[x]!=='.')shore+='M'+X+' '+(Y+60)+'h60';
        if(puzzle.map[y]?.[x+1]!=='.')shore+='M'+(X+60)+' '+Y+'v60';
        if((x+y)%3===0)shines+='M'+(X+10)+' '+(Y+16)+'l8-6m-5 12 5-4';
      }
    }
    el('Ground').innerHTML='<rect width="100%" height="100%" fill="url(#iceSea)"/><rect width="100%" height="100%" fill="url(#iceRipples)"/><path d="'+shore+'" fill="none" stroke="#205d98" stroke-width="6.5" transform="translate(0 3)" stroke-linejoin="round"/>'+ice+'<path d="'+joints+'" fill="none" stroke="#aedce8" stroke-width="1.2"/><path d="'+shore+'" fill="none" stroke="#78c8dd" stroke-width="2.2" stroke-linecap="round"/><path d="'+shines+'" fill="none" stroke="#a0d9e8" stroke-width="2" stroke-linecap="round"/>';
    const [gx,gy]=center(puzzle.goal);
    el('Flag').innerHTML='<g transform="translate('+gx+' '+gy+')"><rect x="-24" y="-24" width="48" height="48" rx="9" fill="#ffe8ee" stroke="#d52e63" stroke-width="2" stroke-dasharray="4 3"/><ellipse cx="1" cy="14" rx="13" ry="3.5" fill="#e7a0b9"/><path d="M-5 12v-31" stroke="#4e3d63" stroke-width="3.5" stroke-linecap="round"/><path d="M-3-18q7-4 14 0l8 0-5 6 4 4q-5 2-11-1-5-2-10 0z" fill="#f3336f" stroke="#b82858" stroke-width="1.5"/><circle cx="-5" cy="-19" r="2.6" fill="white" stroke="#4e3d63" stroke-width="1.4"/></g>';
    el('Animal').innerHTML=pet();
  }
  function trace(a,b){
    if(a===undefined){el('Trace').innerHTML='';return;}
    const from=center(a),to=center(b);
    el('Trace').innerHTML='<path d="M'+from.join(' ')+'L'+to.join(' ')+'" fill="none" stroke="#139abd" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round" opacity=".75"/>';
  }
  function menu(){
    const list=stages[level];
    el('LevelLabel').textContent=(review?'ふくしゅう · ':'')+names[level];
    el('Number').textContent='もんだい '+(list.indexOf(puzzle)+1)+' / '+list.length;
    el('Score').textContent=list.filter(v=>good.has(v.id)).length+' / '+list.length;
    el('Levels').innerHTML=names.slice(1).map((n,i)=>'<button type="button" data-ice-level="'+(i+1)+'" class="level" aria-pressed="'+(i+1===level)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+n+'<span class="lvl-check" aria-hidden="true">'+(i+1===level?'✓':'')+'</span></button>').join('');
    showQuestionRange(el('Picks'),list,puzzle.id,(visible,first)=>{
    el('Picks').innerHTML=visible.map((v,withinPage)=>{
      const i=first+withinPage;
      const mark=missed.has(v.id)?'review':good.has(v.id)?'good':'';
      return '<button type="button" class="pick" data-ice-id="'+v.id+'" data-mark="'+mark+'" aria-pressed="'+(v===puzzle)+'" aria-label="'+(i+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':'')+'">'+(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':'')+'</span></button>';
    }).join('');
    });
    el('Review').disabled=!review&&!pending().length;el('Review').setAttribute('aria-pressed',String(review));
    el('ReviewCount').textContent=pending().length;el('ReviewLabel').textContent=review?'ふくしゅうを おわる':'ふくしゅう';
  }
  function controls(){
    const showing=mode==='example',playing=mode==='playing',busy=timer!==null;
    const pos=stops.at(-1),done=mode==='done';
    el('Count').textContent=route.length+' かい すべったよ';
    let note=message||(route.length?'とまったよ。つぎは どっち？':'すべる むきを えらぼう。');
    if(showing)note=pos===puzzle.goal?'はたで とまれたね！':'「ひとつ すべる」で、みちを たどろう。';
    if(done)note='せいかい！ はたの ところで とまれたね。';
    if(busy)note='すべっているよ。';
    if(el('Notice').textContent!==note)el('Notice').textContent=note;
    el('Notice').className='notice'+(done?' good':'');
    el('Map').setAttribute('aria-label','どうぶつは うえから '+(Math.floor(pos/cols)+1)+'、ひだりから '+(pos%cols+1)+'。はたは うえから '+(Math.floor(puzzle.goal/cols)+1)+'、ひだりから '+(puzzle.goal%cols+1)+'。');
    for(const b of padButtons)b.disabled=busy||!playing||destination(pos,b.dataset.iceDir)===pos;
    el('Undo').hidden=!playing;el('Undo').disabled=busy||!route;
    el('Reset').disabled=playing&&!route&&!busy;el('ResetLabel').textContent=playing?'はじめから':'もういちど';
    el('Reveal').hidden=!playing;el('ShowStep').hidden=!showing||pos===puzzle.goal;el('ShowStep').disabled=busy;
    el('Next').hidden=playing;el('Next').textContent=review?(pending().length?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
    el('Sequence').hidden=!showing;
    if(showing)el('Sequence').innerHTML=Array.from(puzzle.solution,(d,i)=>'<span'+(i===route.length?' aria-current="step"':'')+' aria-label="'+(i+1)+'かいめ '+dirs[d][3]+'">'+dirs[d][2]+'</span>').join('');
  }
  function questions(L) {return stages[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>good.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);review=false;level=L;start(list[N-1]);};
function start(q,attempt){
    report(q.level,questions(q.level).indexOf(q)+1);
    cancel();puzzle=q;level=q.level;cols=q.map[0].length;last[level]=q.id;
    mode='playing';message='';route='';stops=[q.start];
    if(attempt?.id===q.id&&typeof attempt.route==='string'){
      if(attempt.mode==='example'&&q.solution.startsWith(attempt.route))mode='example';
      for(const d of attempt.route){
        const from=stops.at(-1);
        if(!Object.hasOwn(dirs,d)||from===q.goal)break;
        const to=destination(from,d);if(to===from)break;
        stops.push(to);route+=d;
      }
      if(mode==='playing'&&stops.at(-1)===q.goal)mode='done';
    }
    drawMap();trace(stops.at(-2),stops.at(-1));place(stops.at(-1));menu();controls();save();
  }
  function slide(d,example=false) {
    if(!puzzle||timer!==null||mode!==(example?'example':'playing')||!Object.hasOwn(dirs,d))return;
    const from=stops.at(-1),to=destination(from,d);
    if(from===to){message='そこは うみだよ。ほかの むきを えらぼう。';controls();return;}
    const distance=Math.abs(Math.floor(from/cols)-Math.floor(to/cols))+Math.abs(from%cols-to%cols);
    const duration=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:Math.min(570,165+60*distance);
    trace(from,to);place(to,duration);message='';
    const arrive=()=>{
      timer=null;stops.push(to);route+=d;
      if(mode==='playing'&&to===puzzle.goal){
        mode='done';good.add(puzzle.id);grade(true);missed.delete(puzzle.id);
        if(!el('Screen').hidden)tone([523,659,784]);
        menu();
      }else if(mode==='playing'){
        const [x,y]=center(puzzle.goal),[a,b]=center(from),[c,e]=center(to);
        if((x===a&&a===c&&(y-b)*(y-e)<0)||(y===b&&b===e&&(x-a)*(x-c)<0))message='はたを とおりすぎたよ。どちらから すべろう？';
      }
      controls();save();
    };
    if(duration===0){arrive();return;}
    timer=setTimeout(arrive,duration);controls();
  }
  el('Pad').addEventListener('click',e=>{
    const b=e.target.closest('[data-ice-dir]');if(b&&!b.disabled)slide(b.dataset.iceDir);
  });
  window.addEventListener('keydown',e=>{
    const d={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];
    if(!d||el('Screen').hidden||!puzzle||mode!=='playing'||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();if(!e.repeat)slide(d);
  });
  const board=el('Board');
  board.addEventListener('pointerdown',e=>{
    if(mode!=='playing'||timer!==null||gesture||e.button!==0||e.isPrimary===false)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
    if(board.hasPointerCapture?.(e.pointerId))board.releasePointerCapture(e.pointerId);
    if(Math.max(Math.abs(dx),Math.abs(dy))<15)return;
    if(Math.abs(dx)>Math.abs(dy))slide(dx>0?'R':'L');else slide(dy>0?'D':'U');
  });
  for(const name of ['pointercancel','lostpointercapture'])board.addEventListener(name,e=>{if(gesture?.id===e.pointerId)gesture=null;});
  el('Undo').addEventListener('click',()=>{
    if(mode!=='playing'||timer!==null||!route)return;
    stops.pop();route=route.slice(0,-1);message='';place(stops.at(-1));trace(stops.at(-2),stops.at(-1));controls();save();
  });
  el('Reset').addEventListener('click',()=>start(puzzle));
  el('Reveal').addEventListener('click',()=>{
    if(mode!=='playing')return;
    missed.add(puzzle.id);grade(false);start(puzzle,{id:puzzle.id,mode:'example',route:''});
  });
  el('ShowStep').addEventListener('click',()=>{if(route.length<puzzle.solution.length)slide(puzzle.solution[route.length],true);});
  el('Next').addEventListener('click',()=>{
    if(mode==='playing')return;
    const list=stages[level],i=list.indexOf(puzzle);
    if(review){const left=pending();if(left.length){start(left.find(q=>list.indexOf(q)>i)||left[0]);return;}review=false;}
    start(list[(i+1)%list.length]);
  });
  el('Levels').addEventListener('click',e=>{
    const n=Number(e.target.closest('[data-ice-level]')?.dataset.iceLevel);
    if(!stages[n]?.length||level===n)return;level=n;review=false;start(lastInLevel());
    if(e.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',e=>{
    const q=find.get(e.target.closest('[data-ice-id]')?.dataset.iceId);
    if(!q||q===puzzle)return;review=false;start(q);
    if(e.detail===0)el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click',()=>{
    if(review){review=false;start(puzzle);return;}const q=pending()[0];if(q){review=true;start(q);}
  });
  window.addEventListener('pagehide',save);
  function activate(){if(!puzzle)start(lastInLevel(),saved.attempt);}
  return {activate,helpHTML};
})();
