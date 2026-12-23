#!/usr/bin/env python3
"""改完遊戲後執行一次：重新產生 sw.js（離線檔案清單 + 版本號），玩家先會收到新版。"""
import hashlib, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
F = sorted(str(p.relative_to(R)) for d in ('css', 'font', 'js') for p in (R / d).rglob('*') if p.is_file())
F = sorted(F + ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'])
h = hashlib.sha256()
for f in F: h.update(f.encode() + b'\0' + (R / f).read_bytes())
V = 'hamster-' + h.hexdigest()[:8]
(R / 'sw.js').write_text(f"""// 由 tools/build-sw.py 產生，不要手改。第一次打開後存起來，之後沒有網路也能玩
const V='{V}',F={json.dumps(['./'] + F)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}})))).then(()=>self.skipWaiting())));
// 有舊版在用，就把開著的頁面轉到新版（不等 navigate 完成，不然會互相等）
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{{const old=k.filter(x=>x.startsWith('hamster-')&&x!==V);await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();if(old.length)for(const c of await self.clients.matchAll({{type:'window'}}))try{{c.navigate(c.url.split('#')[0]).catch(()=>{{}})}}catch(_){{}}}})));
self.addEventListener('fetch',e=>{{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
""")
print(V, len(F))
