/* じぶん図鑑 Service Worker: ホーム画面に追加したあと、オフラインでも開けるようにする。
   - HTML/CSS/JS/マニフェスト: ネットがあれば最新を取り、取れたらキャッシュを更新(なければキャッシュ)
   - イラスト・アイコン: 一度見たらキャッシュ(速い)
   更新を確実に配りたいときは VERSION を変えると、古いキャッシュが消えます。 */
const VERSION='jz-v2';
const CORE=['./','index.html','css/style.css','js/data.js','js/detail.js','js/data-more.js','js/art.js','js/store.js','js/ui.js','js/share.js','js/pages.js','js/main.js','assets/creatures/manifest.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','og.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;   /* フォントなど他サイトのものは触らない */
  const isArt=/\.(webp|png|svg)$/.test(u.pathname);
  if(isArt){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res})));
  }else{
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
  }
});
