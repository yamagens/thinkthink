const progressKey='komorebi.v2';
const legacyKeys=['paths.v1','shapes.v1','shapes.v2','picture-match.v1','pattern-match.v1','cuts.v1','wires.v1','bulbs.v1','ice.v1','views.v1'].map(x=>'komorebi-post.'+x);
const keys=[progressKey,...legacyKeys,'komorebi-extra-score','fiveGameStats'];
let progress={};
try{progress=JSON.parse(localStorage.getItem(progressKey))||{}}catch{}
function saveProgress(){
 try{localStorage.setItem(progressKey,JSON.stringify(progress))}
 catch{notify('保存できません。記録を書き出してください。')}
}
function recordKey(){
 if(active.id==='assemble'&&difficulty>1)return 'assemble-v2/'+difficulty;
 return (active.id==='maze'?'maze-v2':active.id)+'/'+difficulty;
}
function rows(){return progress[recordKey()]||={}}
function migrate(){
 const old=frame.contentWindow.statuses?.(difficulty);
 if(!old)return;
 const data=rows();
 old.forEach((state,i)=>{if(state&&!data[i+1])data[i+1]=[state,0,0,0]});
 saveProgress();
}
function storeResult(ok,ms){
 const data=rows(),last=data[number]||[0,0,0,0];
 data[number]=[ok?1:-1,last[1]+1,ms,last[3]+ms];
 saveProgress();
}
function exportData(){
 const data={[progressKey]:progress};
 for(const key of keys.slice(1)){
  const value=localStorage.getItem(key);
  if(value!==null)data[key]=JSON.parse(value);
 }
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'komorebi-2',data})],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='komorebi-'+new Date().toISOString().slice(0,10)+'.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function valid(data){
 if(!data||!Object.hasOwn(data,progressKey)||!data[progressKey]||typeof data[progressKey]!=='object'||Array.isArray(data[progressKey]))return false;
 for(const [k,v] of Object.entries(data)){
  if(!keys.includes(k)||!v||typeof v!=='object')return false;
  if(k==='komorebi-extra-score'){if(!Array.isArray(v)||v.length!==2||!v.every(Number.isSafeInteger))return false}
  else if(Array.isArray(v))return false;
  if(k==='fiveGameStats'&&Object.values(v).some(a=>!Array.isArray(a)||a.length!==2||!a.every(Number.isSafeInteger)))return false;
  for(const field of ['solved','good','missed'])if(field in v&&!Array.isArray(v[field]))return false;
 }
 for(const [k,book] of Object.entries(data[progressKey])){
  if((!/^maze-v2\/[1-4]$/.test(k)&&!/^assemble-v2\/[2-4]$/.test(k)&&!catalog.some(g=>[1,2,3,4].some(l=>k===g.id+'/'+l)))||!book||typeof book!=='object'||Array.isArray(book))return false;
  for(const [n,r] of Object.entries(book)){
   if(!/^[1-9]\d{0,2}$/.test(n)||+n>200||!Array.isArray(r)||r.length!==4||![-1,1].includes(r[0])||!r.slice(1).every(x=>Number.isSafeInteger(x)&&x>=0))return false;
  }
 }
 return true;
}
async function importData(file){
 if(!file)return;
 try{
  const {format,data}=JSON.parse(await file.text());
  if(format!=='komorebi-2'||!valid(data))throw Error();
  if(!confirm('現在の全ゲームの記録を、ファイルの内容に置き換えますか？'))return;
  const before=keys.map(k=>localStorage.getItem(k));
  try{
   keys.forEach(k=>localStorage.removeItem(k));
   for(const [k,v] of Object.entries(data))localStorage.setItem(k,JSON.stringify(v));
  }catch(e){
   keys.forEach(k=>localStorage.removeItem(k));
   before.forEach((v,i)=>{if(v!==null)localStorage.setItem(keys[i],v)});throw e;
  }
  location.reload();
 }catch{alert('読み込めません。ファイル形式と空き容量を確認してください。')}
}
