"""Run against a local, isolated static server. No existing browser data is used."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import os,tempfile
os.chdir(Path(__file__).resolve().parents[1])
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
# Test-only hooks expose the original solution to the test driver.
hooks={
 'delivery':'answer.route.slice(1).forEach(i=>click("[data-node=\\""+i+"\\"]"))',
 'shapes':'current.solutions[0].forEach(i=>click("#shapeMosaic [data-piece=\\""+i+"\\"]"));click("#shapeSubmit")',
 'pictures':'puzzle.solution.forEach(s=>click("#pictureScreen [data-piece=\\""+s+"\\"]"))',
 'cuts':'click("[data-cut-option=\\""+puzzle.solution+"\\"]")',
 'views':'click("[data-views-option=\\""+correct+"\\"]")',
 'wires':'p.solution.flat().forEach(i=>click("[data-wire-cell=\\""+i+"\\"]"))',
 'bulbs':'p.solution.slice(1).forEach(i=>click("[data-bulbs-cell=\\""+i+"\\"]"))',
 'ice':'[...puzzle.solution].forEach(d=>click("[data-ice-dir="+d+"]"))'
}
def instrument(route):
 path=Path('games')/route.request.url.split('?')[0].split('/')[-1]
 s=path.read_text()
 if path.stem in hooks:
  s=s.replace('window.statuses=',"""window.solve=()=>{const click=s=>document.querySelector(s).dispatchEvent(new MouseEvent('click',{bubbles:true}));"""+hooks[path.stem]+"};window.statuses=")
 if path.stem=='square':s=s.replace('answer = sol;',"""answer = sol;window.solve=()=>p.forEach((q,i)=>{if(sol.split(';').includes(key(q)))document.querySelector('[data-i="'+i+'"]').onclick()});""")
 if path.stem=='set1':s=s.replace("let a=shuffle(items);","let a=shuffle(items);window.solve=()=>$('choices').children[a.indexOf(truth)].click();")
 if path.stem=='maze':
  s=s.replace('function draw()', '''window.solve=()=>{
   const queue=[[0]],seen=new Set([0]);
   for(const route of queue){
    if(route.at(-1)===target){
     for(const b of route.slice(1))art.querySelector(`[data-cell="${b}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}));
     return;
    }
    for(const [a,b] of edges)if(a===route.at(-1)&&!seen.has(b)){seen.add(b);queue.push([...route,b])}
   }
  };function draw()''')
 if path.stem=='pass':s=s.replace('function answer(v)', 'window.solve=()=>controls.children[+!ok].click();function answer(v)')
 if path.stem=='cubes':s=s.replace('let v = 0;', 'let v = 0;window.solve=()=>{for(let i=0;i<a.length;i++)controls.children[2].click();controls.children[3].click()};')
 if path.stem=='join':s=s.replace("el.className = 'choice';","if(ok)window.solve=()=>el.click();el.className = 'choice';")
 if path.stem=='reversi':s=s.replace('function play(i)', 'window.solve=()=>solution.forEach(play);function play(i)')
 route.fulfill(body=s,content_type='application/javascript')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1133,'height':650},has_touch=True,reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/games/*.js*',instrument)
 p.goto(url)
 count=0
 for i in range(17):
  if i:
   p.click('#menu');p.locator('#list button').nth(i).click()
  p.wait_for_function('loaded',timeout=8000)
  for l in range(1,5):
   p.select_option('#level',index=l-1)
   p.fill('#num','200');p.click('#goto button')
   try:
    assert p.evaluate('[difficulty,number]')==[l,200]
    assert p.evaluate('frame.contentWindow.statuses?.(difficulty).length??200')==200
    p.evaluate('frame.contentWindow.solve()')
    assert p.evaluate('rows()[200]?.[0]')==1,errors
    count+=1
    for size in [(1133,650),(1024,620)]:
     p.set_viewport_size(dict(zip(['width','height'],size)))
     diff=p.evaluate('''()=>{let w=frame.contentWindow,d=w.document.documentElement;return [d.scrollHeight-w.innerHeight,d.scrollWidth-w.innerWidth,document.documentElement.scrollWidth-innerWidth]}''')
     if max(diff)>1:print('overflow',i,l,size,diff)
   except Exception as e:print('FAIL',i,l,str(e)[:170],errors[-2:])
   p.click('#next');assert p.evaluate('number')==1
  print('game',i+1,'total',count,flush=True)
 p.frame_locator('iframe').locator('#controls button').first.click()
 p.select_option('#mode',index=2)
 assert p.evaluate('number')==2
 p.select_option('#mode',index=1)
 assert p.evaluate('number')!=2
 p.evaluate("selectGame('cubes')");p.wait_for_function('loaded')
 p.frame_locator('iframe').locator('#controls button').last.click()
 p.click('#next');p.select_option('#mode',index=3)
 assert p.evaluate('number===1&&rows()[1][0]===-1&&rows()[1][2]>0')
 p.click('#stats')
 with p.expect_download() as event:p.click('#save')
 path=event.value.path()
 p.evaluate('localStorage.clear()')
 p.on('dialog',lambda d:d.accept())
 with p.expect_navigation():p.set_input_files('#file',path)
 p.wait_for_function('loaded')
 assert p.evaluate('rows()[1][0]===-1')
 print('roundtrip OK',count,errors)
 assert count==68 and not errors
