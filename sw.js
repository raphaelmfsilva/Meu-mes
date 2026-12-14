// guarda o app no aparelho para abrir sem internet; com internet, busca a versão nova
const V='meu-mes-af89f16d';
const ARQ=['./','index.html','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('meu-mes-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V),salvo=await c.match(r,{ignoreSearch:true});
    const rede=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    if(!salvo)return rede;
    return Promise.race([rede.then(x=>x.ok?x:salvo,()=>salvo),new Promise(ok=>setTimeout(()=>ok(salvo),2500))])})())});
