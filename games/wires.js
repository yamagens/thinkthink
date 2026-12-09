const WIRE_PUZZLES = bank.wires;

window.WireGame = (() => {
  const el = suffix => document.getElementById('wire'+suffix);
  const board = el('Board'), drawing = el('Drawing'), cells = el('Cells');
  const levels = [[], ...[1,2,3,4].map(n=>WIRE_PUZZLES.filter(p=>p.level===n))];
  const byId = new Map(WIRE_PUZZLES.map(p=>[p.id,p]));
  const names = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
  const symbols = [
    {name:'ほし',ink:'#1572d3',base:'#e3f4ff',glyph:'M0-14 4-5 14-4 7 3 9 13 0 8-9 13-7 3-14-4-4-5Z'},
    {name:'ハート',ink:'#dd3869',base:'#ffebf1',glyph:'M0 12C-7 7-15 1-14-6c1-8 10-10 14-3 4-7 13-5 14 3C15 1 7 7 0 12Z'},
    {name:'はっぱ',ink:'#008979',base:'#ddfbf2',glyph:'M-12 10C-17-2-9-15 13-13c2 19-7 28-20 23L6-6Z'},
    {name:'かみなり',ink:'#8643ce',base:'#f2e8ff',glyph:'M0-15H13L6-4h8L-7 16l5-13h-11Z'},
    {name:'しずく',ink:'#b6580c',base:'#fff0dc',glyph:'M0-16C-2-11-13-3-13 5a13 13 0 0 0 26 0C13-3 2-11 0-16Z'}
  ];
  const helpHTML='<ol><li>おなじ しるしの ふたつを さがそう。</li><li>しるしから ゆびを すべらせて、たて・よこに せんを ひこう。となりの マスを ひとつずつ タップしても いいよ。</li><li>かべや ほかの せんを よけて、ぜんぶの くみを つなごう。</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>両端のどちらからでも線を引けます。途中で指を離したら、線の先に触れて続けます。引いた線の途中に触れると、その位置まで戻れます。「ひとつ もどる」で直前の操作を取り消せます。すべての組がつながれば正解です。空いているマスがあっても構いません。「こたえを みる」でつなぎ方の一例を表示し、その問題を復習に登録します。</p></div>';
  const key='komorebi-post.wires.v1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
  const known=list=>new Set(Array.isArray(list)?list.filter(id=>byId.has(id)):[]);
  const good=known(saved.good),missed=known(saved.missed);
  const last=saved.last && typeof saved.last==='object' ? saved.last : {};
  let level=[1,2,3,4].includes(saved.level)?saved.level:1;
  let p, paths=[], active=-1, state='playing', history=[], review=false;
  let walls,blocked,endpoints,buttons=[],gesture=null,focusedCell=0,message='';
  const unit=80;
  const edge=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
  const row=c=>Math.floor(c/p.cols), col=c=>c%p.cols;
  const adjacent=(a,b)=>Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))===1;
  const cellName=c=>(row(c)+1)+'だんめ、ひだりから '+(col(c)+1)+'ばんめ';
  const center=c=>[(col(c)+.5)*unit,(row(c)+.5)*unit];
  const copy=list=>list.map(path=>path.slice());
  function save(){
    if(!p)return;
    try{localStorage.setItem(key,JSON.stringify({level,last,good:[...good],missed:[...missed],attempt:{id:p.id,paths,active,state}}));}catch{}
  }
  function lastInLevel(){const v=byId.get(last[level]);return v?.level===level?v:levels[level][0];}
  function pending(){return levels[level].filter(v=>missed.has(v.id));}
  function complete(path,pair){
    return path.length>1 && ((path[0]===pair.start && path.at(-1)===pair.goal)||(path[0]===pair.goal && path.at(-1)===pair.start));
  }
  function validSaved(list){
    if(!Array.isArray(list)||list.length!==p.pairs.length)return false;
    const used=new Set();
    return list.every((line,i)=>{
      if(!Array.isArray(line))return false;
      if(!line.length)return true;
      if(endpoints.get(line[0])!==i)return false;
      return line.every((c,j)=>{
        if(!Number.isInteger(c)||c<0||c>=p.cols*p.rows||blocked.has(c)||used.has(c))return false;
        if(j && (!adjacent(line[j-1],c)||walls.has(edge(line[j-1],c))))return false;
        if(j && endpoints.has(c) && (endpoints.get(c)!==i || j!==line.length-1))return false;
        used.add(c);return true;
      });
    });
  }
  function questions(L) {return levels[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>good.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);review=false;level=L;start(list[N-1]);};
function start(value,attempt){
    report(value.level,questions(value.level).indexOf(value)+1);
    stopGesture();p=value;level=p.level;last[level]=p.id;
    blocked=new Set(p.blocked||[]);walls=new Set(p.walls.map(([a,b])=>edge(a,b)));
    endpoints=new Map();p.pairs.forEach((pair,i)=>{endpoints.set(pair.start,i);endpoints.set(pair.goal,i);});
    const restore=attempt?.id===p.id && validSaved(attempt.paths);
    paths=restore ? copy(attempt.paths) : p.pairs.map(()=>[]);
    const finished=paths.every((path,i)=>complete(path,p.pairs[i]));
    state=restore&&finished?(attempt.state==='example'?'example':'done'):'playing';
    active=restore && paths[attempt.active]?.length ? attempt.active : -1;
    history=[];message='';focusedCell=p.pairs[0].start;
    drawGrid();draw();drawMenu();save();
  }
  function remember(){
    history.push({paths:copy(paths),active});
    if(history.length>220)history.shift();
  }
  function drawGrid(){
    const w=p.cols*unit,h=p.rows*unit;
    drawing.setAttribute('viewBox','0 0 '+w+' '+h);
    board.style.setProperty('--wire-ratio',w/h);
    cells.style.setProperty('--rows',p.rows);cells.style.setProperty('--cols',p.cols);
    let lines='',wash='',dots='',bar='',shine='';
    for(let x=unit;x<w;x+=unit)lines+='M'+x+' 0v'+h;
    for(let y=unit;y<h;y+=unit)lines+='M0 '+y+'h'+w;
    for(let c=0;c<p.cols*p.rows;c++){
      const [x,y]=center(c);
      if(blocked.has(c))wash+='<rect x="'+(x-40)+'" y="'+(y-40)+'" width="80" height="80" fill="#4e7392"/><path d="m'+(x-12)+' '+(y+6)+' 15-15m-3 19 13-13" stroke="#90adc2" stroke-width="5" stroke-linecap="round"/>';
      else {if((col(c)+row(c))%2===0)wash+='<rect x="'+(x-40)+'" y="'+(y-40)+'" width="80" height="80" fill="#f3faff"/>';dots+='<circle cx="'+x+'" cy="'+y+'" r="2.8" fill="#bad2e1"/>';}
    }
    for(const [a,b] of p.walls){
      const [x1,y1]=center(a),[x2,y2]=center(b),x=(x1+x2)/2,y=(y1+y2)/2;
      if(y1===y2){bar+='M'+x+' '+(y-39)+'v78';shine+='M'+x+' '+(y-33)+'v65';}
      else{bar+='M'+(x-39)+' '+y+'h78';shine+='M'+(x-33)+' '+y+'h65';}
    }
    el('Floor').innerHTML=wash+'<path d="'+lines+'" fill="none" stroke="#c8deea" stroke-width="2"/>'+dots+'<path d="'+bar+'" fill="none" stroke="#314f70" stroke-width="9" stroke-linecap="round"/><path d="'+shine+'" fill="none" stroke="#68839b" stroke-width="2" stroke-linecap="round"/>';
    cells.replaceChildren();buttons=[];
    for(let c=0;c<p.cols*p.rows;c++){
      const b=document.createElement('button');b.type='button';b.className='wire-cell';b.dataset.wireCell=c;
      b.tabIndex=c===focusedCell?0:-1;cells.append(b);buttons.push(b);
    }
  }
  function badge(c,i,goal){
    const s=symbols[i],[x,y]=center(c),done=complete(paths[i],p.pairs[i]);
    const form=goal?'<rect x="-24" y="-24" width="48" height="48" rx="12"': '<circle cx="0" cy="0" r="24"';
    return '<g transform="translate('+x+' '+y+')">'+form+' fill="'+s.ink+'" stroke="white" stroke-width="4"/><path d="'+s.glyph+'" fill="white"/>'+(done?'<g transform="translate(18 -18)"><circle r="9" fill="white" stroke="'+s.ink+'" stroke-width="2"/><path d="m-4 0 3 3 5-6" fill="none" stroke="'+s.ink+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>':'')+'</g>';
  }
  function draw(){
    let tracks='',marks='',n=0;
    const owners=new Map();
    paths.forEach((line,i)=>{
      const s=symbols[i],pair=p.pairs[i];
      for(const c of line)owners.set(c,i);
      if(complete(line,pair))n++;
      if(line.length>1){
        const pts=line.map(c=>center(c).join(',')).join(' ');
        tracks+='<polyline points="'+pts+'" fill="none" stroke="white" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="'+s.ink+'" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      if(line.length && state==='playing' && !complete(line,pair) && active===i){
        const [x,y]=center(line.at(-1));tracks+='<circle cx="'+x+'" cy="'+y+'" r="30" fill="'+s.base+'" stroke="'+s.ink+'" stroke-width="2.5" stroke-dasharray="4 4"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+s.ink+'"/>';
      }else if(line.length>1&&!complete(line,pair)){
        const [x,y]=center(line.at(-1));tracks+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+s.ink+'"/>';
      }
      marks+=badge(pair.start,i,false)+badge(pair.goal,i,true);
    });
    el('Tracks').innerHTML=tracks;el('Marks').innerHTML=marks;
    buttons.forEach((b,c)=>{
      const item=endpoints.has(c)?symbols[endpoints.get(c)].name+'の しるし':owners.has(c)?symbols[owners.get(c)].name+'の せん':blocked.has(c)?'とおれない マス':'あきマス';
      b.setAttribute('aria-label',cellName(c)+'、'+item);
    });
    const total=p.pairs.length;
    el('Count').textContent=n+' / '+total+' ほん';
    let note=message || (active<0?'すきな しるしから、ゆびで せんを ひこう。':complete(paths[active],p.pairs[active])?'つながった！ つぎの くみを えらぼう。':symbols[active].name+'の せんを つなごう。');
    if(state==='done')note='せいかい！ '+total+'ほん とも つながったよ。';
    if(state==='example')note='こんな つなぎかたが あるよ。「もういちど」で やってみよう。';
    if(el('Notice').textContent!==note)el('Notice').textContent=note;
    el('Notice').className='notice'+(state==='done'?' good':'');
    el('Undo').hidden=state!=='playing';el('Undo').disabled=!history.length;
    el('Reset').disabled=state==='playing' && !paths.some(line=>line.length);
    el('ResetLabel').textContent=state==='playing'?'はじめから':'もういちど';
    el('Reveal').hidden=state!=='playing';el('Next').hidden=state==='playing';
    el('Next').textContent=review?(pending().length?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
  }
  function drawMenu(){
    const list=levels[level];el('Score').textContent=list.filter(v=>good.has(v.id)).length+' / '+list.length;
    el('Number').textContent='もんだい '+(list.indexOf(p)+1)+' / '+list.length;
    el('LevelLabel').textContent=(review?'ふくしゅう · ':'')+names[level];
    el('Levels').innerHTML=names.slice(1).map((label,i)=>'<button type="button" class="level" data-wire-level="'+(i+1)+'" aria-pressed="'+(i+1===level)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+label+'<span class="lvl-check" aria-hidden="true">'+(i+1===level?'✓':'')+'</span></button>').join('');
    showQuestionRange(el('Picks'),list,p.id,(visible,first)=>{
    el('Picks').replaceChildren();
    visible.forEach((v,withinPage)=>{
      const i=first+withinPage;
      const mark=missed.has(v.id)?'review':good.has(v.id)?'good':'';
      const b=document.createElement('button');b.type='button';b.className='pick';b.dataset.wireId=v.id;b.dataset.mark=mark;b.setAttribute('aria-pressed',String(v===p));b.setAttribute('aria-label',(i+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':''));
      b.innerHTML=(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':'')+'</span>';el('Picks').append(b);
    });
    });
    el('Review').disabled=!review&&!pending().length;el('Review').setAttribute('aria-pressed',String(review));el('ReviewCount').textContent=pending().length;el('ReviewLabel').textContent=review?'ふくしゅうを おわる':'ふくしゅう';
  }
  function step(c){
    if(active<0||state!=='playing')return false;
    const line=paths[active],tip=line.at(-1);
    if(!adjacent(tip,c))return false;
    if(walls.has(edge(tip,c))||blocked.has(c)){message='かべは とおれないよ。';return false;}
    if(c===line.at(-2)){
      remember();line.pop();message='';return true;
    }
    if(complete(line,p.pairs[active]))return false;
    if(line.includes(c)||paths.some((other,i)=>i!==active && other.includes(c))||(endpoints.has(c)&&endpoints.get(c)!==active)){message='そこは とおれないよ。べつの みちを さがそう。';return false;}
    remember();line.push(c);message='';
    if(complete(line,p.pairs[active])){
      if(paths.every((v,i)=>complete(v,p.pairs[i]))){
        state='done';good.add(p.id);grade(true);missed.delete(p.id);tone([523,659,784]);drawMenu();save();
      }else tone([570,720]);
    }
    return true;
  }
  function begin(c){
    if(state!=='playing')return false;
    message='';
    const old=active,owner=paths.findIndex(line=>line.includes(c));
    if(old>=0 && paths[old].length && adjacent(paths[old].at(-1),c) && (endpoints.get(c)??old)===old && (owner<0||owner===old)){
      if(step(c))return true;
      if(walls.has(edge(paths[old].at(-1),c))||blocked.has(c))return false;
    }
    if(owner>=0){
      const line=paths[owner],idx=line.indexOf(c);message='';
      if(idx<line.length-1){remember();paths[owner]=line.slice(0,idx+1);}
      active=owner;
      return true;
    }
    const pair=endpoints.get(c);
    if(pair!==undefined){
      remember();active=pair;paths[pair]=[c];message='';return true;
    }
    if(!message)message=blocked.has(c)?'そこは とおれないよ。':'しるしか、せんの さきから はじめよう。';
    return false;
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
      if(Math.abs(tx-ty)<1e-8){message='かどは、たて・よこに まがろう。';return false;}
      if(tx<ty){x+=sx;tx+=strideX;}else{y+=sy;ty+=strideY;}
      if(!step(y*p.cols+x))return false;
      if(state==='done')return true;
    }
    return true;
  }
  function moveSample(e){
    if(state!=='playing')return false;
    const previousTip=paths[active]?.at(-1),previousMessage=message,pos=position(e);
    if(!pos){gesture.paused=true;gesture.pos=null;return false;}
    if(gesture.paused){
      if(paths[active]?.at(-1)===pos.c){gesture.paused=false;message='';}
    }else if(gesture.pos && !traverse(gesture.pos,pos))gesture.paused=true;
    gesture.pos=pos;
    return previousTip!==paths[active]?.at(-1)||previousMessage!==message;
  }
  function stopGesture(){
    if(!gesture)return;
    const id=gesture.id;gesture=null;
    if(board.hasPointerCapture?.(id))board.releasePointerCapture(id);
  }
  board.addEventListener('pointerdown',e=>{
    if(state!=='playing'||gesture||e.button!==0||e.isPrimary===false)return;
    const pos=position(e);if(!pos)return;e.preventDefault();
    const ok=begin(pos.c);draw();save();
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
    const b=e.target.closest('[data-wire-cell]');
    if(!b || e.detail!==0 || state!=='playing')return;
    begin(Number(b.dataset.wireCell));draw();save();
  });
  cells.addEventListener('keydown',e=>{
    const b=e.target.closest('[data-wire-cell]');if(!b)return;
    const dir={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    if(!dir)return;e.preventDefault();
    const c=Number(b.dataset.wireCell),y=row(c)+dir[0],x=col(c)+dir[1];
    if(y<0||x<0||y>=p.rows||x>=p.cols)return;
    buttons[focusedCell].tabIndex=-1;focusedCell=y*p.cols+x;buttons[focusedCell].tabIndex=0;buttons[focusedCell].focus();
  });
  el('Undo').addEventListener('click',()=>{
    if(state!=='playing'||!history.length)return;
    stopGesture();const s=history.pop();paths=s.paths;active=s.active;message='';draw();save();
  });
  el('Reset').addEventListener('click',()=>start(p));
  el('Reveal').addEventListener('click',()=>{
    if(state!=='playing')return;stopGesture();paths=copy(p.solution);active=-1;history=[];missed.add(p.id);grade(false);state='example';draw();drawMenu();save();
  });
  el('Next').addEventListener('click',()=>{
    if(state==='playing')return;
    const list=levels[level],i=list.indexOf(p);
    if(review){const left=pending();if(left.length){start(left.find(q=>list.indexOf(q)>i)||left[0]);return;}review=false;}
    start(list[(i+1)%list.length]);
  });
  el('Levels').addEventListener('click',e=>{
    const n=Number(e.target.closest('[data-wire-level]')?.dataset.wireLevel);
    if(!levels[n]?.length||level===n)return;level=n;review=false;start(lastInLevel());
    if(e.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',e=>{
    const q=byId.get(e.target.closest('[data-wire-id]')?.dataset.wireId);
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
