import os,sys
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=browser.new_page(viewport={'width':1024,'height':620},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'#overlay');p.wait_for_function('loaded')
 f=p.frames[-1]
 for l in range(4):
  f.evaluate('''l=>{for(let n=1;n<=200;n++){jump(l+1,n);for(const s of document.querySelectorAll('#board svg,#choices svg')){const box=s.querySelector('rect');for(const ln of s.querySelectorAll('line')){for(let a of ['x1','y1','x2','y2']){let v=+ln.getAttribute(a);if(v<=+box.getAttribute('x')+6||v>=+box.getAttribute('width')+ +box.getAttribute('x')-6)throw Error('border')}}}}}''',l)
 for id in ['assemble','tilecount','roadtrace']:
  p.click('#menu');p.locator('#list button').nth({'assemble':17,'tilecount':18,'roadtrace':19}[id]).click()
  p.wait_for_function('loaded');f=p.frames[-1]
  for level in range(1,5):
   p.select_option('#level',index=level-1)
   assert f.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
   if id in ['assemble','tilecount']:
    for correct in [False,True]:
     f.evaluate('''correct=>{
      jump(L+1,1);
      const puzzle=bank[entry.id][L][Q-1];
      if(entry.id==='assemble'){
       let picks=puzzle.answer.slice();
       if(!correct)picks[0]=puzzle.choices.findIndex((_,i)=>!picks.includes(i));
       picks.forEach(i=>art.querySelector('[data-choice="'+i+'"]').onclick());
      }else{
       const b=Array.from(controls.children).find(el=>el.textContent.endsWith('まい')&&(parseInt(el.textContent)===puzzle.tiles.length)===correct);
       b.click();
      }
      if(done||controls.lastElementChild.disabled)throw Error('premature confirmation');
      controls.lastElementChild.click();
      if(!done||msg.textContent.startsWith('○')!==correct)throw Error('score');
     }''',correct)
   else:
    # Send actual touch input through the browser. Lift halfway and resume at the car.
    points=f.evaluate('''()=>{const q=bank.roadtrace[L][Q-1], b=art.querySelector('svg'), m=b.getScreenCTM(), delta=[[0,-1],[1,0],[0,1],[-1,0]];let [x,y,d]=q.start,out=[];for(let i=0;i<30;i++){const pt=new DOMPoint((x+1)*66+38,(y+1)*66+38).matrixTransform(m);out.push([pt.x,pt.y]);if(i){if(x<0||x>=q.cols||y<0||y>=q.rows)return out;d=(d+q.rules[q.signs[y*q.cols+x]]+4)%4}x+=delta[d][0];y+=delta[d][1]}}''')
    offset=p.locator('iframe').bounding_box()
    c=p.context.new_cdp_session(p)
    def touch(t,point=None):
     data=[] if point is None else [dict(x=point[0]+offset['x'],y=point[1]+offset['y'],id=1)]
     c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':data})
    touch('touchStart',points[0])
    for i,(a,b) in enumerate(zip(points,points[1:])):
     for k in range(1,4):touch('touchMove',[a[j]+(b[j]-a[j])*k/3 for j in (0,1)])
     if i==1:touch('touchEnd');touch('touchStart',b)
    touch('touchEnd')
    assert f.evaluate("done&&msg.textContent.startsWith('○')"),f.locator('#msg').inner_text()
   assert p.evaluate('rows()[1][0]===1')
  print(id,'OK',flush=True)
  for level in range(4):
   f.evaluate('''level=>{for(let i=1;i<=200;i++){jump(level+1,i);const q=bank[entry.id][L][Q-1];if(entry.id==='assemble'){q.answer.forEach(i=>art.querySelector('[data-choice="'+i+'"]').onclick());controls.lastElementChild.click()}else if(entry.id==='tilecount'){Array.from(controls.children).find(b=>b.textContent===q.tiles.length+'まい').click();controls.lastElementChild.click()}else{let [x,y,d]=q.start;const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],delta=[[0,-1],[1,0],[0,1],[-1,0]];for(let i=0;i<30&&!done;i++){if(i)d=(d+q.rules[q.signs[y*q.cols+x]]+4)%4;art.querySelector('svg').dispatchEvent(new KeyboardEvent('keydown',{key:keys[d],bubbles:true}));x+=delta[d][0];y+=delta[d][1]}}if(!done||!msg.textContent.startsWith('○'))throw Error(entry.id+' '+Q)}}''',level)
 print('errors',errors,flush=True)
 assert not errors
