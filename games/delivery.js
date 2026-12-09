const PUZZLES = bank.delivery;
'use strict';
function distance(p,a,b){const u=p.points[a], v=p.points[b];return Math.hypot(v[0]-u[0],v[1]-u[1]);}
function shortest(p){
  const n=p.points.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),used=new Set();
  dist[p.start]=0;
  while(used.size<n){
    let at=-1;
    for(let i=0;i<n;i++) if(!used.has(i)&&(at===-1||dist[i]<dist[at])) at=i;
    if(at===-1||!Number.isFinite(dist[at])||at===p.goal)break;
    used.add(at);
    for(const [u,v] of p.edges){
      const next=u===at?v:v===at?u:-1;
      if(next<0||used.has(next))continue;
      const cost=dist[at]+distance(p,at,next);
      if(cost<dist[next]){dist[next]=cost;prev[next]=at;}
    }
  }
  const route=[];for(let v=p.goal;v!==-1;v=prev[v])route.push(v);
  return {route:route.reverse(),length:dist[p.goal]};
}
const group = () => PUZZLES.filter(p=>p.level===level);
const reviewGroup = () => group().filter(p=>missed.has(p.id));
const numberOf = p => group().findIndex(v=>v.id===p.id)+1;
function questions(L) {return PUZZLES.filter(p=>p.level===L);}
window.statuses=L=>questions(L).map(p=>{const ids=[p]; return ids.some(q=>missed.has(q.id))?-1:ids.some(q=>solved.has(q.id))?1:0;});
window.jump=(L,N)=>{const list=questions(L);reviewMode=false;level=L;openPuzzle(list[N-1]);};
function openPuzzle(p){
    report(p.level,questions(p.level).indexOf(p)+1);
  puzzle=p;last[level]=p.id;path=[p.start];answer=shortest(p);state='playing';showingBest=false;hint='';
  persist();render();
}
function renderMenu(){
  $('#levels').innerHTML=names.slice(1).map((name,i)=>'<button type="button" class="level" data-level="'+(i+1)+'" aria-pressed="'+(level===i+1)+'"><span class="lvl-art">'+leafBadge(i+1)+'</span>'+name+'<span class="lvl-check" aria-hidden="true">'+(level===i+1?'✓':'')+'</span></button>').join('');
  const all=group(),done=all.filter(p=>solved.has(p.id)).length;
  $('#progressText').textContent=done+' / '+all.length;
  $('#progressText').setAttribute('aria-label',all.length+'もんのうち '+done+'もん せいかい');
  showQuestionRange($('#picks'),all,puzzle.id,(visible,first)=>{
    $('#picks').innerHTML=visible.map((p,withinPage)=>{
      const i=first+withinPage;
    const review=missed.has(p.id),good=solved.has(p.id),mark=review?'review':good?'good':'';
    return '<button class="pick" data-id="'+p.id+'" data-mark="'+mark+'" aria-label="'+(i+1)+'もんめ'+(review?' ふくしゅう':good?' せいかい':'')+'" aria-pressed="'+(p.id===puzzle.id)+'">'+(i+1)+'<span aria-hidden="true" class="mark">'+(review?'↻':good?'✓':'')+'</span></button>';
  }).join('');
    });
  const count=reviewGroup().length;
  $('#reviewLabel').textContent=reviewMode?'ふくしゅうを おわる':'ふくしゅう';
  $('#reviewCount').textContent=count;$('#review').disabled=!reviewMode && count===0;
  $('#review').setAttribute('aria-pressed',String(reviewMode));
  $('#levelLabel').textContent=reviewMode?'ふくしゅう · '+names[level]:names[level];
  $('#puzzleNo').textContent='もんだい '+numberOf(puzzle)+' / '+all.length;
}
function drawEdges(p, edges){
  return edges.map(([a,b])=>'M'+p.points[a].join(' ')+'L'+p.points[b].join(' ')).join(' ');
}
function routeLine(route){return route.map((id,i)=>(i?'L':'M')+puzzle.points[id].join(' ')).join(' ');}
function sprite(name,x,y,size){
  return '<svg x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" viewBox="0 0 64 64" overflow="visible">'+ART[name]+'</svg>';
}
function markerText(x,y,t){
  const w=t==='スタート'?72:58;
  return '<g pointer-events="none" aria-hidden="true"><rect x="'+(x-w/2)+'" y="'+(y-10)+'" width="'+w+'" height="21" rx="10.5" fill="#ffffff" stroke="#8bbabe"/><text class="route-label" x="'+x+'" y="'+(y+5)+'">'+t+'</text></g>';
}
const map=$('#map');
map.innerHTML='<g aria-hidden="true" pointer-events="none">'+ART.background+'</g><g id="routes" pointer-events="none" aria-hidden="true"></g><g id="waypoints"></g><g id="characters" pointer-events="none" aria-hidden="true"></g><g id="hitLayer"></g>';
function renderMap(){
  if ($('#deliveryScreen').hidden) return;
  const road=drawEdges(puzzle,puzzle.edges), selected=routeLine(path), pos=path[path.length-1];
  const line=(d,stroke,width,extra='')=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>';
  let routes=line(road,'#6a879c',16)+line(road,'#b8d2e0',12)+line(road,'#ffffff',2,'stroke-dasharray="7 8"');
  if(path.length>1)routes+=line(selected,'#a24520',16)+line(selected,'#ff8046',12)+line(selected,'#ffffff',2);
  if(showingBest)routes+=line(routeLine(answer.route),'#ffffff',8)+line(routeLine(answer.route),'#007e68',5,'stroke-dasharray="8 7"');
  $('#routes').innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+routes+'</g>';
  $('#waypoints').innerHTML=puzzle.points.map(([x,y],i)=>{
    const taken=path.includes(i);
    return '<g transform="translate('+x+' '+y+')"><circle cy="2" r="16.3" fill="#5c5d3a" opacity=".17"/><circle r="15" fill="'+(taken?'#ff8046':'#ffffff')+'" stroke="'+(taken?'#ab4927':'#647e94')+'" stroke-width="3"/><circle r="'+(taken?4:3.3)+'" fill="'+(taken?'#ffffff':'#82a2b5')+'"/></g>';
  }).join('');
  const [sx,sy]=puzzle.points[puzzle.start],[gx,gy]=puzzle.points[puzzle.goal],[cx,cy]=puzzle.points[pos];
  let actors=markerText(sx,sy+41,'スタート')+markerText(gx,gy+41,'ポスト')+sprite('mailbox',gx,gy-3,66);
  if(pos!==puzzle.goal)actors+=sprite('squirrel',cx,cy-6,70);
  else if(state==='correct')actors+='<g transform="translate('+(gx+23)+' '+(gy-22)+')"><circle r="12" fill="#367557" stroke="#ffffff" stroke-width="2"/><path d="m-5 0 3 3 7-7" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>';
  $('#characters').innerHTML=actors;
  const transform=map.getScreenCTM(), scale=transform?Math.hypot(transform.a,transform.b):1;
  // Keep a 44px diameter on tablets. For a very small screen partition close targets by limiting each radius.
  const radius=Math.min(39,Math.max(23,22/Math.max(.1,scale)));
  $('#hitLayer').innerHTML=puzzle.points.map(([x,y],i)=>{
    const special=i===puzzle.goal||i===pos;
    const label=i===puzzle.goal?'ポスト':i===puzzle.start?'スタート':'まる '+(i+1);
    return '<g class="step" transform="translate('+x+' '+y+')" role="button" aria-label="'+label+'" data-node="'+i+'" tabindex="'+(state==='playing'?0:-1)+'"><circle class="focus-halo" r="'+(radius-2)+'" fill="transparent" stroke="none"/><circle r="'+(special?Math.max(radius,34):radius)+'" fill="transparent"/>'+(i===puzzle.goal||i===puzzle.start?'<rect x="-34" y="29" width="68" height="25" rx="10" fill="transparent"/>':'')+'</g>';
  }).join('');
}
function actualLength(){return path.slice(1).reduce((s,b,i)=>s+distance(puzzle,path[i],b),0);}
function renderStatus(){
  const correct=state==='correct',wrong=state==='wrong',playing=state==='playing';
  const msg=hint||(correct?'せいかい！ いちばん みじかい みちで とどいたよ。':wrong?(showingBest?'みどりの てんせんが、いちばん みじかい みちだよ。':'とどいたよ！ もっと みじかい みちが あるよ。'):path.length===1?'りすから つながっている まるを タップしよう。':'つぎの まるか、つながっている ポストを タップしよう。');
  const notice=$('#notice');notice.className='notice '+(correct?'good':wrong?'wrong':'');notice.innerHTML=icon(correct?'check':wrong?'letter':'tap')+'<span>'+msg+'</span>';
  $('#undo').hidden=!playing;$('#undo').disabled=path.length<2;
  $('#reset').hidden=false;$('#reset').disabled=playing && path.length===1;
  $('#reset span:last-child').textContent=playing?'はじめから':'もういちど';
  $('#compare').hidden=!wrong;$('#compareLabel').textContent=showingBest?'くらべるのを やめる':'みちを くらべる';$('#compare').setAttribute('aria-pressed',String(showingBest));
  const panel=$('#comparePanel');panel.hidden=!showingBest;
  if(showingBest)panel.innerHTML=[['えらんだ みち',100,''],['みじかい みち',100*answer.length/actualLength(),'best']].map(([label,w,cls])=>'<div class="bar-row '+cls+'"><span>'+label+'</span><div class="bar-track"><div class="bar-fill" style="width:'+w+'%"></div></div></div>').join('');
  $('#next span').textContent=reviewMode?(reviewGroup().length===0?'れんしゅうに もどる':'つぎの ふくしゅう'):'つぎの もんだい';
}
function render(){renderMenu();renderMap();renderStatus();}
function tap(i,keyboard=false){
  if(state!=='playing')return;
  const current=path[path.length-1], previous=path[path.length-2];
  if(i===current)return;
  if(i===previous){undoMove();return;}
  if(!puzzle.edges.some(([a,b])=>a===current&&b===i || b===current&&a===i)){
    hint='りすから みちが つながっている まるを えらぼう。';renderStatus();return;
  }
  if(path.includes(i)){hint='もどりたい ときは「ひとつ もどる」を おしてね。';renderStatus();return;}
  path.push(i);hint='';
  if(i===puzzle.goal){
    if(Math.abs(actualLength()-answer.length)<.00001){state='correct';solved.add(puzzle.id);grade(true);missed.delete(puzzle.id);tone([523,659,784]);}
    else{state='wrong';missed.add(puzzle.id);grade(false);tone([440,349]);}
    persist();render();
    if(keyboard)$(state==='correct'?'#next':'#reset').focus();
  }else{
    tone([392+path.length*18]);renderMap();renderStatus();
    if(keyboard)$('#hitLayer [data-node="'+i+'"]').focus();
  }
}
function undoMove(){
  if(state!=='playing'||path.length<=1)return;
  path.pop();hint='';tone([330]);renderMap();renderStatus();
}
map.addEventListener('click',e=>{const node=e.target.closest('[data-node]');if(node)tap(Number(node.dataset.node));});
map.addEventListener('keydown',e=>{const node=e.target.closest('[data-node]');if(node && (e.key==='Enter'||e.key===' ')){e.preventDefault();tap(Number(node.dataset.node),true);}});
$('#undo').addEventListener('click',undoMove);
$('#reset').addEventListener('click',()=>openPuzzle(puzzle));
$('#compare').addEventListener('click',()=>{if(state!=='wrong')return;showingBest=!showingBest;hint='';renderMap();renderStatus();});
$('#next').addEventListener('click',()=>{
  const all=group();let pool=reviewMode?reviewGroup():all;
  if(!pool.length){reviewMode=false;pool=all;}
  const currentIndex=all.indexOf(puzzle);
  openPuzzle(pool.find(p=>all.indexOf(p)>currentIndex)||pool[0]);
});
$('#levels').addEventListener('click',e=>{
  const b=e.target.closest('[data-level]');if(!b)return;
  const to=Number(b.dataset.level);if(to===level)return;
  level=to;reviewMode=false;openPuzzle(group().find(p=>p.id===last[level])||group()[0]);
});
$('#picks').addEventListener('click',e=>{
  const b=e.target.closest('[data-id]');if(!b)return;
  reviewMode=false;openPuzzle(group().find(p=>p.id===b.dataset.id));
});
$('#review').addEventListener('click',()=>{
  if(reviewMode){reviewMode=false;openPuzzle(puzzle);return;}
  const pool=reviewGroup();if(!pool.length)return;
  reviewMode=true;openPuzzle(pool[0]);
});
let resizeFrame;
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(renderMap);});
renderSound();openPuzzle(group().find(p=>p.id===last[level])||group()[0]);
