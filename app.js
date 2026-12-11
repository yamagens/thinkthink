const el=id=>document.getElementById(id);
let active,frame,difficulty=1,number=1,loaded=false,startTime,elapsed,finished,noticeTimer;
function currentGame(){return active}
function notify(message,keep=false){
 clearTimeout(noticeTimer);el('notice').textContent=message;el('notice').hidden=false;
 if(!keep)noticeTimer=setTimeout(()=>el('notice').hidden=true,2700);
}
function failed(w,message){if(w===frame.contentWindow){loaded=false;notify('読み込めませんでした。ゲームを選び直してください。',true);console.error(message)}}
function selectGame(id){
 active=catalog.find(x=>x.id===id)||catalog[0];loaded=false;
 el('games').close();el('title').textContent=active.title;el('score').textContent='';
 document.title=active.title+'｜こもれび郵便局';
 el('mode').selectedIndex=0;
 document.querySelectorAll('#list button').forEach((b,i)=>b.setAttribute('aria-current',catalog[i]===active));
 history.replaceState(null,'','#'+active.id);
 frame=document.createElement('iframe');frame.title=active.title;
 frame.src='games/'+(active.group?'set'+active.group:'boards')+'.html'+(active.group?'?v=2.3.0':'');
 notify('よみこみ中…',true);
 document.querySelector('main').replaceChildren(frame);
}
function ready(w){
 if(w!==frame.contentWindow)return;
 loaded=true;el('notice').hidden=true;migrate();update();
}
function begin(w,l,n){
 if(w!==frame.contentWindow)return;
 difficulty=l;number=n;startTime=performance.now();elapsed=0;finished=false;
 if(loaded){migrate();update()}
}
function pause(){
 if(startTime!=null){elapsed+=performance.now()-startTime;startTime=null}
}
function resume(){if(!document.hidden&&!document.querySelector('dialog[open]')&&startTime==null)startTime=performance.now()}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
function result(w,ok){
 if(w!==frame.contentWindow||finished)return;
 finished=true;pause();storeResult(ok,Math.round(elapsed));update();
}
function update(){
 el('level').selectedIndex=difficulty-1;el('num').value=number;
 const values=Object.values(rows());
 el('score').textContent='正解 '+values.filter(x=>x[0]===1).length+'　未回答 '+(200-values.length)+'　誤答 '+values.filter(x=>x[0]===-1).length;
}
function jump(l,n){if(loaded&&Number.isInteger(n)&&n>=1&&n<=200)frame.contentWindow.jump(l,n)}
function advance(first=false){
 if(!loaded)return;
 const mode=el('mode').selectedIndex,book=rows();
 let pool=Array.from({length:200},(_,i)=>i+1).filter(n=>mode===2?!book[n]:mode===3?book[n]?.[0]===-1:true);
 if(!pool.length){notify('この難易度に対象の問題はありません。');el('mode').selectedIndex=0;return}
 const n=mode===1?((number+Math.floor(Math.random()*199))%200)+1:first?pool[0]:pool.find(x=>x>number)||pool[0];
 jump(difficulty,n);
}
function modal(id){pause();el(id).showModal()}
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('.close').onclick=()=>d.close();d.addEventListener('close',resume);
}
catalog.forEach((game,i)=>{
 const button=document.createElement('button');button.textContent=(i+1)+'　'+game.title;
 button.onclick=()=>selectGame(game.id);el('list').append(button);
});
el('menu').onclick=()=>{
 const sound=frame.contentDocument?.getElementById('sound');
 el('sound').hidden=!!active.group||!sound;
 if(sound){
  const label=()=>el('sound').textContent='効果音 '+(sound.getAttribute('aria-pressed')==='true'?'あり':'なし');
  label();el('sound').onclick=()=>{sound.click();label()};
 }
 modal('games');
};
el('level').onchange=()=>{jump(el('level').selectedIndex+1,1);if(el('mode').selectedIndex)advance(true)};
el('goto').onsubmit=e=>{e.preventDefault();el('mode').selectedIndex=0;jump(difficulty,+el('num').value)};
el('mode').onchange=()=>{if(el('mode').selectedIndex)advance(true)};
el('prev').onclick=()=>{el('mode').selectedIndex=0;jump(difficulty,number===1?200:number-1)};
el('next').onclick=()=>advance();
el('help').onclick=()=>{
 if(!loaded)return;
 if(!active.group){
  const doc=frame.contentDocument;pause();doc.getElementById('instructions').addEventListener('close',resume,{once:true});doc.getElementById('help').click();return;
 }
 el('guide').querySelector('p').textContent={
 assemble:'みほんと おなじ かたちになる かけらを えらんで けっていしよう。やさしいは むきが そのまま。ふつうからは「まわす」で むきを かえられるよ。うらがえしは できないよ。たつじんは つかう まいすうも かんがえよう。',
 tilecount:'ひだりの さんかくを すきまなく ならべると、みぎの かたちに なるよ。なんまい いるか えらんで けっていしよう。',
 roadtrace:'くるまから ゆびで なぞろう。こうさてんでは、きごうを みて、くるまの むきから みぎ・ひだり・まっすぐに すすもう。ゆびを はなしたら、くるまから つづけられるよ。',
 square:'ましかくの かどになる てんを 4つ えらぼう。',extend:'せんを まっすぐ のばしたら どんな かたちになるかな？',
 overlay:'2まいを かさねた ときの もようを えらぼう。',cubes:'ちがう むきから みた おなじ つみきだよ。ぜんぶで いくつかな？',
 maze:'やじるしの さきに ある となりの マスを タップしよう。したの ボタンでも すすめるよ。とおった あおい マスを タップすると、そこまで もどれるよ。どろぼうを つかまえよう！',join:'ふたつの かたちを あわせた ものを えらぼう。',
 reversi:'オレンジで はさんで、ぜんぶ オレンジに しよう。',pass:'つみきが そのまま かべの あなを とおれるか かんがえよう。'
 }[active.id];modal('guide');
};
el('stats').onclick=()=>{
 if(!loaded)return;
 el('summary').textContent=active.title+' ／ '+el('level').value+'　'+el('score').textContent;
 const total=frame.contentDocument.getElementById('score')?.textContent;
 el('legacy').textContent=active.group===1?'旧版を含む追加3ゲームの合計　'+total:active.group===2?'旧版を含むこの難易度の合計　'+total:'';
 if(active.id==='maze'||(active.id==='assemble'&&difficulty>1)){
  const old=Object.values(progress[active.id+'/'+difficulty]||{});
  if(old.length)el('legacy').textContent+=' ／ 旧問題の回答済み '+old.length+'問（新問題の成績とは別に保存）';
 }
 const body=document.querySelector('tbody');body.replaceChildren();
 const sec=x=>(x/1000).toFixed(1)+'秒';
 for(const [n,[s,count,last,total]] of Object.entries(rows())){
  const tr=body.insertRow();for(const text of [n,s===1?'○ 正解':'× 復習',count||'旧版',count?sec(last):'—',count?sec(total):'—'])tr.insertCell().textContent=text;
  tr.onclick=()=>{el('records').close();jump(difficulty,+n)};
 }
 modal('records');
};
el('save').onclick=exportData;
el('restore').onclick=()=>el('file').click();
el('file').onchange=e=>{importData(e.target.files[0]);e.target.value=''};
selectGame(location.hash.slice(1));

function browse(page){
 const ranges=el('ranges'),numbers=el('numbers');
 ranges.replaceChildren();numbers.replaceChildren();
 for(let i=0;i<20;i++){
  const b=document.createElement('button');b.textContent=(10*i+1)+'〜'+(10*i+10);
  b.setAttribute('aria-current',i===page);b.onclick=()=>browse(i);ranges.append(b);
 }
 for(let n=page*10+1;n<=page*10+10;n++){
  const b=document.createElement('button'),state=rows()[n]?.[0]||0;
  b.textContent=n+(state===1?' ○':state===-1?' ×':'');b.dataset.result=state;
  b.setAttribute('aria-current',n===number);
  b.onclick=()=>{el('picker').close();el('mode').selectedIndex=0;jump(difficulty,n)};
  numbers.append(b);
 }
}
el('browse').onclick=()=>{if(loaded){browse(Math.floor((number-1)/10));modal('picker')}};
