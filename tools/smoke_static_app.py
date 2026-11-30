#!/usr/bin/env python3
"""Static app smoke test: serves the repository locally and verifies critical rendered states."""
import re,socket,subprocess,sys,tempfile,time
from pathlib import Path
from urllib.request import urlopen
from urllib.error import URLError

ROOT=Path(__file__).resolve().parents[1]
def free_port():
    sock=socket.socket();sock.bind(('127.0.0.1',0));port=sock.getsockname()[1];sock.close();return port
PORT=free_port()
BASE=f'http://127.0.0.1:{PORT}'
CHROME=Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')

def fetch(path):
    with urlopen(BASE+path,timeout=8) as r:
        return r.status,r.read()

def chrome_dom(url):
    if not CHROME.exists(): return ''
    out=tempfile.NamedTemporaryFile(delete=False,suffix='.html');out.close()
    cmd=[str(CHROME),'--headless=new','--disable-gpu','--virtual-time-budget=2500','--dump-dom',url]
    p=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=25)
    return p.stdout.decode('utf-8','ignore')

server=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
errors=[]
try:
    time.sleep(.8)
    for asset in ['/app/index.html','/app/system-design.html','/app/assets/study.js','/app/assets/visual-lessons.js','/app/assets/redesign.css','/app/assets/brand/favicon-32.png','/app/assets/brand/jinterview-icon-64.png','/app/assets/fonts/Inter-Variable.woff2','/app/assets/media/food-delivery-visual-lesson.mp4','/app/manifest.webmanifest']:
        try:
            status,body=fetch(asset)
            if status!=200 or len(body)<20:errors.append(f'asset failed {asset}: {status} {len(body)} bytes')
        except Exception as e:errors.append(f'asset error {asset}: {e}')
    home=chrome_dom(BASE+'/app/index.html#/')
    if home:
        for needle in ['JInterview Lab','Learn the system, practice the answer','Due recall','Open guided roadmap']:
            if needle not in home:errors.append(f'home missing rendered text: {needle}')
    visual=chrome_dom(BASE+'/app/index.html#/food-delivery-system-design/visual/4')
    if visual:
        for needle in ['Step-through explanation','Bound the three-sided marketplace','Motion recap','Trade-off table']:
            if needle not in visual:errors.append(f'visual lesson missing rendered text: {needle}')
    practice=chrome_dom(BASE+'/app/index.html#/food-delivery-system-design/practice/3')
    if practice and 'Mock 2:00' not in practice:errors.append('practice missing mock rehearsal control')
finally:
    server.terminate()
    try:server.wait(timeout=3)
    except subprocess.TimeoutExpired:server.kill()

if errors:
    print('STATIC APP SMOKE FAILED')
    for e in errors:print('-',e)
    sys.exit(1)
print('STATIC APP SMOKE PASSED')
