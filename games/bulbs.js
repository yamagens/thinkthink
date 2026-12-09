const BULB_PUZZLES = bank.bulbs;

window.BulbsGame = (() => {
  const el = id => document.getElementById('bulbs'+id);
  const board = el('Board'), cells = el('Cells');
  const names = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
  const levels = names.map((_,i)=>BULB_PUZZLES.filter(p=>p.level===i));
  const byId = new Map(BULB_PUZZLES.map(p=>[p.id,p]));
  const helpHTML = '<ol><li>でんちから はじめよう。となりの でんきゅうへ、たて・よこに ゆびを すべらせてね。ひとつずつ タップしても いいよ。</li><li>すうじの でんきゅうは、1、2、3の じゅんばん。すうじの ない でんきゅうも とおれるよ。</li><li>ぜんぶの でんきゅうを 1かいずつ とおると、せいかい！</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>点線はコードを引ける道です。最後の電球は自由に選べます。指を離しても、コードの先から続きを描けます。ひとつ前の電球まで指を戻すと、最後の1手を取り消せます。「こたえを みる」は解き方の一例を示し、その問題を復習に登録します。</p></div>';
  const key='komorebi-post.bulbs.v1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
  const known=list=>new Set(Array.isArray(list)?list.filter(id=>byId.has(id)):[]);
  const good=known(saved.good),missed=known(saved.missed);
  const last=saved.last && typeof saved.last==='object' ? saved.last : {};
  let level=[1,2,3,4].includes(saved.level)?saved.level:1;
  let p,allowed,checkpoints,path,state,buttons=[],gesture=null,focus=0,message='',review=false;
  const row=c=>Math.floor(c/p.cols),col=c=>c%p.cols;
  const adjacent=(a,b)=>Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))===1;
  const center=c=>[(col(c)+.5)*80,(row(c)+.5)*80];
  function save(){
    if(!p)return;
    try{localStorage.setItem(key,JSON.stringify({level,last,good:[...good],missed:[...missed],attempt:{id:p.id,path,state}}));}catch{}
  }
  const pending=()=>levels[level].filter(v=>missed.has(v.id));
  function lastInLevel(){const q=byId.get(last[level]);return q?.level===level?q:levels[level][0];}
  function valid(list){
    if(!Array.isArray(list)||list[0]!==p.solution[0]||new Set(list).size!==list.length)return false;
    let next=1;
    return list.every((c,i)=>{
      if(!allowed.has(c)||i&&!adjacent(c,list[i-1]))return false;
      return !checkpoints.has(c)||checkpoints.get(c)===next++;
    });
  }
  function questions(L) {return levels[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>good.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);review=false;level=L;start(list[N-1]);};
function start(q,attempt){
    report(q.level,questions(q.level).indexOf(q)+1);
    stopGesture();p=q;level=q.level;last[level]=q.id;
    allowed=new Set(p.solution);checkpoints=new Map(p.marks.map((c,i)=>[c,i+1]));
    path=attempt?.id===q.id && valid(attempt.path)?attempt.path.slice():[p.solution[0]];
    state=path.length===allowed.size?(attempt?.state==='example'?'example':'done'):'playing';
    message='';focus=path.at(-1);
    buildBoard();draw();drawMenu();save();
  }
  function buildBoard(){
    const w=p.cols*80,h=p.rows*80;
    board.style.setProperty('--bulbs-ratio',w/h);
    el('Drawing').setAttribute('viewBox','0 0 '+w+' '+h);
    cells.style.setProperty('--rows',p.rows);cells.style.setProperty('--cols',p.cols);
    let edges='',plates='';
    for(const c of allowed){
      const [x,y]=center(c);
      plates+='<rect x="'+(x-38)+'" y="'+(y-38)+'" width="76" height="76" rx="15" fill="#fafdff" stroke="#c4e0ec" stroke-width="1.4"/>';
      for(const d of [c+1,c+p.cols]){
        if(allowed.has(d)&&adjacent(c,d)){
          const [x2,y2]=center(d);edges+='M'+x+' '+y+'L'+x2+' '+y2;
        }
      }
    }
    el('Floor').innerHTML=plates+'<path d="'+edges+'" fill="none" stroke="#8daabb" stroke-width="4" stroke-dasharray="2.5 7" stroke-linecap="round"/>';
    cells.replaceChildren();buttons=Array(p.cols*p.rows);
    for(let c=0;c<p.cols*p.rows;c++){
      if(!allowed.has(c))continue;
      const b=document.createElement('button');
      b.type='button';b.className='bulbs-cell';b.dataset.bulbsCell=c;
      b.tabIndex=c===focus?0:-1;b.style.gridRow=String(row(c)+1);b.style.gridColumn=String(col(c)+1);
      cells.append(b);buttons[c]=b;
    }
  }
  function battery(){
    return '<rect x="-24" y="-15" width="45" height="31" rx="7" fill="#0c717d" stroke="#14465d" stroke-width="2.7"/><path d="M20-7h4q3 0 3 3v8q0 3-3 3h-4z" fill="#75a3b4" stroke="#14465d" stroke-width="2"/><path d="M-18-10v20" stroke="#84ead5" stroke-width="3" stroke-linecap="round"/><path d="M0-11h9L3-2h7L-3 12l2-10h-7z" fill="#fff397"/>';
  }
  function bulb(lit,num){
    const rim=lit?'#aa5e24':num?'#544090':'#426781';
    const glass=lit?'#ffe460':num?'#ece9ff':'#e5f5ff';
    const outline='<path d="M-8 10C-8 5-16 2-16-8a16 16 0 0 1 32 0C16 2 8 5 8 10Z" fill="'+glass+'" stroke="'+rim+'" stroke-width="2.5" stroke-linejoin="round"/>';
    const cap='<path d="M-7 10h14v6q-7 6-14 0z" fill="'+(lit?'#f99842':'#7795a9')+'" stroke="'+rim+'" stroke-width="2"/><path d="M-6 14H6" stroke="white" stroke-width="1.6"/>';
    const rays=lit?'<path d="m0-31 0 3m-23 5 3 3m-11 12h4m47-12 3-3m4 15h4" fill="none" stroke="#f0a42b" stroke-width="2.7" stroke-linecap="round"/>':'';
    const face=num?'<text y="1" text-anchor="middle" font-size="21" font-weight="850" fill="'+(lit?'#694012':'#423276')+'">'+num+'</text>':'<path d="m-7-7 5 5 3-4 3 3 3-5" fill="none" stroke="'+rim+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    return rays+outline+face+cap;
  }
  function draw(){
    const seen=new Set(path),tip=path.at(-1),pts=path.map(c=>center(c).join(',')).join(' ');
    const next=p.marks.findIndex(c=>!seen.has(c))+1;
    el('Tracks').innerHTML=path.length<2?'':'<polyline points="'+pts+'" fill="none" stroke="white" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+pts+'" fill="none" stroke="#ec6340" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>';
    let marks='';
    for(const c of allowed){
      const [x,y]=center(c),source=c===p.solution[0],lit=seen.has(c);
      let ring=c===tip && state==='playing'?'<circle r="31" fill="none" stroke="#138c9b" stroke-width="2.2" stroke-dasharray="4 4"/>':'';
      marks+='<g transform="translate('+x+' '+y+')">'+ring+(source?battery():bulb(lit,checkpoints.get(c)))+'</g>';
      buttons[c].setAttribute('aria-label',(row(c)+1)+'だんめ、ひだりから '+(col(c)+1)+'ばんめ、'+(source?'でんち':(checkpoints.has(c)?checkpoints.get(c)+'ばんの ':'')+'でんきゅう、'+(lit?'てんとう':'まだ')));
    }
    el('Marks').innerHTML=marks;
    el('Count').textContent=(path.length-1)+' / '+(allowed.size-1)+' こ';
    let note=message;
    if(!note)note=path.length===1?'でんちから はじめよう。': 'せんの さきから つづけよう。';
    if(!message && next)note+=' つぎの すうじは '+next+'。';
    if(state==='playing'&&!message&&path.length>1&&!Array.from(allowed).some(c=>adjacent(tip,c)&&!seen.has(c)&&(!checkpoints.has(c)||checkpoints.get(c)===next)))note='いきどまりだね。「ひとつ もどる」で みちを かえよう。';
    if(state==='done')note='せいかい！ ぜんぶの でんきゅうが ついたよ。';
    if(state==='example')note='こんな つなぎかたが あるよ。「もういちど」で やってみよう。';
    if(el('Notice').textContent!==note)el('Notice').textContent=note;
    el('Notice').className='notice'+(state==='done'?' good':'');
    el('Undo').hidden=state!=='playing';el('Undo').disabled=path.length<=1;
    el('Reset').disabled=state==='playing'&&path.length<=1;
    el('ResetLabel').textContent=state==='playing'?'はじめから':'もういちど';
    el('Reveal').hidden=state!=='playing';el('Next').hidden=state==='playing';
    el('Next').textContent=review?(pending().length?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
  }
  function step(c){
    if(state!=='playing')return false;
    const tip=path.at(-1);
    if(c===tip){message='';return true;}
    if(!allowed.has(c)||!adjacent(c,tip)){message='たて・よこに つながる でんきゅうを えらぼう。';return false;}
    if(c===path.at(-2)){path.pop();message='';return true;}
    if(path.includes(c)){message='いちど とおった でんきゅうだよ。';return false;}
    const next=p.marks.find(d=>!path.includes(d));
    if(checkpoints.has(c)&&c!==next){message='すうじは '+checkpoints.get(next)+'が さきだよ。';return false;}
    path.push(c);message='';
    if(path.length===allowed.size){
      state='done';good.add(p.id);grade(true);missed.delete(p.id);tone([523,659,784]);drawMenu();save();
    }
    return true;
  }
  function drawMenu(){
    const list=levels[level];el('Score').textContent=list.filter(v=>good.has(v.id)).length+' / '+list.length;
    el('Number').textContent='もんだい '+(list.indexOf(p)+1)+' / '+list.length;
    el('LevelLabel').textContent=(review?'ふくしゅう · ':'')+names[level];
    el('Levels').innerHTML=names.slice(1).map((label,i)=>'<button type="button" class="level" data-bulbs-level="'+(i+1)+'" aria-pressed="'+(i+1===level)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+label+'<span class="lvl-check" aria-hidden="true">'+(i+1===level?'✓':'')+'</span></button>').join('');
    showQuestionRange(el('Picks'),list,p.id,(visible,first)=>{
    el('Picks').replaceChildren();
    visible.forEach((v,withinPage)=>{
      const i=first+withinPage;
      const mark=missed.has(v.id)?'review':good.has(v.id)?'good':'';
      const b=document.createElement('button');b.type='button';b.className='pick';b.dataset.bulbsId=v.id;b.dataset.mark=mark;b.setAttribute('aria-pressed',String(v===p));b.setAttribute('aria-label',(i+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':''));
      b.innerHTML=(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':'')+'</span>';el('Picks').append(b);
    });
    });
    el('Review').disabled=!review&&!pending().length;el('Review').setAttribute('aria-pressed',String(review));el('ReviewCount').textContent=pending().length;el('ReviewLabel').textContent=review?'ふくしゅうを おわる':'ふくしゅう';
  }
  function position(e){
    const b=cells.getBoundingClientRect();
    if(!b.width||!b.height)return null;
    const x=(e.clientX-b.left)*p.cols/b.width,y=(e.clientY-b.top)*p.rows/b.height;
    if(x<0||y<0||x>=p.cols||y>=p.rows)return null;
    return {x,y,c:Math.floor(y)*p.cols+Math.floor(x)};
  }
  // Walk across the grid boundaries actually crossed between successive finger samples.
  // An exact diagonal through a corner does not identify an orthogonal turn.
  function traverse(a,b){
    let x=Math.floor(a.x),y=Math.floor(a.y);
    const endX=Math.floor(b.x),endY=Math.floor(b.y),dx=b.x-a.x,dy=b.y-a.y;
    const sx=Math.sign(dx),sy=Math.sign(dy);
    const strideX=dx?1/Math.abs(dx):Infinity,strideY=dy?1/Math.abs(dy):Infinity;
    let tx=dx?((sx>0?x+1:x)-a.x)/dx:Infinity,ty=dy?((sy>0?y+1:y)-a.y)/dy:Infinity;
    while(x!==endX||y!==endY){
      if(x===endX)tx=Infinity;
      if(y===endY)ty=Infinity;
      if(Math.abs(tx-ty)<1e-8){message='ななめには つなげないよ。';return false;}
      if(tx<ty){x+=sx;tx+=strideX;}else{y+=sy;ty+=strideY;}
      if(!step(y*p.cols+x))return false;
      if(state==='done')return true;
    }
    return true;
  }
  function moveSample(e){
    if(state!=='playing')return false;
    const previousTip=path.at(-1),previousMessage=message,pos=position(e);
    if(!pos){gesture.paused=true;gesture.pos=null;return false;}
    if(gesture.paused){
      if(path.at(-1)===pos.c){gesture.paused=false;message='';}
    }else if(gesture.pos && !traverse(gesture.pos,pos))gesture.paused=true;
    gesture.pos=pos;
    return previousTip!==path.at(-1)||previousMessage!==message;
  }
  function stopGesture(){
    if(!gesture)return;
    const id=gesture.id;gesture=null;
    if(board.hasPointerCapture?.(id))board.releasePointerCapture(id);
  }
  board.addEventListener('pointerdown',e=>{
    if(state!=='playing'||gesture||e.button!==0||e.isPrimary===false)return;
    const pos=position(e);if(!pos)return;e.preventDefault();
    const ok=step(pos.c);draw();save();
    if(!ok || state!=='playing')return;
    gesture={id:e.pointerId,pos,paused:false};board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId ||state!=='playing')return;
    e.preventDefault();
    let changed=false;
    for(const v of e.getCoalescedEvents?.()||[])changed=moveSample(v)||changed;
    if(moveSample(e)||changed)draw();
  });
  board.addEventListener('pointerup',e=>{
    if(!gesture || gesture.id!==e.pointerId)return;
    if(state==='playing'){moveSample(e);draw();}
    stopGesture();save();
  });
  for(const evt of ['pointercancel','lostpointercapture'])board.addEventListener(evt,e=>{
    if(gesture?.id===e.pointerId){stopGesture();save();}
  });
  cells.addEventListener('click',e=>{
    const b=e.target.closest('[data-bulbs-cell]');
    if(!b || e.detail!==0 || state!=='playing')return;
    step(Number(b.dataset.bulbsCell));draw();save();
  });
  cells.addEventListener('keydown',e=>{
    const b=e.target.closest('[data-bulbs-cell]');if(!b)return;
    const dir={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    if(!dir)return;e.preventDefault();
    const c=Number(b.dataset.bulbsCell),y=row(c)+dir[0],x=col(c)+dir[1];
    if(y<0||x<0||y>=p.rows||x>=p.cols)return;
    if(!buttons[y*p.cols+x])return;buttons[focus].tabIndex=-1;focus=y*p.cols+x;buttons[focus].tabIndex=0;buttons[focus].focus();
  });

  el('Undo').addEventListener('click',()=>{
    if(state!=='playing'||path.length<=1)return;
    stopGesture();path.pop();message='';draw();save();
  });
  el('Reset').addEventListener('click',()=>start(p));
  el('Reveal').addEventListener('click',()=>{
    if(state!=='playing')return;
    stopGesture();path=p.solution.slice();missed.add(p.id);grade(false);state='example';message='';draw();drawMenu();save();
  });
  el('Next').addEventListener('click',()=>{
    if(state==='playing')return;
    const list=levels[level],i=list.indexOf(p);
    if(review){const left=pending();if(left.length){start(left.find(q=>list.indexOf(q)>i)||left[0]);return;}review=false;}
    start(list[(i+1)%list.length]);
  });
  el('Levels').addEventListener('click',e=>{
    const n=Number(e.target.closest('[data-bulbs-level]')?.dataset.bulbsLevel);
    if(!levels[n]?.length||level===n)return;level=n;review=false;start(lastInLevel());
    if(e.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',e=>{
    const q=byId.get(e.target.closest('[data-bulbs-id]')?.dataset.bulbsId);
    if(!q||q===p)return;review=false;start(q);
    if(e.detail===0)el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click',()=>{
    if(review){review=false;start(p);return;}const q=pending()[0];if(q){review=true;start(q);}
  });
  window.addEventListener('pagehide',save);
  function activate(){if(!p)start(lastInLevel(),saved.attempt);}
  return {activate,helpHTML};
})();
