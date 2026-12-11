// The parent owns navigation and progress. Each frame loads only its own engine.
const entry=parent.currentGame();
const initialGame=window.initialGame=entry.key;
const bank={};
function report(l,n){parent.begin(window,l,n)}
function grade(ok){parent.result(window,ok)}
function script(path){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=path;tag.onload=resolve;tag.onerror=()=>reject(Error(path));document.head.append(tag);
 });
}
async function json(path){
 const res=await fetch('../data/'+path);
 if(!res.ok)throw Error(path);
 return res.json();
}
async function boot(){
 const {id,group}=entry;
 if(group){
  if(id==='maze')bank.maze=await Promise.all([1,2,3,4].map(l=>json('maze/'+l+'.json')));
  if(['assemble','tilecount','roadtrace'].includes(id)){
   bank[id]=await Promise.all([1,2,3,4].map(level=>json(id+'/'+level+'.json'+(id==='assemble'?'?v=2.3.0':''))));
   if(id!=='roadtrace')await script('silhouettes.js');
  }
  await script(id+'.js'+(id==='assemble'?'?v=2.3.0':id==='overlay'?'?v=2.2.0':''));
  window.runGame=window[({cubes:'cubesGame',join:'joinGame',pass:'passGame'})[id]||id];
  await script('set'+group+'.js?v=2.2.0');
 }else{
  const type=id==='patterns'?'pictures':id;
  const [prefix,api,files]={
   delivery:['delivery',null,['delivery']],
   shapes:['shape','ShapeGame',['shapeBase','shapeVariants','expert','expertVariants','shapes']],
   pictures:['picture','PictureGame',['pictures','patterns','subjects','motifs','pictureRecipes','patternRecipes']],
   cuts:['cut','CutGame',['cuts','models','sections']],
   bulbs:['bulbs','BulbsGame',['bulbs']],ice:['ice','IceGame',['ice']],
   wires:['wire','WireGame',['wires']],views:['views','ViewsGame',['views']]
  }[type];
  const manifest=await json('index.json');
  await Promise.all(files.map(async name=>{
   bank[name]=(await Promise.all(manifest[name].map(path=>json(path.slice(5))))).flat();
  }));
  document.getElementById('deliveryScreen').hidden=true;
  document.getElementById(prefix+'Screen').hidden=false;
  await script('common.js');
  await script(type+'.js');
  if(api){
   document.getElementById('gameHelp').innerHTML=window[api].helpHTML;
   window[api].activate(type==='pictures'?id:undefined);
  }
  document.querySelectorAll('.picture-kinds a').forEach(a=>a.onclick=e=>{e.preventDefault();parent.selectGame(a.hash.slice(1))});
 }
 if(!window.jump)throw Error(id);
 document.addEventListener('click',e=>{
  if(e.target.closest('[id$="Next"],#next,[onclick^="next("],[onclick*="%200"]')){
   e.preventDefault();e.stopImmediatePropagation();parent.advance();
  }
 },true);
 parent.ready(window);
}
addEventListener('error',e=>parent.failed(window,e.message));
boot().catch(e=>{console.error(e);parent.failed(window,e.message)});
