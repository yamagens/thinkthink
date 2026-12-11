"""Check the physical rotation control, unrestricted expert selection and its grading."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

os.chdir(Path(__file__).resolve().parents[1])

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url=os.getenv('CHECK_URL',f'http://127.0.0.1:{server.server_port}/')+'#assemble'
proxy={'server':os.environ['HTTPS_PROXY']} if os.getenv('CHECK_URL') and os.getenv('HTTPS_PROXY') else None
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),proxy=proxy,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1024,'height':620},has_touch=True,ignore_https_errors=bool(proxy))
    page.goto(url)
    page.wait_for_function('loaded')
    f=page.frames[-1]
    assert f.locator('[data-turn]').count()==0
    for level in range(2,5):
        page.select_option('#level',index=level-1)
        first=f.locator('[data-choice="0"]')
        turn=f.locator('[data-turn="0"]')
        image=first.locator('g[transform^=rotate]').first
        before=image.get_attribute('transform')
        turn.tap()
        assert first.get_attribute('aria-pressed')=='false'
        assert image.get_attribute('transform')!=before
        first.tap()
        steps=f.evaluate('bank.assemble[L][Q-1].kind?6:8')
        for _ in range(steps-1): turn.tap()
        assert image.get_attribute('transform')==before and first.get_attribute('aria-pressed')=='true'
        assert f.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
        if level<4: continue
        submit=f.locator('#controls button').last
        assert 'まい' not in f.locator('.prompt').text_content() and submit.inner_text()=='けってい'
        assert submit.is_enabled()
        for i in range(1,7):f.locator(f'[data-choice="{i}"]').tap()
        assert f.locator('[data-choice][aria-pressed=true]').count()==7
        submit.tap()
        assert f.locator('#msg').inner_text().startswith('×')
        f.locator('footer button').first.tap()
        answer=f.evaluate('bank.assemble[L][Q-1].answer')
        for i in answer:
            f.locator(f'[data-turn="{i}"]').tap()
            f.locator(f'[data-choice="{i}"]').tap()
        submit.tap()
        assert f.locator('#msg').inner_text().startswith('○')
    print('Rotation and expert selection OK')
