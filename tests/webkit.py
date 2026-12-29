"""Contrôle sous WebKitGTK avec un profil de test vide et un serveur local."""
import gi
gi.require_version("Gtk","3.0")
gi.require_version("WebKit2","4.1")
from gi.repository import Gtk, WebKit2, GLib
win=Gtk.Window()
win.set_default_size(390,844)
v=WebKit2.WebView()
win.add(v)
win.show_all()
def check(view,event):
 if event!=WebKit2.LoadEvent.FINISHED: return
 def test():
  js="""(()=>{
  document.getElementById('skipIntro')?.click()
  if(!document.querySelector('.hero')) throw Error('accueil indisponible')
  for(const tab of ['home','plan','food','shop','stats','settings']){
   go(tab)
   if(!document.querySelector('section')||document.body.scrollWidth>390)throw Error(tab)
  }
  if(migrate(state).schema!==3||blocked)throw Error('migration')
  return 'OK'
  })()"""
  view.evaluate_javascript(js,-1,None,None,None,result)
 GLib.timeout_add(2200,test)
def result(view,res):
 global passed
 try:
  passed=view.evaluate_javascript_finish(res).to_string()=='OK'
  print("WebKitGTK", WebKit2.get_major_version(),WebKit2.get_minor_version(),passed)
 finally: Gtk.main_quit()
passed=False
v.connect('load-changed',check)
v.load_uri('http://127.0.0.1:8320/v3/')
GLib.timeout_add_seconds(20,Gtk.main_quit)
Gtk.main()
assert passed
