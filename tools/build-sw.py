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
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hamster-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
""")
print(V, len(F))
