/* 共通の部品(ヘルパー・カード・タブなど) */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const san=n=>/さん$/.test(n)?n:n+'さん';
const pad=n=>String(n).padStart(2,'0');
const me=()=>Store.get();
const tn=(id,slug)=>DIAGS[id].types[slug].name;
const noOf=(id,slug)=>DIAGS[id].order.indexOf(slug)+1;
const TOTAL=ORDER.reduce((n,id)=>n+DIAGS[id].order.length,0);

/* 図鑑の状態: own=自分の結果で出会った / met=ともだちのカードで出会った / locked=まだ */
function stateOf(id,slug){
  const s=me();
  if(s.found[id]&&s.found[id][slug])return 'own';
  if(s.met[id]&&s.met[id][slug]&&s.met[id][slug].length)return 'met';
  return 'locked';
}
const collectedIn=id=>DIAGS[id].order.filter(s=>stateOf(id,s)!=='locked').length;
const collected=()=>ORDER.reduce((n,id)=>n+collectedIn(id),0);
const RANKS=[[0,'たまご調査員'],[5,'ひよっこ調査員'],[15,'いっぱし調査員'],[40,'ベテラン調査員'],[90,'図鑑マスター'],[TOTAL,'図鑑はかせ']];
const levelOf=n=>RANKS.filter(r=>n>=r[0]).length;
const lvText=n=>`Lv.${levelOf(n)} ${rankOf(n)}`;
const rankOf=n=>RANKS.filter(r=>n>=r[0]).pop()[1];
const nextRank=n=>RANKS.find(r=>r[0]>n);

const sty=d=>`--g:${d.color};--s:${d.soft};--on:${d.on};--chip:${d.chip}`;
const summary=res=>{
  const parts=ORDER.filter(k=>res[k]).map(k=>tn(k,res[k]));
  return parts.length?parts.map(p=>`<b>${esc(p)}</b>`).join(' × '):'まだ診断していません';
};

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}

/* 図鑑カード */
function tcardHTML(id,slug,o={}){
  const d=DIAGS[id];
  if(!slug)return `<div class="tcard empty" style="${sty(d)}"><div class="art"><span class="kind">${d.title}</span><span class="q">?</span></div><div class="tbody"><h3>未診断</h3>${o.cmp?'':`<a class="btn small lime" href="#/q/${id}">診断する</a>`}</div></div>`;
  const t=d.types[slug];
  return `<article class="tcard ${o.fixed?'':'tilt'}" style="${sty(d)}"><div class="art">${art(id,slug)}<span class="no">No.${pad(noOf(id,slug))}<i> / ${pad(d.order.length)}</i></span><span class="kind">${d.title}</span>${o.match||''}${o.badge||''}</div><div class="tbody"><h3>${esc(t.name)}</h3><p class="tg">${t.tag}</p>${o.tags?`<ul class="mtags">${t.traits.map(x=>`<li>#${x}</li>`).join('')}</ul>`:''}</div></article>`;
}
function dtileHTML(id){
  const d=DIAGS[id],r=me().res[id];
  return `<a class="dtile" href="#/q/${id}" style="${sty(d)}"><div class="art">${r?art(id,r):art(id,d.rep||d.order[0])}<span class="kind">${d.title}</span>${isNew(id)?'<span class="newtag">NEW</span>':''}</div>
    <div class="dt-body"><span class="cat">${d.cat}</span><h3>${d.title}</h3><p>${d.blurb}</p>
    <div class="dt-foot">${r?`<span class="done">✓ ${esc(tn(id,r))}</span><span class="again">やり直す</span>`:`<span>${d.time}</span><span class="go">診断する →</span>`}</div></div></a>`;
}
function tabsHTML(active){
  const n=me().friends.length;
  const a=(k,href,label,badge)=>`<a href="${href}" class="${active===k?'on':''}">${label}${badge?`<b>${badge}</b>`:''}</a>`;
  return `<nav class="tabs" aria-label="マイカード">${a('me','#/me','マイカード')}${a('friends','#/friends','ともだち',n||'')}${a('book','#/book','図鑑集め',`${collected()}/${TOTAL}`)}</nav>`;
}
function progressHTML(){
  const n=collected(),nr=nextRank(n);
  return `<div class="prog"><div class="prog-top"><b>図鑑 <em>${n}</em> / ${TOTAL}</b><span>${rankOf(n)}</span></div><div class="prog-bar"><i style="width:${Math.max(n/TOTAL*100,2)}%"></i></div><small>${nr?`あと${nr[0]-n}匹で「${nr[1]}」`:'すべてのいきものに出会いました!'}</small></div>`;
}

/* マイカードに載せる診断: 自分で選んだもの(最大MAX_SHOW個)。未選択なら診断ずみの先頭から。並びはサイト共通のORDER */
function shownIds(s=me()){
  const taken=ORDER.filter(k=>s.res[k]);
  return (s.show?taken.filter(k=>s.show.includes(k)):taken).slice(0,MAX_SHOW);
}
const isNew=id=>{const t=Date.parse(DIAGS[id].added);return !!t&&(Date.now()-t)/864e5<=NEW_DAYS};
/* 共有リンク: 名前と、載せたカードだけ。#/p/<名前>/<診断>~<タイプ>.<診断>~<タイプ>... */
const LEGACY_ORDER=['core','love','dist','mate','oshi'];
function shareHash(name,res,cnt){
  const c=ORDER.filter(k=>res[k]).map(k=>k+'~'+res[k]).join('.');
  return '#/p/'+encodeURIComponent(name||'ななしさん')+'/'+(c||'-')+(cnt>0?'/'+cnt:'');
}
function shareUrl(){
  const s=me(),res={};shownIds(s).forEach(k=>res[k]=s.res[k]);
  return location.href.split('#')[0]+shareHash(s.name,res,collected());
}
function parseShare(name,codes,cnt){
  const p=(codes||'').split('.'),res={};
  if(p.some(x=>x.includes('~')))p.forEach(x=>{const[k,s]=x.split('~');if(DIAGS[k]&&DIAGS[k].types[s])res[k]=s});
  else LEGACY_ORDER.forEach((k,i)=>{if(DIAGS[k]&&p[i]&&DIAGS[k].types[p[i]])res[k]=p[i]});
  let n='ななしさん';try{n=decodeURIComponent(name||'').slice(0,12)||n}catch(e){}
  const c=Math.max(0,Math.min(TOTAL,parseInt(cnt,10)||0));
  return {name:n,res,c};
}

/* タイプの詳しい説明(結果画面・図鑑ダイアログ共通) */
function detailHTML(id,slug){
  const x=(typeof DETAIL!=='undefined'&&DETAIL[id]&&DETAIL[id][slug])||null;if(!x)return '';
  return `<div class="detail"><p class="dbody">${x.body}</p>
  <dl><div><dt>輝くとき</dt><dd>${x.shine}</dd></div><div><dt>つまずきやすいところ</dt><dd>${x.care}</dd></div><div><dt>仲よくなるコツ</dt><dd>${x.tips}</dd></div></dl></div>`;
}

/* 正多角形のレーダーチャート。labels と values(0-100)は同じ長さ。split=最初のN軸と残りで文字色を変える */
function radarHTML(labels,vals,o={}){
  const n=labels.length,W=n<=4?460:420,H=340,cx=W/2,cy=H/2+4,R=128;
  const ang=i=>-Math.PI/2+i*2*Math.PI/n;
  const pt=(i,r)=>[cx+Math.cos(ang(i))*r,cy+Math.sin(ang(i))*r];
  const poly=r=>labels.map((_,i)=>pt(i,r).map(v=>v.toFixed(1)).join(',')).join(' ');
  const rings=[.25,.5,.75,1].map(k=>`<polygon points="${poly(R*k)}" class="rg${k===1?' out':''}"/>`).join('');
  const spokes=labels.map((_,i)=>{const[x,y]=pt(i,R);return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="sp"/>`}).join('');
  /* 一番強い軸が外側の輪に近づくよう、目盛りをデータに合わせて広げる(最小40%・最大100%) */
  const full=Math.min(100,Math.max(40,Math.ceil(Math.max(...vals)*1.12/5)*5));
  const dp=vals.map((v,i)=>pt(i,R*Math.min(1,Math.max(v,full*.07)/full)));
  const area=`<polygon points="${dp.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" class="ar"/>`;
  const dots=dp.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" class="dt"/>`).join('');
  const lb=labels.map((t,i)=>{
    const[x,y]=pt(i,R+22),c=Math.cos(ang(i));
    const a=Math.abs(c)<.2?'middle':c>0?'start':'end';
    const cls=o.split&&i>=o.split?'lb b':'lb';
    return `<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="${a}" class="${cls}">${t}</text>`}).join('');
  const lg=o.split?`<div class="rlg"><span><i></i>${o.groups[0]}</span><span class="b"><i></i>${o.groups[1]}</span></div>`:'';
  return `<div class="radar"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt||'レーダーチャート'}">${rings}${spokes}${area}${dots}${lb}</svg>${lg}</div>`;
}
