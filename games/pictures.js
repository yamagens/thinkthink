
// Original artwork and verified picture-piece crops. The image is 240 square units;
// every option is drawn in a 100-square viewBox, clipped by its own viewport.
const PICTURE_PUZZLES = (function makePicturePuzzles(boards) {
  return boards.map(({background, art, options, ...puzzle}) => {
    const picture = '<rect width="240" height="240" fill="' + background + '"/>' + art;
    return {
      ...puzzle, art:picture,
      options:options.map(({id,m}) => ({
        id,
        art:'<svg x="0" y="0" width="100" height="100" viewBox="0 0 100 100" overflow="hidden"><rect width="100" height="100" fill="'+background+'"/><g transform="matrix('+m.join(' ')+')">'+picture+'</g></svg>'
      }))
    };
  });
})(bank.pictures);

// The parent artwork occupies 240 square units. Each option uses an exact grid crop;
// rotations and reflections are applied within that square viewport.
const PATTERN_PUZZLES = ((boards) => {
  const transforms = [[1,0,0,1,0,0],[-1,0,0,1,100,0],[1,0,0,-1,0,100],[-1,0,0,-1,100,100],[0,1,-1,0,100,0],[0,-1,1,0,0,100],[0,1,1,0,0,0],[0,-1,-1,0,100,100]];
  const adultNotes = {
    'mirror-x':'中央の縦の線で折ると左右の模様が重なります。空欄と同じ段で、反対側のマスを左右に返すと確かめられます。',
    'mirror-y':'中央の横の線で折ると上下の模様が重なります。空欄と同じ列で、反対側のマスを上下に返すと確かめられます。',
    turn:'絵全体を中心のまわりに半回転すると、元の模様と重なります。空欄の反対側にあるマスを半回転させると確かめられます。'
  };
  return boards.map(({options,module,parts,...record}) => {
    const board={...record,art:parts.join(module)};
    const step=Math.floor(board.size/2);
    const axis=board.rule==='repeat-x'?'横':'縦';
    board.adultExplanation=adultNotes[board.rule]||axis+'に'+step+'マスずらすと、同じ向きの模様が重なります。色と形の順番も手がかりになります。';
    const size=240/board.size;
    const pieces=options.map(({id,cell,op}) => {
      const x=cell%board.size*size,y=Math.floor(cell/board.size)*size;
      const tile='<svg width="100" height="100" viewBox="'+[x,y,size,size].join(' ')+'" overflow="hidden">'+board.art+'</svg>';
      return {id,art:'<g transform="matrix('+transforms[op].join(' ')+')">'+tile+'</g>'};
    });
    return {...board, options:pieces};
  });
})(bank.patterns);

const forestRules={
  'mirror-x':{angle:0,axis:'たての おりめ',guide:'M120 0V240',child:'たてに おると、みぎと ひだりが かさなるよ。',adult:'中央の縦線で折ると、左右の模様が重なります。空欄と同じ段の反対側を見てください。'},
  'mirror-y':{angle:90,axis:'よこの おりめ',guide:'M0 120H240',child:'よこに おると、うえと したが かさなるよ。',adult:'中央の横線で折ると、上下の模様が重なります。空欄と同じ列の反対側を見てください。'},
  diag:{angle:-45,axis:'ななめの おりめ',guide:'M0 0L240 240',child:'ひだりうえと みぎしたを むすぶ せんで おると、かさなるよ。',adult:'左上と右下を結ぶ対角線で折り返すと、両側の対応する模様が重なります。'},
  anti:{angle:45,axis:'ななめの おりめ',guide:'M0 240L240 0',child:'ひだりしたと みぎうえを むすぶ せんで おると、かさなるよ。',adult:'左下と右上を結ぶ対角線で折り返すと、両側の対応する模様が重なります。'},
  turn:{angle:0,axis:'まわす まんなか',child:'まんなかを おさえて、はんぶん まわすと かさなるよ。',adult:'盤面の中心を軸に平面上で180度回すと、反対側のマスの模様が重なります。'}
};
function forestGuide(rule){
  const info=forestRules[rule];
  if(rule==='turn')return '<g fill="none" stroke="#5423ae" stroke-linecap="round" stroke-width="2.5"><circle cx="120" cy="120" r="4" fill="#5423ae" stroke="white"/><path d="M101 120a19 19 0 0 1 38 0l-4-4m4 4 3-5" stroke="white" stroke-width="5"/><path d="M101 120a19 19 0 0 1 38 0l-4-4m4 4 3-5"/></g>';
  return '<path d="'+info.guide+'" stroke="white" stroke-width="3.6"/><path d="'+info.guide+'" stroke="#6523b9" stroke-width="1.7" stroke-dasharray="5 3"/>';
}
{
  const subjects=PICTURE_PUZZLES.map(p=>[p.name,p.art.replace(/^<rect[^>]+\/>/,''),p.art.match(/^<rect[^>]*fill="(#[a-f0-9]{6})"/i)[1]]).concat(bank.subjects);
  const motifs=bank.motifs, colors=[["#f7fdff","#087d99","#ff704f","#ffbe36","#21b78c","#405caa"],["#f6fcff","#8155bc","#ff8055","#ffbd34","#29acaa","#3e4d85"],["#feffff","#327bd0","#e95783","#b0dd4a","#16b9b0","#24445c"],["#fff9ff","#a254b7","#e36169","#3dbd9d","#ffc83c","#513f71"],["#f1fcff","#127d97","#fd8854","#62cf98","#a581e7","#273c63"],["#f6fcff","#396bad","#e45384","#f6af35","#56c4b2","#394371"]];
  const poses=[[1,0,0,1,0,0],[-1,0,0,1,100,0],[1,0,0,-1,0,100],[-1,0,0,-1,100,100],[0,1,-1,0,100,0],[0,-1,1,0,0,100],[0,1,1,0,0,0],[0,-1,-1,0,100,100]];
  function paper(bg){return '<rect width="240" height="240" fill="'+bg+'"/>';}
  function illustrated([subject,x,y,angle,scale,flip]){
    const [,src,bg]=subjects[subject];
    return paper(bg)+'<g transform="translate('+(120+x)+' '+(120+y)+') rotate('+angle+') scale('+(flip*scale/100)+' '+(scale/100)+') translate(-120 -120)">'+src+'</g>';
  }
  function patterned([level,rule,theme,x,y,scale,mx,my,mr]){
    const [bg,,,,accent,ink]=colors[(theme+level*2)%colors.length];
    const motif=motifs[level-1][theme]+'<circle cx="'+mx+'" cy="'+my+'" r="'+mr+'" fill="'+bg+'" stroke="'+ink+'" stroke-width="'+(level<3?3:2)+'"/><circle cx="'+(mx-2)+'" cy="'+(my+1)+'" r="'+(mr*.46)+'" fill="'+accent+'"/>';
    const half='<svg x="-240" y="-240" width="360" height="720" viewBox="-240 -240 360 720" overflow="hidden"><g transform="translate('+(120+x)+' '+(120+y)+') scale('+(scale/100)+') translate(-120 -120)">'+motif+'</g></svg>';
    const transform=rule==='turn'?'matrix(-1 0 0 -1 240 240)':'matrix(-1 0 0 1 240 0)';
    return paper(bg)+'<g transform="rotate('+forestRules[rule].angle+' 120 120)">'+half+'<g transform="'+transform+'">'+half+'</g></g>';
  }
  function expandBook(bank,descriptions,isPattern){
    const initial=bank.slice(); let visiting,image,pieces;
    descriptions.forEach((record,index)=>{
      if(!record)return;
      const level=Math.floor(index/200)+1, number=index%200+1, n=level+1, [design,holes,crops]=record;
      const rule=isPattern?design[1]:null, info=forestRules[rule];
      const board={
        id:(isPattern?'pattern-fold-':'ill-piece-')+level+'-'+number,level,size:n,holes,rule,
        name:isPattern?info.axis:subjects[design[0]][0],
        explanation:info?.child,adultExplanation:info?.adult,
        solution:holes.map((_,i)=>'p'+(i+1)),
        get art(){
          if(visiting!==board){
            visiting=board;pieces=null;image=isPattern?patterned(design):illustrated(design);
          }
          return image;
        },
        get options(){
          const full=board.art, side=240/n;
          if(pieces)return pieces;
          pieces=crops.map(([cell,op,dx,dy],i)=>{
            const x=(cell%n+dx/32)*side,y=(Math.floor(cell/n)+dy/32)*side;
            const crop='<svg width="100" height="100" viewBox="'+[x,y,side,side].join(' ')+'" overflow="hidden">'+full+'</svg>';
            return {id:'p'+(i+1),art:'<g transform="matrix('+poses[op].join(' ')+')">'+crop+'</g>'};
          });
          return pieces;
        }
      };
      if(number<=12 && level<4)initial[(level-1)*12+number-1]=board;
      else initial.push(board);
    });
    bank.splice(0,bank.length,...initial);
  }
  expandBook(PICTURE_PUZZLES,bank.pictureRecipes,false);
  expandBook(PATTERN_PUZZLES,bank.patternRecipes,true);
}

window.PictureGame = (() => {
  const el = name => document.getElementById('picture'+name);
  const labels = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
  const books = {
    pictures: readBook(PICTURE_PUZZLES, 'komorebi-post.picture-match.v1'),
    patterns: readBook(PATTERN_PUZZLES, 'komorebi-post.pattern-match.v1')
  };
  const helpHTML = '<ol><li>「イラスト」か「もよう」を えらぼう。あなの まわりを よく みよう。</li><li>てんせんの あなに あう ピースを タップしよう。あなが いくつか あったら、さきに べつの あなを タップしても いいよ。</li><li>ピースを えらぶと、その あなの こたえが きまるよ。ぜんぶ えらんだら こたえあわせ！</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>模様の問題では、折り目や回転の中心を表示できます。空欄と対になるマスは、初めから見えています。ピースを選んだ瞬間にそのマスの回答が確定します。複数の空欄では最後の1枚を選ぶまで絵を伏せ、すべて選んだ時点で採点します。誤答のあとには、自分の選んだ絵と正しい絵を切り替えて見比べられます。「もういちど」で全マスを解き直せます。イラストと模様の練習記録は、それぞれこのブラウザに保存します。</p></div>';
  let kind, book, level, puzzle, options = [], placed = [], activeHole = 0;
  let state = 'playing', reviewing = false, showAnswer = false;
  let slotButtons = [], optionButtons = [], guideVisible = false;

  function readBook(puzzles, key){
    const byId = new Map(puzzles.map(p => [p.id,p]));
    const byLevel = [[], ...[1,2,3,4].map(n => puzzles.filter(p => p.level===n))];
    let record = {};
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      if(parsed && typeof parsed==='object' && !Array.isArray(parsed))record = parsed;
    } catch {}
    const ids = list => new Set(Array.isArray(list) ? list.filter(id => byId.has(id)) : []);
    const objects = value => value && typeof value==='object' && !Array.isArray(value) ? value : {};
    return {key,byId,byLevel,level:[1,2,3,4].includes(record.level)?record.level:1,
      last:objects(record.last),attempts:objects(record.attempts),solved:ids(record.solved),missed:ids(record.missed)};
  }
  function save(){
    book.level=level;
    book.attempts[puzzle.id]={placed:placed.slice(), activeHole, order:options.map(o=>o.id)};
    try {
      localStorage.setItem(book.key, JSON.stringify({level,last:book.last,attempts:book.attempts,solved:[...book.solved],missed:[...book.missed]}));
    } catch {}
  }
  function pending(){return book.byLevel[level].filter(p=>book.missed.has(p.id));}
  function lastInLevel(){
    const p=book.byId.get(book.last[level]);
    return p && p.level===level ? p : book.byLevel[level][0];
  }
  function shuffled(values){
    const items=values.slice();
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  function slotLabel(index){
    const cell=puzzle.holes[index], row=Math.floor(cell/puzzle.size)+1, col=cell%puzzle.size+1;
    return (index+1)+'ばんの あな、'+row+'だんめ、ひだりから '+col+'ばんめ';
  }
  function pieceSvg(markup){
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+markup+'</svg>';
  }
  function validAttempt(saved,p){
    if(!saved || !Array.isArray(saved.placed) || saved.placed.length!==p.holes.length)return false;
    const ids=new Set(p.options.map(o=>o.id)), used=saved.placed.filter(id=>id!==null);
    return used.every(id=>ids.has(id)) && new Set(used).size===used.length &&
      Array.isArray(saved.order) && saved.order.length===ids.size && new Set(saved.order).size===ids.size && saved.order.every(id=>ids.has(id));
  }
  function questions(L) {return book.byLevel[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>book.missed.has(q.id))?-1:ids.some(q=>book.solved.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);reviewing=false;level=L;start(list[N-1],true);};
function start(p, fresh=false){
    report(p.level,questions(p.level).indexOf(p)+1);
    puzzle=p;level=p.level;book.last[level]=p.id;guideVisible=false;
    const patterns=kind==='patterns', guide=el('Guide');
    guide.hidden=!patterns;
    if(patterns){
      guide.textContent=p.rule==='turn'?'まんなかを みる':'おりめを みる';
      el('Intro').textContent=forestRules[p.rule].child+' あなに あう ピースは どれ？';
    }
    guide.setAttribute('aria-pressed','false');
    const saved=book.attempts[p.id], restore=!fresh && validAttempt(saved,p);
    options=restore?saved.order.map(id=>p.options.find(o=>o.id===id)):shuffled(p.options);
    placed=restore?saved.placed.slice():new Array(p.holes.length).fill(null);
    activeHole=restore && placed[saved.activeHole]===null?saved.activeHole:placed.indexOf(null);
    state=placed.includes(null)?'playing':p.solution.every((id,i)=>placed[i]===id)?'correct':'wrong';
    showAnswer=false;
    drawBoard();drawOptions();render();drawMenu();save();
  }
  let maskedDrawing;
  function drawBoard(){
    const n=puzzle.size, side=240/n;
    const row=cell=>Math.floor(cell/n), col=cell=>cell%n;
    // Remove each missing square from the original artwork behind the answer buttons.
    const cutouts=puzzle.holes.map(cell=>'M'+col(cell)*side+' '+row(cell)*side+'h'+side+'v'+side+'h-'+side+'Z').join('');
    const lines=[];
    for(let i=1;i<n;i++){lines.push('M'+i*side+' 0v240M0 '+i*side+'h240');}
    maskedDrawing='<defs><clipPath id="picturePaperCut"><path clip-rule="evenodd" d="M0 0h240v240H0Z'+cutouts+'"/></clipPath></defs><g clip-path="url(#picturePaperCut)">'+puzzle.art+'</g><path class="picture-grid-line" d="'+lines.join('')+'"/>';
    const slots=el('Slots');
    slots.style.setProperty('--side',n);slots.replaceChildren();
    slotButtons=puzzle.holes.map((cell,index)=>{
      const b=document.createElement('button');
      b.type='button';b.className='picture-slot';b.dataset.hole=String(index);
      b.style.gridRowStart=String(row(cell)+1);b.style.gridColumnStart=String(col(cell)+1);
      slots.append(b);
      return b;
    });
  }
  function drawOptions(){
    const rack=el('Choices'),cols=options.length<=4?2:options.length<=9?3:4;
    rack.style.setProperty('--cols',cols);rack.style.setProperty('--rows',Math.ceil(options.length/cols));
    rack.style.setProperty('--phone-cols',options.length<=4?options.length:options.length<=6?Math.ceil(options.length/2):4);
    rack.replaceChildren();
    optionButtons=options.map(o=>{
      const b=document.createElement('button');
      b.type='button';b.className='picture-piece';b.dataset.piece=o.id;
      b.innerHTML=pieceSvg(o.art)+'<span class="picture-piece-in" aria-hidden="true" hidden></span>';
      rack.append(b);
      return b;
    });
  }
  function drawMenu(){
    const all=book.byLevel[level];
    el('LevelLabel').textContent=(reviewing?'ふくしゅう · ':'')+labels[level];
    el('Number').textContent='もんだい '+(all.indexOf(puzzle)+1)+' / '+all.length;
    const score=all.filter(p=>book.solved.has(p.id)).length;
    el('Score').textContent=score+' / '+all.length;
    el('Score').setAttribute('aria-label',all.length+'もんのうち '+score+'もん せいかい');
    el('Levels').innerHTML=labels.slice(1).map((label,i)=>{
      const on=level===i+1;
      return '<button class="level" type="button" data-picture-level="'+(i+1)+'" aria-pressed="'+on+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+label+'<span class="lvl-check" aria-hidden="true">'+(on?'✓':'')+'</span></button>';
    }).join('');
    showQuestionRange(el('Picks'),all,puzzle.id,(visible,first)=>{
    el('Picks').replaceChildren();
    visible.forEach((p,withinPage)=>{
      const i=first+withinPage;
      const b=document.createElement('button');
      const mark=book.missed.has(p.id)?'review':book.solved.has(p.id)?'good':'';
      b.type='button';b.className='pick';b.dataset.pictureId=p.id;b.dataset.mark=mark;
      b.setAttribute('aria-label',(i+1)+'もんめ'+(mark==='good'?' せいかい':mark==='review'?' ふくしゅう':''));
      b.setAttribute('aria-pressed',String(p===puzzle));
      b.innerHTML=(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='good'?'✓':mark==='review'?'↻':'')+'</span>';
      el('Picks').append(b);
    });
    });
    const count=pending().length;
    el('ReviewLabel').textContent=reviewing?'ふくしゅうを おわる':'ふくしゅう';
    el('ReviewCount').textContent=count;el('Review').disabled=!reviewing && !count;
    el('Review').setAttribute('aria-pressed',String(reviewing));
  }
  function render(){
    const playing=state==='playing', completeArt=state==='correct' || showAnswer;
    el('Frame').dataset.state=state;
    el('Board').setAttribute('aria-label',completeArt?'かんせいした '+puzzle.name:playing?'あなを えらぶ':'じぶんが えらんだ ピース');
    el('Slots').hidden=completeArt;
    const artwork=(completeArt?puzzle.art:maskedDrawing)+(guideVisible && puzzle.rule?forestGuide(puzzle.rule):'');
    if(drawnArtwork!==artwork){el('Drawing').innerHTML=artwork;drawnArtwork=artwork;}
    slotButtons.forEach((b,i)=>{
      const id=placed[i], sealed=id!==null && playing, opened=id!==null && !playing;
      const mismatch=opened && id!==puzzle.solution[i];
      b.className='picture-slot'+(sealed?' is-sealed':'')+(opened?' is-filled':'')+(mismatch?' is-incorrect':'');
      b.disabled=!playing || sealed;
      b.setAttribute('aria-pressed',String(playing && !sealed && i===activeHole));
      b.setAttribute('aria-label',slotLabel(i)+(sealed?'、きめたよ':opened?'、ピース '+(options.findIndex(o=>o.id===id)+1)+(mismatch?'、ちがうよ':'、あっているよ'):'、まだ から'));
      const face=opened?pieceSvg(options.find(o=>o.id===id).art):'';
      b.innerHTML=face+'<span class="picture-slot-number" aria-hidden="true">'+(i+1)+'</span>';
    });
    optionButtons.forEach((b,i)=>{
      const idx=placed.indexOf(options[i].id), used=idx!==-1;
      b.disabled=!playing || used;b.dataset.used=String(used);
      b.setAttribute('aria-label','ピース '+(i+1)+(used?'、'+(idx+1)+'ばんに えらんだ':''));
      const badge=b.querySelector('.picture-piece-in');badge.hidden=!used;badge.textContent=used?String(idx+1):'';
    });
    const rule=(state==='correct' || showAnswer) && puzzle.adultExplanation;
    let message;
    if(state==='correct')message='せいかい！ '+(puzzle.explanation || '「'+puzzle.name+'」の えが できたよ。');
    else if(showAnswer)message=puzzle.explanation || 'ここが つながると、この えに なるよ。';
    else if(state==='wrong')message='×の ところを みてね。「こたえを みる」で くらべよう。';
    else if(placed.length===1)message='これだと おもう ピースを ひとつ タップしよう。';
    else message=(activeHole+1)+'ばんの ピースを えらぼう。あと '+placed.filter(id=>id===null).length+' かしょだよ。';
    el('Notice').className='notice'+(state==='correct'?' good':state==='wrong' && !showAnswer?' wrong':'');
    const notice=el('Notice');
    notice.innerHTML=icon(state==='correct'?'check':'tap');
    if(rule){
      const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
      details.className='picture-rule';summary.textContent=message;body.textContent=rule;
      details.append(summary,body);notice.append(details);
    }else{
      const span=document.createElement('span');span.textContent=message;notice.append(span);
    }
    el('Foot').hidden=playing;
    el('Reveal').hidden=state!=='wrong';
    el('Reveal').setAttribute('aria-pressed',String(showAnswer));
    el('Reveal').textContent=showAnswer?'えらんだ ピースを みる':'こたえを みる';
    el('Next').textContent=reviewing?(pending().length?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
  }
  let drawnArtwork=null;
  function selectHole(index){
    if(state!=='playing' || !Number.isInteger(index) || placed[index]!==null)return;
    activeHole=index;render();save();
  }
  function place(id){
    if(state!=='playing' || placed[activeHole]!==null || placed.includes(id) || !options.some(o=>o.id===id))return;
    placed[activeHole]=id;
    const nextEmpty=placed.findIndex((value,i)=>value===null && i>activeHole);
    activeHole=nextEmpty<0?placed.indexOf(null):nextEmpty;
    if(activeHole===-1){
      if(puzzle.solution.every((answer,i)=>answer===placed[i])){
        state='correct';book.solved.add(puzzle.id);grade(true);book.missed.delete(puzzle.id);tone([523,659,784]);
      }else{
        state='wrong';book.missed.add(puzzle.id);grade(false);tone([392,349]);
      }
      drawMenu();
    }else tone([475]);
    render();save();
  }
  function openNumber(p){
    const saved=book.attempts[p.id], finished=validAttempt(saved,p) && !saved.placed.includes(null);
    start(p,finished);
  }
  function next(){
    if(state==='playing')return;
    const all=book.byLevel[level], index=all.indexOf(puzzle);
    if(reviewing){
      const remaining=pending();
      if(remaining.length){openNumber(remaining.find(p=>all.indexOf(p)>index)||remaining[0]);return;}
      reviewing=false;
    }
    openNumber(all[(index+1)%all.length]);
  }
  el('Guide').addEventListener('click',()=>{
    if(kind!=='patterns')return;
    guideVisible=!guideVisible;
    el('Guide').setAttribute('aria-pressed',String(guideVisible));
    render();
  });
  el('Slots').addEventListener('click',e=>{
    const b=e.target.closest('[data-hole]');if(b)selectHole(Number(b.dataset.hole));
  });
  el('Choices').addEventListener('click',e=>{
    const b=e.target.closest('[data-piece]');if(!b || b.disabled)return;
    place(b.dataset.piece);
    if(e.detail===0)(state==='playing'?optionButtons.find(btn=>!btn.disabled):state==='correct'?el('Next'):el('Reveal'))?.focus();
  });
  el('Reset').addEventListener('click',()=>{if(state!=='playing')start(puzzle,true);});
  el('Reveal').addEventListener('click',()=>{
    if(state==='wrong'){showAnswer=!showAnswer;render();}
  });
  el('Next').addEventListener('click',next);
  el('Levels').addEventListener('click',e=>{
    const b=e.target.closest('[data-picture-level]');if(!b)return;
    const value=Number(b.dataset.pictureLevel);if(value===level || !book.byLevel[value])return;
    level=value;reviewing=false;start(lastInLevel());
    if(e.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',e=>{
    const b=e.target.closest('[data-picture-id]');if(!b)return;
    const p=book.byId.get(b.dataset.pictureId);if(!p || p===puzzle)return;
    reviewing=false;openNumber(p);
    if(e.detail===0)el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click',()=>{
    if(reviewing){reviewing=false;render();drawMenu();return;}
    const first=pending()[0];if(first){reviewing=true;openNumber(first);}
  });
  function activate(requested='pictures'){
    const nextKind=requested==='patterns'?'patterns':'pictures';
    if(kind===nextKind)return;
    kind=nextKind;book=books[kind];level=book.level;reviewing=false;
    el('Screen').dataset.kind=kind;
    const patterns=kind==='patterns';
    for(const [link,active] of [[el('KindArt'),!patterns],[el('KindPattern'),patterns]]){
      if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    }
    el('Intro').textContent=patterns?'もようの きまりを みつけて、あなに あう ピースを えらぼう。':'まわりの えを よく みて、ぴったり あう ピースを えらぼう。';
    start(lastInLevel());
  }
  return {activate,helpHTML};
})();
