/* ルーター・カードの傾き・ダイアログ・起動 */
function bindTilt(){
  if(!matchMedia('(hover:hover)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  document.querySelectorAll('.tilt').forEach(el=>{
    el.onpointermove=e=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.setProperty('--rx',((.5-py)*9).toFixed(1)+'deg');el.style.setProperty('--ry',((px-.5)*11).toFixed(1)+'deg');
      el.style.setProperty('--mx',(px*100).toFixed(0)+'%');el.style.setProperty('--my',(py*100).toFixed(0)+'%')};
    el.onpointerleave=()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')};
  });
}
/* 画面移動。埋め込み表示などでURLのhashが変えられない場合に備え、メモリ上にも現在地を持つ */
let RT=null;
function go(hash){RT=hash;try{if(location.hash!==hash)location.hash=hash}catch(e){}route()}
function route(){
  const h=(RT||location.hash||'#/').slice(2).split('/');
  window.scrollTo(0,0);
  switch(h[0]){
    case 'q':quiz(h[1]);break;
    case 'r':result(h[1]);break;
    case 'k':choosePage(h[1]);break;
    case 'me':mePage();break;
    case 'friends':friendsPage();break;
    case 'book':bookPage();break;
    case 'about':aboutPage();break;
    case 'p':friend(h[1],h[2],h[3]);break;
    case 'pc':friendCard(h[1],h[2],h[3],h[4]);break;
    case 's':importPage(h.slice(1).join('/'));break;
    default:home();
  }
  bindTilt();
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#/"]');
  if(a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go(a.getAttribute('href'));return}
  const en=e.target.closest('[data-entry]');
  if(en){const [id,slug]=en.dataset.entry.split(':');openEntry(id,slug);return}
  const dlg=$('#dlg');
  if(e.target.closest('[data-close]')||e.target===dlg)dlg.close();
});
addEventListener('hashchange',()=>{if(RT&&RT===location.hash)return;RT=null;route()});
Store.init(route);   /* 保存データが消えていたら、予備(IndexedDB)から復元して描き直す */
route();

/* ホーム画面に追加(PWA)用: https または localhost のときだけ、オフライン用のService Workerを登録 */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
