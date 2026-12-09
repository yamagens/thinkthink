const SHAPE_PUZZLES = bank.shapeBase;

const SHAPE_VARIANTS = bank.shapeVariants;

const EXPERT_SHAPES = bank.expert;
const EXPERT_VARIANTS = bank.expertVariants;

// Only new boundaries are stored. The established samples are shared across problems.
{
  const originals=new Map([...SHAPE_PUZZLES,...SHAPE_VARIANTS,...EXPERT_SHAPES,...EXPERT_VARIANTS].map(p=>[p.id,p]));
  let lastRecipe, lastPieces;
  function reversePointPath(path){
    return path.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>
      (Math.round((500-Number(x))*10000)/10000)+' '+(Math.round((360-Number(y))*10000)/10000));
  }
  bank.shapes.forEach((recipe,seq)=>{
    const [sourceId,omitted,newPolys,solutions,rotate]=recipe;
    const source=originals.get(sourceId), level=source.level, number=seq%188+13;
    const board={
      id:'shape-field-'+level+'-'+number, level, name:source.name, viewBox:source.viewBox,
      samplePath:source.samplePath, sampleBox:source.sampleBox, solutions,
      targetPath:rotate?reversePointPath(source.targetPath):source.targetPath,
      targetBox:rotate?[500-source.targetBox[0]-source.targetBox[2],360-source.targetBox[1]-source.targetBox[3],...source.targetBox.slice(2)]:source.targetBox,
      angle:((source.angle||0)+rotate*180)%360,
      get tiles(){
        if(lastRecipe===recipe)return lastPieces;
        const pieces=source.tiles.filter((t,i)=>!omitted.includes(i));
        for(const coords of newPolys){
          let d='';
          for(let k=0;k<coords.length;k+=2)d+=(k?'L':'M')+(coords[k]/10000)+' '+(coords[k+1]/10000);
          pieces.push({d:d+'Z'});
        }
        lastRecipe=recipe;
        lastPieces=rotate?pieces.map(t=>({d:reversePointPath(t.d)})):pieces;
        return lastPieces;
      }
    };
    (level===4?EXPERT_SHAPES:SHAPE_PUZZLES).push(board);
  });
}

window.ShapeGame = (() => {
  const el = suffix => document.getElementById('shape' + suffix);
  const labels = ['', 'やさしい', 'ふつう', 'むずかしい', 'たつじん'];
  const storageKey = 'komorebi-post.shapes.v2';
  const svgNS = 'http://www.w3.org/2000/svg';
  const primaryBoards = SHAPE_PUZZLES.concat(EXPERT_SHAPES);
  const alternateBoards = SHAPE_VARIANTS.concat(EXPERT_VARIANTS);
  const allBoards = primaryBoards.concat(alternateBoards);
  const puzzlesById = new Map(allBoards.map(puzzle => [puzzle.id, puzzle]));
  const baseOf = board => board.baseId || board.id;
  const patternsByBase = new Map(primaryBoards.map(base => [base.id,[base]]));
  for (const alternate of alternateBoards) patternsByBase.get(alternate.baseId).push(alternate);
  for (const patterns of patternsByBase.values()) patterns.sort((a,b)=>(a.variant || 1)-(b.variant || 1));
  const levels = [[], ...[1, 2, 3, 4].map(number => primaryBoards.filter(p => p.level === number))];

  let record = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey));
    if (parsed && typeof parsed === 'object') record = parsed;
    else {
      const previous = JSON.parse(localStorage.getItem('komorebi-post.shapes.v1'));
      if (previous) record.level = previous.level;
    }
  } catch {}
  const savedSet = field => new Set(Array.isArray(record[field]) ? record[field].filter(id => puzzlesById.has(id)) : []);
  const solved = savedSet('solved'), missed = savedSet('missed');
  const last = record.last && typeof record.last === 'object' && !Array.isArray(record.last) ? record.last : {};
  const recent = record.recent && typeof record.recent === 'object' && !Array.isArray(record.recent) ? record.recent : {};
  let level = [1, 2, 3, 4].includes(record.level) ? record.level : 1;
  let current = null, selected = new Set(), history = [], pieces = [];
  let state = 'playing', reviewMode = false, canReveal = false;

  const helpHTML = '<ol><li>みほんを よく みよう。かたちは よこむきや さかさまに なっている ことも あるよ。</li><li>もようの なかの かけらを タップして、おなじ かたちを つくろう。もういちど タップすると、その かけらを はずせるよ。</li><li>できあがったら「できた！」を おそう。</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>見本を回した形も正解です。「もようを かえる」がある問題では、同じ見本で別の配置を練習できます。どれか1つの配置を自分で解くと、その問題番号に正解がつきます。「たつじん」では、盤面の「ひろげる」を押すとかけらを大きく表示できます。かけらを選ぶ順番は自由です。違う形になったときは、選んだかけらをその場で足したり外したりできます。「こたえを みる」で見本の形が浮かび上がります。「もういちど」と「ふくしゅう」では、同じ場所・向きの模様を解き直せます。学習記録はこのブラウザに保存します。</p></div>';

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({level, last, recent, solved:[...solved], missed:[...missed]}));
    } catch {}
  }
  function boardsInLevel() {
    return levels[level].flatMap(p => patternsByBase.get(p.id));
  }
  function missedInLevel() {
    return boardsInLevel().filter(p => missed.has(p.id));
  }
  function boardForNumber(base) {
    const patterns = patternsByBase.get(base.id);
    const previous = patterns.find(p => p.id === recent[base.id]);
    if (!previous) return patterns[0];
    if (!solved.has(previous.id) || missed.has(previous.id)) return previous;
    return patterns.find(p => !solved.has(p.id)) || previous;
  }
  function lastInLevel() {
    const previous = puzzlesById.get(last[level]);
    return previous && previous.level===level ? previous : boardForNumber(levels[level][0]);
  }
  function questions(L) {return levels[L];}
window.statuses=L=>questions(L).map(p=>{const ids=patternsByBase.get(p.id); return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>solved.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);reviewMode=false;level=L;choose(boardForNumber(list[N-1]));};
function choose(puzzle) {
    report(puzzle.level,questions(puzzle.level).indexOf(puzzlesById.get(baseOf(puzzle)))+1);
    if (!puzzle) return;
    current = puzzle;
    level = puzzle.level;
    last[level] = puzzle.id;
    recent[baseOf(puzzle)] = puzzle.id;
    selected = new Set();
    history = [];
    state = 'playing';
    canReveal = false;
    drawPuzzle();
    updateSelection();
    updateMenu();
    save();
  }

  function svg(tag, attributes) {
    const node = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
    return node;
  }
  function paddedBox([x,y,w,h], padding) {
    const margin = Math.max(w,h) * padding;
    return [x-margin,y-margin,w+2*margin,h+2*margin].join(' ');
  }
  function drawPuzzle() {
    el('Zoom').hidden = level!==4;
    el('Name').textContent = current.name;
    el('Sample').setAttribute('aria-label', 'みほんの かたち　' + current.name);
    el('Sample').setAttribute('viewBox', paddedBox(current.sampleBox, .035));
    el('SamplePath').setAttribute('d', current.samplePath);

    const board = el('Mosaic');
    board.setAttribute('viewBox', paddedBox(current.viewBox, .008));
    board.innerHTML = '<defs><pattern id="shapeChosenInk" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><rect width="9" height="9" fill="#8260e4"/><path d="M0 0V9" stroke="#bfaffc" stroke-width="2"/></pattern></defs>';
    pieces = current.tiles.map((tile, index) => {
      const node = svg('path', {d:tile.d, class:'shape-piece', role:'button', tabindex:0, 'data-piece':index, 'aria-pressed':false, 'aria-label':'かけら '+(index+1)});
      board.append(node);
      return node;
    });
  }
  function fillSilhouette(solution) {
    const board = el('Mosaic');
    const [x,y,w,h] = current.viewBox;
    const mask = svg('mask', {id:'shapeSilhouetteMask', maskUnits:'userSpaceOnUse', x:x-1, y:y-1, width:w+2, height:h+2});
    for (const index of solution) {
      mask.append(svg('path', {d:current.tiles[index].d, fill:'white', stroke:'white', 'stroke-width':.8, 'stroke-linejoin':'round'}));
    }
    board.querySelector('defs').append(mask);
    const layer = svg('rect', {x,y,width:w,height:h,mask:'url(#shapeSilhouetteMask)',fill:state==='correct'?'#0b9d80':'#7441cc',class:'shape-finished','pointer-events':'none','aria-hidden':true});
    board.append(layer);
  }
  function updateMenu() {
    const all = levels[level];
    const number = all.findIndex(p => p.id === baseOf(current)) + 1;
    const currentPatterns = patternsByBase.get(baseOf(current));
    el('VariantStatus').hidden = currentPatterns.length === 1;
    el('Pattern').hidden = currentPatterns.length === 1;
    el('VariantStatus').textContent = 'もよう ' + (currentPatterns.indexOf(current)+1) + ' / ' + currentPatterns.length;
    el('LevelLabel').textContent = (reviewMode ? 'ふくしゅう · ' : '') + labels[level];
    el('Number').textContent = 'もんだい ' + number + ' / ' + all.length;
    const score = all.filter(p => patternsByBase.get(p.id).some(board => solved.has(board.id))).length;
    el('Score').textContent = score + ' / ' + all.length;
    el('Score').setAttribute('aria-label', all.length+'もんのうち '+score+'もん せいかい');

    el('Levels').innerHTML = labels.slice(1).map((name, index) => {
      const active = level === index+1;
      return '<button type="button" class="level" data-shape-level="'+(index+1)+'" aria-pressed="'+active+'"><span class="lvl-art">'+(index===3?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.4 2.7 6.1 6.7.6-5.1 4.5 1.5 6.6-5.8-3.5-5.8 3.5 1.5-6.6-5-4.5 6.6-.6z"/></svg>':leafBadge(index+1))+'</span>'+name+'<span class="lvl-check" aria-hidden="true">'+(active?'✓':'')+'</span></button>';
    }).join('');
    showQuestionRange(el('Picks'),all,baseOf(current),(visible,first)=>{
    el('Picks').replaceChildren();
    visible.forEach((puzzle,withinPage)=>{
      const index=first+withinPage;
      const patterns = patternsByBase.get(puzzle.id);
      const done = patterns.some(p => solved.has(p.id)) ? patterns.length : 0;
      const mark = patterns.some(p => missed.has(p.id)) ? 'review' : done===patterns.length ? 'good' : '';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pick';
      button.dataset.shapeId = puzzle.id;
      button.dataset.mark = mark;
      button.setAttribute('aria-label', (index+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':''));
      button.setAttribute('aria-pressed', String(baseOf(current)===puzzle.id));
      button.innerHTML = (index+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':done?done+'/'+patterns.length:'')+'</span>';
      el('Picks').append(button);
    });
    });
    const remaining = missedInLevel().length;
    el('ReviewLabel').textContent = reviewMode ? 'ふくしゅうを おわる' : 'ふくしゅう';
    el('ReviewCount').textContent = remaining;
    el('Review').disabled = !reviewMode && remaining===0;
    el('Review').setAttribute('aria-pressed', String(reviewMode));
  }
  function updateSelection() {
    const locked = state==='correct' || state==='answer';
    el('Mosaic').dataset.state = state;
    pieces.forEach((node,index) => {
      node.setAttribute('aria-pressed', String(selected.has(index)));
      node.setAttribute('tabindex', locked ? '-1' : '0');
      node.setAttribute('aria-disabled', String(locked));
    });
    const notice = el('Notice');
    notice.className = 'notice' + (state==='correct'?' good':state==='wrong'?' wrong':'');
    let message = 'みほんと おなじ かたちに なるように、かけらを えらぼう。';
    if (state==='correct') message = 'せいかい！ みほんと ぴったり おなじだね。';
    else if (state==='answer') message = 'ここに かくれていたよ。もういちど さがしてみよう。';
    else if (state==='wrong') message = 'みほんと くらべて、かけらを たしたり はずしたり してみよう。';
    else if (selected.size) message = selected.size+'まい えらんだよ。かたちが できたら「できた！」を おそう。';
    notice.innerHTML = icon(state==='correct'?'check':'tap')+'<span>'+message+'</span>';

    el('Undo').hidden = locked;
    el('Undo').disabled = !history.length;
    el('Reset').disabled = !locked && !history.length && !selected.size && !canReveal;
    el('ResetLabel').textContent = locked ? 'もういちど' : 'はじめから';
    el('Submit').hidden = locked;
    el('Submit').disabled = selected.size===0 || state==='wrong';
    el('Next').hidden = !locked;
    el('Next').textContent = reviewMode ? (missedInLevel().length?'つぎの ふくしゅう':'れんしゅうに もどる') : 'つぎの もんだい';
    el('Reveal').hidden = !canReveal || locked;
  }

  function toggle(index, remember = true) {
    if(state==='wrong')report(level,levels[level].indexOf(puzzlesById.get(baseOf(current)))+1);
    if (!Number.isInteger(index) || !pieces[index] || state==='correct' || state==='answer') return;
    if (selected.has(index)) selected.delete(index);
    else selected.add(index);
    if (remember) history.push(index);
    state = 'playing';
    tone([selected.has(index) ? 496 : 366]);
    updateSelection();
  }
  function submit() {
    if (!selected.size || state!=='playing') return;
    const answer = current.solutions.find(solution => solution.length===selected.size && solution.every(index => selected.has(index)));
    if (answer) {
      state = 'correct';
      solved.add(current.id);grade(true);
      missed.delete(current.id);
      fillSilhouette(answer);
      tone([523,659,784]);
    } else {
      state = 'wrong';
      missed.add(current.id);grade(false);
      canReveal = true;
      tone([392,349]);
    }
    save();
    updateSelection();
    updateMenu();
  }
  function next() {
    if (reviewMode) {
      const all = boardsInLevel(), pending = missedInLevel();
      if (pending.length) {
        const index = all.indexOf(current);
        choose(pending.find(p => all.indexOf(p)>index) || pending[0]);
        return;
      }
      reviewMode = false;
    }
    const numbers = levels[level];
    const index = numbers.findIndex(p => p.id===baseOf(current));
    choose(boardForNumber(numbers[(index+1) % numbers.length]));
  }

  el('Mosaic').addEventListener('click', event => {
    const tile = event.target.closest('[data-piece]');
    if (tile) toggle(Number(tile.dataset.piece));
  });
  el('Mosaic').addEventListener('keydown', event => {
    const tile = event.target.closest('[data-piece]');
    if (tile && (event.key==='Enter' || event.key===' ')) {
      event.preventDefault();
      if (!event.repeat) toggle(Number(tile.dataset.piece));
    }
  });
  el('Undo').addEventListener('click', () => {
    if (history.length) toggle(history.pop(), false);
  });
  el('Reset').addEventListener('click', () => choose(current));
  el('Submit').addEventListener('click', event => {
    submit();
    if (event.detail===0) (state==='correct' ? el('Next') : pieces[0]).focus();
  });
  el('Reveal').addEventListener('click', event => {
    if (!canReveal || state==='correct' || state==='answer') return;
    state = 'answer';
    const answer = current.solutions[0];
    selected = new Set(answer);
    fillSilhouette(answer);
    updateSelection();
    if (event.detail===0) el('Reset').focus();
  });
  el('Next').addEventListener('click', next);
  el('Pattern').addEventListener('click', () => {
    const patterns = patternsByBase.get(baseOf(current));
    reviewMode = false;
    choose(patterns[(patterns.indexOf(current)+1) % patterns.length]);
  });
  el('Levels').addEventListener('click', event => {
    const button = event.target.closest('[data-shape-level]');
    if (!button) return;
    const nextLevel = Number(button.dataset.shapeLevel);
    if (!levels[nextLevel] || nextLevel===level) return;
    reviewMode = false;
    level = nextLevel;
    if (level!==4 && window.location.hash==='#shapes-expert') window.history.replaceState(null,'','#shapes');
    choose(lastInLevel());
    if (event.detail===0) el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click', event => {
    const button = event.target.closest('[data-shape-id]');
    if (!button) return;
    reviewMode = false;
    const target = puzzlesById.get(button.dataset.shapeId);
    if (target) choose(boardForNumber(target));
    if (event.detail===0) el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click', () => {
    if (reviewMode) {reviewMode = false; choose(current); return;}
    const review = missedInLevel();
    if (review.length) {reviewMode = true; choose(review[0]);}
  });

  const zoom = el('ZoomDialog');
  let originalPlace = null;
  function shrink() {
    if (zoom.open) zoom.close();
  }
  el('Zoom').addEventListener('click', () => {
    if (zoom.open) { shrink(); return; }
    const board = el('BoardCard');
    originalPlace = document.createComment('shape board');
    board.before(originalPlace);
    zoom.append(board);
    el('Zoom').textContent = 'もとの おおきさ';
    zoom.showModal();
    el('Zoom').focus();
  });
  zoom.addEventListener('close', () => {
    if (originalPlace) originalPlace.replaceWith(el('BoardCard'));
    originalPlace = null;
    el('Zoom').textContent = 'ひろげる';
    if (!document.getElementById('shapeScreen').hidden) el('Zoom').focus();
  });
  function activate(requestedLevel) {
    if (requestedLevel===4 && level!==4) {
      level = 4; reviewMode = false; choose(lastInLevel()); return;
    }
    if (!current) choose(lastInLevel());
  }
  return {activate, shrink, helpHTML};
})();
