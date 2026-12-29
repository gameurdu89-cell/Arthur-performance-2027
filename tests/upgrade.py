"""Tester une archive Bêta locale de confiance sans toucher aux données d'un navigateur existant."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import shutil
import sys
import json

with TemporaryDirectory() as temp,sync_playwright() as pw:
 root=Path(temp)/"v3"
 root.mkdir()
 with ZipFile(sys.argv[1]) as beta:
  for name in ['index.html','sw.js','manifest.json','icon-192.png','icon-180.png','icon-512.png']:
   (root/name).write_bytes(beta.read(name))
 class Handler(SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=temp))
 Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}/v3/"
 browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
 ctx=browser.new_context(reduced_motion="reduce")
 page=ctx.new_page()
 page.goto(url)
 page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 old=page.evaluate("""()=>{
 state.settings.intro=false;state.settings.volume=.55
 water(250);favorite(1);lockMeal(1);confirmMeal(1,meals(today)[1].id)
 state.weight.push({date:today,value:92.5})
 state.logs[today]={type:'Vélo',km:30,min:72,elev:null,hr:0,notes:"Essai"}
 state.measure.push({date:today,arm:30})
 state.prices.riz={value:3,date:today}
 state.extras[week]=[{name:'Sel',done:true}]
 toggle('riz',200)
 go('stats');save()
 return JSON.parse(localStorage.getItem('sportly-v3-beta01'))
 }""")
 oldMeals=page.evaluate("meals(today).map(r=>r.id)")
 shutil.copytree("v3",root,dirs_exist_ok=True)
 import time
 time.sleep(1.1)
 for path in root.iterdir():path.touch()
 page.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();if(r.installing)await new Promise(ok=>r.installing.addEventListener("statechange",ok,{once:true}))}""")
 page.close()
 p=ctx.new_page()
 p.goto(url)
 print(p.title(),p.evaluate("caches.keys()"))
 p.wait_for_selector('.hero',timeout=8000)
 assert p.evaluate("!blocked")
 new=p.evaluate("state")
 assert all(new[k]==v for k,v in old.items() if k!='settings')
 assert all(new['settings'][k]==v for k,v in old['settings'].items())
 assert p.evaluate("meals(today).map(r=>r.id)")==oldMeals
 assert p.evaluate("JSON.parse(localStorage.getItem('sportly-v3-beta01'))")==old
 assert p.evaluate("caches.keys()")==['sportly-v3-rc-1']
 q=ctx.new_page()
 q.goto(url)
 q.wait_for_selector('.hero')
 p.evaluate("water(250);save()")
 q.evaluate("water(250);save()")
 assert q.evaluate("blocked")
 p.reload()
 p.wait_for_selector('.hero')
 assert p.evaluate("state.water[today]===500")
 print("Bêta 04 → RC1, menus, journal, historique, concurrence et caches OK")
 browser.close()
 server.shutdown()
