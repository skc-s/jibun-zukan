/* セーブ(登録なし)
   1) この端末: localStorage と IndexedDB の二重保存。ブラウザに「消さないで」と申請もする。
   2) 別の端末・機種変更: 「セーブリンク」。データそのものをURLに入れるので、サーバー不要・登録不要。
   3) セーブリンクを開くと、今のデータと合体 or 置き換えで読み込める。 */
const Store=(function(){
  const KEY='jibun-zukan-v2',DBN='jibun-zukan',MAX_FRIENDS=40;
  const blank=()=>({v:2,name:'',res:{},bars:{},show:null,found:{},met:{},friends:[],saved:0});
  let S=blank();

  const norm=o=>{const b=blank();if(o&&typeof o==='object')for(const k of Object.keys(b))if(o[k]!==undefined)b[k]=o[k];return b};
  const valid=(id,slug)=>!!(DIAGS[id]&&DIAGS[id].types[slug]);
  /* 外から来たデータ(リンク・保存データ)は、いきもの一覧にあるものだけ通す */
  function clean(o){
    const b=norm(o);
    b.name=String(b.name||'').slice(0,12);
    b.show=Array.isArray(b.show)?[...new Set(b.show)].filter(id=>ORDER.includes(id)).slice(0,MAX_SHOW):null;
    const res={};for(const id of ORDER)if(valid(id,b.res[id]))res[id]=b.res[id];b.res=res;
    for(const f of ['found','met']){const x={};for(const id of ORDER){const src=b[f][id]||{};for(const s of Object.keys(src))if(valid(id,s)){(x[id]=x[id]||{})[s]=src[s]}}b[f]=x}
    b.friends=(Array.isArray(b.friends)?b.friends:[]).map(fr=>{const r={};for(const id of ORDER)if(fr&&fr.r&&valid(id,fr.r[id]))r[id]=fr.r[id];return {n:String(fr&&fr.n||'').slice(0,12)||'ななしさん',r,t:+(fr&&fr.t)||0,c:Math.max(0,Math.min(9999,+(fr&&fr.c)||0))}}).filter(fr=>Object.keys(fr.r).length).slice(0,MAX_FRIENDS);
    return b;
  }
  const isEmpty=s=>!Object.keys(s.res).length&&!Object.keys(s.found).length&&!s.friends.length;
  const lsGet=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};

  /* IndexedDB(localStorageを消されたときの予備) */
  const idb=()=>new Promise((ok,ng)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)});
  async function idbPut(v){try{const d=await idb();d.transaction('kv','readwrite').objectStore('kv').put(v,KEY)}catch(e){}}
  async function idbGet(){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get(KEY);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}}

  let persisted=null;
  async function askPersist(){try{if(navigator.storage&&navigator.storage.persist)persisted=await navigator.storage.persist()}catch(e){}}

  /* 合体: 見つけたもの・出会ったもの・ともだちを足し合わせる */
  function merge(a,b){
    const m=clean(a);const o=clean(b);
    m.name=m.name||o.name;
    for(const id of ORDER){if(!m.res[id]&&o.res[id])m.res[id]=o.res[id]}
    if(m.show&&o.show)m.show=[...new Set([...m.show,...o.show])].slice(0,MAX_SHOW);
    for(const id of ORDER){
      for(const s of Object.keys(o.found[id]||{})){(m.found[id]=m.found[id]||{})[s]=Math.min(m.found[id][s]||Infinity,o.found[id][s])}
      for(const s of Object.keys(o.met[id]||{})){const cur=((m.met[id]=m.met[id]||{})[s]=m.met[id][s]||[]);for(const e of o.met[id][s])if(!cur.some(x=>x.n===e.n))cur.push(e)}
    }
    for(const fr of o.friends){const i=m.friends.findIndex(x=>x.n===fr.n);if(i<0)m.friends.push(fr);else if(fr.t>m.friends[i].t)m.friends[i]=fr}
    m.friends.sort((x,y)=>y.t-x.t);m.friends=m.friends.slice(0,MAX_FRIENDS);
    return m;
  }

  /* セーブリンク用のデータ(圧縮して文字列に) */
  const toB64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const fromB64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  async function pipe(u8,Ctor,fmt){const s=new Ctor(fmt);const w=s.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(s.readable).arrayBuffer())}
  async function pack(){
    const o={n:S.name,r:S.res,s:S.show,f:S.found,m:S.met,fr:S.friends.slice(0,12).map(x=>({n:x.n,r:x.r,t:x.t,c:x.c}))};
    const u8=new TextEncoder().encode(JSON.stringify(o));
    if(window.CompressionStream)return 'z'+toB64(await pipe(u8,CompressionStream,'deflate-raw'));
    return 'j'+toB64(u8);
  }
  async function unpack(text){
    const kind=text[0];let u8=fromB64(text.slice(1));
    if(kind==='z')u8=await pipe(u8,DecompressionStream,'deflate-raw');
    const o=JSON.parse(new TextDecoder().decode(u8));
    return clean({name:o.n,res:o.r,show:o.s,found:o.f,met:o.m,friends:(o.fr||[]).map(x=>({n:x.n,r:x.r,t:x.t,c:x.c}))});
  }

  return {
    get:()=>S,
    isEmpty:()=>isEmpty(S),
    persisted:()=>persisted,
    /* 起動時。LSが空ならIndexedDBから復元する */
    init(onRestore){
      S=clean(lsGet());
      if(isEmpty(S))idbGet().then(v=>{if(v&&isEmpty(S)){const r=clean(v);if(!isEmpty(r)){S=r;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}onRestore&&onRestore()}}});
    },
    commit(){
      S.saved=Date.now();
      try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
      idbPut(JSON.parse(JSON.stringify(S)));askPersist();
    },
    /* 自分の診断結果を記録する。図鑑に初めて載るならtrue */
    record(id,slug,bars){
      const first=!(S.found[id]&&S.found[id][slug]);
      S.res[id]=slug;
      if(S.show&&!S.show.includes(id)&&S.show.length<MAX_SHOW)S.show.push(id);
      if(bars)S.bars[id]=bars;else delete S.bars[id];
      (S.found[id]=S.found[id]||{})[slug]=S.found[id][slug]||Date.now();
      Store.commit();return first;
    },
    /* 図鑑にだけ登録する(結果は変えない)。初めてならtrue */
    discover(id,slug){
      const first=!(S.found[id]&&S.found[id][slug]);
      (S.found[id]=S.found[id]||{})[slug]=S.found[id][slug]||Date.now();
      Store.commit();return first;
    },
    setShow(a){S.show=[...new Set(a)].filter(id=>ORDER.includes(id)&&S.res[id]).slice(0,MAX_SHOW);Store.commit()},
    setName(n){S.name=String(n).trim().slice(0,12);Store.commit()},
    /* ともだちのリンクを開いたとき。新しい出会いの数を返す */
    meet(name,res,cnt){
      let fresh=0;const t=Date.now();const news=[];
      for(const id of ORDER){const s=res[id];if(!s)continue;
        const arr=((S.met[id]=S.met[id]||{})[s]=S.met[id][s]||[]);
        if(!arr.some(x=>x.n===name)){arr.push({n:name,t});if(!(S.found[id]&&S.found[id][s])&&arr.length===1){fresh++;news.push([id,s])}}}
      Store.lastMeet=news;
      const i=S.friends.findIndex(x=>x.n===name);const rec={n:name,r:res,t,c:+cnt||0};
      if(i<0)S.friends.unshift(rec);else S.friends[i]=rec;
      S.friends.sort((x,y)=>y.t-x.t);S.friends=S.friends.slice(0,MAX_FRIENDS);
      Store.commit();return fresh;
    },
    pack,unpack,
    mergeIn(o){S=merge(S,o);Store.commit()},
    replaceWith(o){S=clean(o);Store.commit()},
    clean
  };
})();
