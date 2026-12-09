const VIEWS_PUZZLES = bank.views;

window.ViewsGame = (() => {
  const el = name => document.getElementById('views'+name);
  const names = {front:'まえ',back:'うしろ',left:'ひだり',right:'みぎ',top:'まうえ'};
  const labels = ['','やさしい','ふつう','むずかしい', 'たつじん'];
  // picture, lit top, front, shaded side, name
  const inks = [null,
    ['#28bbb1','#76e5d7','#35c6ba','#169d9e','みどり'],
    ['#ff9259','#ffbe89','#ff995b','#e57545','オレンジ'],
    ['#aa80e6','#d1b4f9','#ae86eb','#8e63cd','むらさき'],
    ['#4c9ee9','#9dcfff','#59a7ef','#377fc8','あお']];
  const helpHTML='<ol><li>カメラは つみきの どちらに あるかな？ むらさきの やじるしを みよう。</li><li>「まわして みる」を おすと、つみきと カメラが いっしょに まわるよ。</li><li>その カメラに うつる しゃしんを ひとつ タップしよう。まうえの しゃしんは、「まえ」が した だよ。</li></ol><div class="parent-note"><strong>保護者の方へ</strong><p>四方図に真上からの見え方を加えました。前後左右からの写真では、同じ高さにある積み木のうち、手前の積み木の色が見えます。後ろに高い積み木があれば、手前の積み木より上の段が写ります。真上の写真には各列の最上面が写り、台の「まえ」が写真の下になります。答えは選んだ時点で確定します。「つみきを みる」で正解の写真と実物を見比べられます。</p></div>';
  const key='komorebi-post.views.v1';
  const byId=new Map(VIEWS_PUZZLES.map(p=>[p.id,p]));
  const groups=labels.map((_,i)=>VIEWS_PUZZLES.filter(p=>p.level===i));
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const valid=list=>new Set(Array.isArray(list)?list.filter(id=>byId.has(id)):[]);
  const solved=valid(saved.solved), missed=valid(saved.missed);
  const last=saved.last && typeof saved.last==='object'?saved.last:{};
  let level=groups[saved.level]?.length?saved.level:1;
  let puzzle, correct, choices, picked, turn=0, photo=false, review=false;

  function projection(p) {
    const w=p.heights[0].length, d=p.heights.length;
    if(p.side==='top')return p.colors.slice().reverse().join('/');
    const depthAxis=p.side==='left' || p.side==='right';
    const width=depthAxis?d:w, depth=depthAxis?w:d;
    const maxHeight=Math.max(...p.heights.join('').split('').map(Number));
    const rows=[];
    for(let z=maxHeight-1;z>=0;z--){
      let row='';
      for(let col=0;col<width;col++){
        let tint='0';
        for(let i=0;i<depth;i++){
          let x,y;
          switch(p.side){
            case 'front':x=col;y=i;break;
            case 'back':x=w-col-1;y=d-i-1;break;
            case 'right':x=w-i-1;y=col;break;
            case 'left':x=i;y=d-col-1;break;
          }
          if(Number(p.heights[y][x])>z){tint=p.colors[y][x];break;}
        }
        row+=tint;
      }
      rows.push(row);
    }
    return rows.join('/');
  }
  function normal(x,y,w,d) {
    switch(turn){
      case 1:return [y,w-x];
      case 2:return [w-x,d-y];
      case 3:return [d-y,x];
      default:return [x,y];
    }
  }
  const project=(u,v,z)=>[(u+v)*27,(u-v)*15-z*32];
  const pt=(a,b)=>a.toFixed(2)+','+b.toFixed(2);
  const points=corners=>corners.map(v=>pt(...v)).join(' ');
  function polygon(corners,fill,stroke='#29445a',size=1.5){
    return '<polygon points="'+points(corners)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+size+'" stroke-linejoin="round"/>';
  }
  function line(from,to,color,size,dash=''){
    return '<path d="M'+pt(...from)+' L'+pt(...to)+'" fill="none" stroke="'+color+'" stroke-width="'+size+'" stroke-linecap="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
  }
  function camera(x,y,scale){
    return '<g transform="translate('+pt(x,y)+') scale('+scale+')" stroke="#5f3995" stroke-width="1.8" stroke-linejoin="round"><path d="M-13-6h6l2-4h7l3 4h8V9h-26z" fill="#a983e4"/><circle r="5" cy="1" fill="white"/><circle r="2" cy="1" fill="#473164" stroke="none"/><path d="M8-3h3" stroke="white"/></g>';
  }
  function arrow(from,to){
    const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy);
    if(length<1)return '';
    const ux=dx/length,uy=dy/length, tail=[to[0]-8*ux,to[1]-8*uy];
    return line(from,tail,'#8754c5',2.8)+polygon([to,[tail[0]-4.3*uy,tail[1]+4.3*ux],[tail[0]+4.3*uy,tail[1]-4.3*ux]],'#8754c5','#8754c5',1);
  }
  function model(p) {
    const w=p.heights[0].length,d=p.heights.length;
    const uw=turn%2?d:w,vd=turn%2?w:d;
    const world=(x,y,z=0)=>project(...normal(x,y,w,d),z);
    const floor=(u,v)=>project(u,v,0);
    const pad=.22, rim=[floor(-pad,-pad),floor(uw+pad,-pad),floor(uw+pad,vd+pad),floor(-pad,vd+pad)];
    const lower=rim.map(([x,y])=>[x,y+6]);
    let art=polygon(lower,'#c5bada','#8c7fa9',1.5)+polygon([rim[0],rim[1],lower[1],lower[0]],'#cbbee1','#8c7fa9',1.2)+polygon([rim[1],rim[2],lower[2],lower[1]],'#b7a8d1','#8c7fa9',1.2)+polygon(rim,'#f0ebff','#9b8ab3',1.3);
    for(let i=0;i<=uw;i++)art+=line(floor(i,-pad),floor(i,vd+pad),'#d6cce7',.9);
    for(let j=0;j<=vd;j++)art+=line(floor(-pad,j),floor(uw+pad,j),'#d6cce7',.9);
    const piles=[],height=Array.from({length:vd},()=>Array(uw).fill(0));
    for(let y=0;y<d;y++)for(let x=0;x<w;x++){
      const h=Number(p.heights[y][x]);if(!h)continue;
      const [cu,cv]=normal(x+.5,y+.5,w,d);
      const u=Math.floor(cu),v=Math.floor(cv);
      height[v][u]=h;piles.push({u,v,h,color:Number(p.colors[y][x])});
    }
    piles.sort((a,b)=>(a.u-a.v)-(b.u-b.v));
    let blocks='';
    const bounds=rim.concat(lower);
    for(const {u,v,h,color} of piles){
      const ink=inks[color],front=height[v-1]?.[u]||0,right=height[v]?.[u+1]||0;
      const top=[project(u,v,h),project(u+1,v,h),project(u+1,v+1,h),project(u,v+1,h)];
      bounds.push(...top);
      for(let z=0;z<h;z++){
        const a=project(u,v,z),b=project(u+1,v,z),c=project(u+1,v+1,z);
        const at=project(u,v,z+1),bt=project(u+1,v,z+1),ct=project(u+1,v+1,z+1);
        if(z>=front)blocks+=polygon([a,b,bt,at],ink[2]);
        if(z>=right)blocks+=polygon([b,c,ct,bt],ink[3]);
      }
      blocks+=polygon(top,ink[1]);
    }
    const edges={front:[w/2,0,0,-1],back:[w/2,d,0,1],left:[0,d/2,-1,0],right:[w,d/2,1,0]};
    const minX=Math.min(...rim.map(a=>a[0])),maxX=Math.max(...rim.map(a=>a[0]));
    const center=floor(uw/2,vd/2);
    let labelsArt='';
    for(const [side,[x,y,dx,dy]] of Object.entries(edges)){
      const edge=world(x+.37*dx,y+.37*dy), outer=world(x+dx,y+dy);
      const rightSide=outer[0]>edge[0], isNear=outer[1]>edge[1];
      const tx=rightSide?maxX+21:minX-21;
      const ty=(isNear?Math.max(...rim.map(a=>a[1]))+5:Math.min(...rim.map(a=>a[1]))-3);
      const active=side===p.side, labelWidth=active?82:43, left=tx-labelWidth/2;
      const leaderFrom=[rightSide?left:left+labelWidth,ty];
      if(active)art+=arrow(leaderFrom,edge);
      else art+=line(leaderFrom,edge,'#a59ab6',1.3,'2 3');
      labelsArt+='<g><rect x="'+left+'" y="'+(ty-9)+'" width="'+labelWidth+'" height="19" rx="8" fill="'+(active?'#eee2ff':'#fff')+'" stroke="'+(active?'#9062c6':'#c9bed9')+'" stroke-width="'+(active?1.8:1)+'"/>';
      if(active){
        const vx=edge[0]-outer[0],vy=edge[1]-outer[1],len=Math.hypot(vx,vy);
        const ux=vx/len,uy=vy/len;
        labelsArt+=camera(left+12,ty,.58)+arrow([left+31-6*ux,ty-6*uy],[left+31+6*ux,ty+6*uy]);
      }
      labelsArt+='<text x="'+(tx+(active?16:0))+'" y="'+(ty+4)+'" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="11" fill="'+(active?'#51317b':'#675d77')+'">'+names[side]+'</text></g>';
      bounds.push([left-2,ty-12],[left+labelWidth+2,ty+13]);
    }
    art+=blocks+labelsArt;
    if(p.side==='top'){
      const highest=Math.min(...bounds.map(a=>a[1]));
      art+=camera(center[0],highest-25,.83)+arrow([center[0],highest-15],[center[0],highest+3]);
      bounds.push([center[0],highest-36]);
    }
    const x0=Math.min(...bounds.map(a=>a[0]))-5, y0=Math.min(...bounds.map(a=>a[1]))-5;
    const width=Math.max(...bounds.map(a=>a[0]))-x0+5, h=Math.max(...bounds.map(a=>a[1]))-y0+5;
    return {art,box:[x0,y0,width,h].join(' ')};
  }
  function pictureArt(key,maxLen=0){
    const rows=key.split('/'),w=rows[0].length,h=rows.length;
    const n=Math.max(w,h,maxLen),size=70/n,x0=(100-w*size)/2,y0=(100-h*size)/2;
    let art='<path d="M7 24V8h16m54 0h16v16m0 52v16H77m-54 0H7V76" fill="none" stroke="#d9cfe8" stroke-width="2" stroke-linecap="round"/>';
    rows.forEach((row,y)=>Array.from(row).forEach((v,x)=>{
      if(v==='0')return;
      art+='<rect x="'+(x0+x*size)+'" y="'+(y0+y*size)+'" width="'+size+'" height="'+size+'" fill="'+inks[v][0]+'" stroke="#29445a" stroke-width="'+Math.min(1.6,size*.073)+'" stroke-linejoin="round"/>';
    }));
    return art;
  }
  function summary(key){
    return key.split('/').map(row=>[...row].map(v=>v==='0'?'あき':inks[v][4]).join('・')).join('、');
  }
  function explanation(){
    const rows=correct.split('/');
    if(puzzle.side==='top'){
      const counts=rows.map(r=>r.replaceAll('0','').length);
      return 'うしろの れつから '+counts.join('こ、')+'こ みえるよ。';
    }
    const heights=[...rows[0]].map((_,x)=>rows.reduce((sum,row)=>sum+(row[x]!=='0'?1:0),0));
    return 'ひだりから '+heights.join('だん、')+'だんに みえるよ。';
  }
  function showDrawing(){
    const fig=el('Drawing'), direction=names[puzzle.side];
    if(photo){
      fig.setAttribute('viewBox','0 0 100 100');fig.innerHTML=pictureArt(correct);fig.setAttribute('aria-label',direction+'から みた しゃしん。'+summary(correct));
    } else{
      const image=model(puzzle);fig.setAttribute('viewBox',image.box);fig.innerHTML=image.art;
      fig.setAttribute('aria-label',direction+'に カメラが ある つみき。'+puzzle.heights.map((row,y)=>(y+1)+'れつめ '+[...row].map((h,x)=>Number(h)>0?inks[puzzle.colors[y][x]][4]+h+'だん':'あき').join('、')).join('。'));
    }
    el('Turns').hidden=photo;
    el('Toggle').textContent=photo?'つみきを みる':'しゃしんを みる';
    el('Toggle').setAttribute('aria-pressed',String(photo));
  }
  function recent(){
    const p=byId.get(last[level]);return p?.level===level?p:groups[level][0];
  }
  function pending(){return groups[level].filter(p=>missed.has(p.id));}
  function save(){
    try{localStorage.setItem(key,JSON.stringify({level,last,solved:[...solved],missed:[...missed],attempt:{id:puzzle.id,turn,picked,choices,photo}}));}catch{}
  }
  function questions(L) {return groups[L];}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>solved.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);review=false;level=L;start(list[N-1]);};
function start(p,attempt){
    report(p.level,questions(p.level).indexOf(p)+1);
    puzzle=p;level=p.level;last[level]=p.id;correct=projection(p);choices=[correct,...p.other];
    const a=attempt?.id===p.id?attempt:null;
    turn=Number.isInteger(a?.turn) && a.turn>=0 && a.turn<=3?a.turn:0;
    if(Array.isArray(a?.choices) && a.choices.length===choices.length && choices.every(k=>a.choices.includes(k))){
      choices=a.choices.slice();
    } else {
      for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
    }
    picked=choices.includes(a?.picked)?a.picked:null;
    photo=picked!==null && a?.photo!==false;
    draw();save();
  }
  function draw(){
    const all=groups[level],done=picked!==null;
    el('Name').textContent=names[puzzle.side]+'から みよう';
    el('LevelLabel').textContent=(review?'ふくしゅう · ':'')+labels[level];
    el('Number').textContent='もんだい '+(all.indexOf(puzzle)+1)+' / '+all.length;
    el('Ask').textContent='どの しゃしん？';
    showDrawing();
    const box=el('Choices');box.replaceChildren();box.style.setProperty('--choice-count',choices.length);
    const common=Math.max(...choices.flatMap(k=>{const r=k.split('/');return [r.length,r[0].length];}));
    choices.forEach((k,i)=>{
      const b=document.createElement('button');b.type='button';b.className='views-choice';b.dataset.viewsOption=k;b.disabled=done;
      const result=done?(k===correct?'correct':k===picked?'wrong':''):'';
      b.dataset.result=result;b.setAttribute('aria-label',(i+1)+'ばん。うえの だんから '+summary(k)+(result==='correct'?'。せいかい':result==='wrong'?'。えらんだ しゃしん':''));
      b.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+pictureArt(k,common)+'</svg>';
      if(result){const s=document.createElement('span');s.className='views-mark';s.setAttribute('aria-hidden','true');s.textContent=result==='correct'?'✓':'×';b.append(s);}
      box.append(b);
    });
    el('Actions').hidden=!done;
    el('Notice').className='notice'+(done?(picked===correct?' good':' wrong'):'');
    el('Notice').textContent=done?(picked===correct?'せいかい！ ':'おしい！ ')+explanation():puzzle.side==='top'?'まうえの しゃしんは、「まえ」が した だよ。':'カメラと おなじ むきから みた しゃしんを タップしよう。';
    el('Score').textContent=all.filter(q=>solved.has(q.id)).length+' / '+all.length;
    el('Levels').innerHTML=labels.slice(1).map((name,i)=>'<button type="button" class="level" data-views-level="'+(i+1)+'" aria-pressed="'+(i+1===level)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+name+'<span class="lvl-check" aria-hidden="true">'+(i+1===level?'✓':'')+'</span></button>').join('');
    showQuestionRange(el('Picks'),all,puzzle.id,(visible,first)=>{
    el('Picks').replaceChildren();visible.forEach((q,withinPage)=>{
      const i=first+withinPage;
      const b=document.createElement('button');b.type='button';b.className='pick';b.dataset.viewsId=q.id;
      const mark=missed.has(q.id)?'review':solved.has(q.id)?'good':'';b.dataset.mark=mark;b.setAttribute('aria-pressed',String(q.id===puzzle.id));b.setAttribute('aria-label',(i+1)+'もんめ'+(mark==='review'?' ふくしゅう':mark==='good'?' せいかい':''));
      b.innerHTML=(i+1)+'<span class="mark" aria-hidden="true">'+(mark==='review'?'↻':mark==='good'?'✓':'')+'</span>';el('Picks').append(b);
    });
    });
    const count=pending().length;el('ReviewCount').textContent=count;el('Review').disabled=!review && !count;el('Review').setAttribute('aria-pressed',String(review));el('ReviewLabel').textContent=review?'ふくしゅうを おわる':'ふくしゅう';
    el('Next').textContent=review?(count?'つぎの ふくしゅう':'れんしゅうに もどる'):'つぎの もんだい';
  }
  el('Choices').addEventListener('click',e=>{
    const k=e.target.closest('[data-views-option]')?.dataset.viewsOption;
    if(picked!==null || !choices.includes(k))return;
    picked=k;photo=true;
    if(k===correct){solved.add(puzzle.id);grade(true);missed.delete(puzzle.id);tone([523,659,784]);}
    else{missed.add(puzzle.id);grade(false);tone([392,349]);}
    draw();save();if(e.detail===0)el('Next').focus();
  });
  el('Turn').addEventListener('click',()=>{if(!photo){turn=(turn+1)%4;showDrawing();save();}});
  el('Toggle').addEventListener('click',()=>{if(picked!==null){photo=!photo;showDrawing();save();}});
  el('Retry').addEventListener('click',()=>{if(picked!==null)start(puzzle);});
  el('Next').addEventListener('click',()=>{
    if(picked===null)return;
    const all=groups[level],index=all.indexOf(puzzle);
    if(review){const left=pending();if(left.length){start(left.find(p=>all.indexOf(p)>index)||left[0]);return;}review=false;}
    start(all[(index+1)%all.length]);
  });
  el('Levels').addEventListener('click',e=>{
    const n=Number(e.target.closest('[data-views-level]')?.dataset.viewsLevel);
    if(!groups[n]?.length || level===n)return;
    level=n;review=false;start(recent());if(e.detail===0)el('Levels').querySelector('[aria-pressed=true]').focus();
  });
  el('Picks').addEventListener('click',e=>{
    const q=byId.get(e.target.closest('[data-views-id]')?.dataset.viewsId);
    if(!q || q===puzzle)return;review=false;start(q);if(e.detail===0)el('Picks').querySelector('[aria-pressed=true]').focus();
  });
  el('Review').addEventListener('click',()=>{if(review){review=false;start(puzzle);return;}const p=pending()[0];if(p){review=true;start(p);}});
  return {helpHTML,activate(){if(!puzzle)start(recent(),saved.attempt);}};
})();
