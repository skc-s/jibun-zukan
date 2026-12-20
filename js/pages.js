/* 各ページの描画 */
const view=html=>{$('#app').innerHTML=html};
function nav(route){
  const n=collected();
  $('#nav').innerHTML=`<a href="#/" class="${route==='home'?'on':''}">診断する</a><a href="#/me" class="${route==='me'?'on':''}">マイカード<b>${n}/${TOTAL}</b></a>`;
}
const myName=()=>me().name||'ななしさん';

/* ---------- ホーム ---------- */
function home(){
  nav('home');
  view(`
  <section class="hero">
    <div class="rise">
      <span class="eyebrow">性格診断 × マイカード</span>
      <h1><span>性格診断で、</span><span><mark>マイカードをつくって、</mark></span><span>友達に送ろう。</span></h1>
      <p>診断するたびに、結果のいきものカードが1枚ふえます。集まった「マイカード」は、リンクひとつで友達に送れます。友達も診断すれば、お互いのカードを見せ合えます。</p>
      <div class="row"><button class="btn primary" id="topick">診断を選ぶ</button><a class="btn" href="#/book">図鑑を見る</a></div>
      <ul class="chips"><li>登録なし</li><li>無料</li><li>1つ約1分</li><li>自動でセーブ</li></ul>
    </div>
    <div class="fan rise" aria-hidden="true" style="animation-delay:.1s">
      <div class="f f1">${tcardHTML('love','cat',{fixed:1})}</div>
      <div class="f f3">${tcardHTML('mate','tactician',{fixed:1})}</div>
      <div class="f f2">${tcardHTML('core','hanabi',{fixed:1})}</div>
    </div>
  </section>
  <section><a class="progcard" href="#/book">${progressHTML()}<span class="progcard-go">図鑑を開く →</span></a></section>
  <section class="sec" id="pick"><div class="sec-h"><h2>診断をえらぶ</h2><span>全${ORDER.length}診断 ・ ${ORDER.filter(k=>me().res[k]).length}個 診断ずみ</span></div>
  <h3 class="sub-h">まずはここから! おすすめの診断</h3>
  <div class="grid g2">${POPULAR.filter(k=>DIAGS[k]).map(dtileHTML).join('')}</div></section>
${(()=>{const rest=ORDER.filter(k=>!POPULAR.includes(k)),nw=rest.filter(isNew),old=rest.filter(k=>!isNew(k)),done=rest.filter(k=>me().res[k]).length;
  return `<details class="more"><summary><span>ほかの診断を見る <b>${rest.length}</b></span>${nw.length?`<span class="newtag inline">NEW ${nw.length}</span>`:''}${done?`<small>${done}個 診断ずみ</small>`:''}</summary>
  ${nw.length?`<h3 class="sub-h">新着の診断</h3><div class="grid g2">${nw.map(dtileHTML).join('')}</div>`:''}
  <h3 class="sub-h">そのほかの診断</h3><div class="grid g2">${old.map(dtileHTML).join('')}</div></details>`})()}
  <section class="sec"><div class="sec-h"><h2>図鑑にいるいきもの</h2><span>せいかく診断の${DIAGS.core.order.length}匹(ちから×すみかで決まります)。ほかの診断にも仲間がいます</span></div>
    <ul class="lu-grid">${DIAGS.core.order.map((s,i)=>`<li style="--s:${DIAGS.core.soft}"><div class="lu-art">${art('core',s)}</div><b>${DIAGS.core.types[s].name}</b><small>No.${pad(i+1)}</small></li>`).join('')}</ul></section>
  <section class="sec"><ol class="steps">
    <li><b>診断する</b><span>1つ1〜2分。気軽にサクッと。</span></li>
    <li><b>カードがたまる</b><span>結果のいきものが、マイカードにふえていきます。</span></li>
    <li><b>リンクで送る</b><span>マイカードを友達に送って、お互いの性格をのぞき合えます。</span></li>
  </ol></section>`);
  $('#topick').onclick=()=>$('#pick').scrollIntoView({behavior:'smooth',block:'start'});
}

/* ---------- 診断 ---------- */
let Q=null,NEWFLAG=null;
function quiz(id){
  const d=DIAGS[id];if(!d)return home();
  nav('home');Q={id,i:0,a:[]};renderQ();
}
function renderQ(){
  const d=DIAGS[Q.id],n=d.qs.length,q=d.qs[Q.i];
  view(`<section class="quiz" style="${sty(d)}">
    <div class="q-top"><button class="back" id="back" ${Q.i?'':'disabled'}>← もどる</button><span>${d.title}</span></div>
    <div class="seg" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Q.i}">${d.qs.map((_,k)=>`<i class="${k<=Q.i?'on':''}"></i>`).join('')}</div>
    <div class="q-card rise"><span class="q-art">${art(Q.id,me().res[Q.id]||d.rep||d.order[0])}</span><div class="q-no">Q <b>${pad(Q.i+1)}</b> / ${pad(n)}</div><h2>${q.q}</h2>
    <div class="opts">${q.o.map((o,k)=>`<button class="opt ${Q.a[Q.i]===k?'sel':''}" data-k="${k}"><i>${'ABCDE'[k]}</i>${o[0]}</button>`).join('')}</div></div>
  </section>`);
  $('#back').onclick=()=>{if(Q.i>0){Q.i--;renderQ()}};
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    Q.a[Q.i]=+b.dataset.k;b.classList.add('sel');
    setTimeout(()=>{ if(Q.i<n-1){Q.i++;renderQ()}else finish() },170);
  });
}
function finish(){
  const d=DIAGS[Q.id];let slug,bars=null;
  if(d.kind==='grid'){
    bars=[];let code='';
    d.dims.forEach((dm,di)=>{
      const t={};for(let k=di*6;k<di*6+6;k++){const v=d.qs[k].o[Q.a[k]][1];t[v]=(t[v]||0)+1}
      let best=null;dm.keys.forEach(([key])=>{bars.push(Math.round((t[key]||0)/6*100));if(best===null||(t[key]||0)>(t[best]||0))best=key});
      code+=best;
    });
    slug=d.grid[code];
  }else if(d.kind==='duo'){
    /* 前半8問=5つの軸(a〜e)を数える / 後半3問=2つの傾き(x,y)で、5軸×2=10タイプ */
    const t={},u={x:0,y:0};
    Q.a.forEach((k,i)=>{const v=d.qs[i].o[k][1];if(v==='x'||v==='y')u[v]++;else t[v]=(t[v]||0)+1});
    const keys=['a','b','c','d','e'],n=d.qs.filter(q=>q.o[0][1]!=='x').length;
    let ai=0;keys.forEach((k,i)=>{if((t[k]||0)>(t[keys[ai]]||0))ai=i});
    slug=d.order[ai*2+(u.y>u.x?1:0)];
    bars=keys.map(k=>Math.round((t[k]||0)/n*100));
  }else{
    const t={};Q.a.forEach((k,i)=>{const v=d.qs[i].o[k][1];t[v]=(t[v]||0)+1});
    slug=Object.keys(t).sort((p,q)=>t[q]-t[p]||d.order.indexOf(p)-d.order.indexOf(q))[0];
    bars=d.order.map(k=>Math.round((t[k]||0)/d.qs.length*100));
  }
  const prev=me().res[Q.id];
  if(prev&&prev!==slug){
    /* 2つ目の型が出た: どちらを残すか選ぶ。図鑑には、どちらもすぐ登録する */
    const first=Store.discover(Q.id,slug);
    PENDING={id:Q.id,slug,bars,first,prev};
    go('#/k/'+Q.id);return;
  }
  const first=Store.record(Q.id,slug,bars);
  NEWFLAG={id:Q.id,slug,first};
  go('#/r/'+Q.id);
}

/* ---------- 2つ目の型: どちらを残す? ---------- */
let PENDING=null;
function choosePage(id){
  const P=PENDING;
  if(!P||P.id!==id||!DIAGS[id])return go('#/r/'+id);
  const d=DIAGS[id],cur=P.prev,nw=P.slug,old=me().res[id];
  nav('me');
  const box=(slug,label,key)=>`<div class="ch-col"><span class="ch-label">${label}</span>${tcardHTML(id,slug,{fixed:1})}
    <p class="ch-desc">${DIAGS[id].types[slug].desc}</p>
    <button class="btn ${key==='new'?'primary':''}" data-keep="${key}">${key==='new'?'今回の結果を残す':'前の結果を残す'}</button>
    <small class="ch-note"${key==='new'?'':' aria-hidden="true" style="visibility:hidden"'}>(今回の結果は図鑑には反映されます。)</small></div>`;
  view(`<section class="choose" style="${sty(d)}">
    <span class="eyebrow">${d.title}</span>
    <h1>ちがうタイプが出ました</h1>
    <p class="ch-lead">前回は「${esc(tn(id,cur))}」、今回は「${esc(tn(id,nw))}」でした。マイカードに残すのは、どちらにしますか?<br><small>あとから診断し直して、変えることもできます。</small></p>
    <div class="ch-grid">${box(cur,'前の結果','old')}${box(nw,'今回の結果','new')}</div>
  </section>`);
  document.querySelectorAll('[data-keep]').forEach(b=>b.onclick=()=>{
    const keepNew=b.dataset.keep==='new';
    if(keepNew){Store.record(id,nw,P.bars);NEWFLAG={id,slug:nw,first:P.first}}
    else NEWFLAG=null;
    PENDING=null;go('#/r/'+id);
  });
}

/* ---------- 結果 ---------- */
function result(id){
  const d=DIAGS[id],slug=me().res[id];if(!d||!slug)return home();
  nav('me');
  const t=d.types[slug],bars=me().bars[id];
  const nf=NEWFLAG&&NEWFLAG.id===id&&NEWFLAG.slug===slug?NEWFLAG:null;NEWFLAG=null;
  let axes='';
  if(bars){
    if(d.kind==='grid'&&bars.length===8){const L=d.dims.flatMap(x=>x.keys.map(k=>k[1]));axes=`<div class="axes"><h4>あなたのバランス</h4>${radarHTML(L,bars,{split:4,groups:d.dims.map(x=>x.name),alt:d.title+'のレーダーチャート'})}</div>`}
    else if(d.kind==='duo'&&bars.length===5){axes=`<div class="axes"><h4>あなたのバランス</h4>${radarHTML(d.axes,bars,{alt:d.title+'のレーダーチャート'})}</div>`}
    else if(d.kind==='tally'&&bars.length===d.order.length){axes=`<div class="axes"><h4>あなたのバランス</h4>${radarHTML(d.order.map(k=>d.types[k].name),bars,{alt:d.title+'のレーダーチャート'})}</div>`}
  }
  const next=ORDER.find(k=>!me().res[k]);
  view(`<section class="res" style="${sty(d)}"><div class="sheet">
    <div class="res-cardcol rise">${tcardHTML(id,slug)}</div>
    <div class="res-info rise" style="animation-delay:.08s">
      <span class="eyebrow">${d.title} の結果</span>
      ${nf?(nf.first?`<p class="newbadge inside">図鑑に新しく登録されました</p>`:`<p class="newbadge inside old">この子には前にも会っています</p>`):''}
      <h1>あなたは<br><em>${esc(t.name)}</em></h1>
      <p class="rtag">${t.tag}</p>
      <p class="desc">${t.desc}</p>
      ${detailHTML(id,slug)}
      <ul class="tags">${t.traits.map(x=>`<li>#${x}</li>`).join('')}</ul>
      ${axes}
      <p class="sheet-foot"><b>性格診断 じぶん図鑑</b>あなたも診断してみよう</p>
    </div></div>
    <div class="res-after rise" style="animation-delay:.14s">
      ${nf?(nf.first?`<p class="newbadge after">図鑑に新しく登録されました</p>`:`<p class="newbadge after old">この子には前にも会っています</p>`):''}
      ${!shownIds().includes(id)?`<p class="note">この診断は、いまマイカードに載っていません。<a href="#/me">マイカードで入れ替える</a></p>`:''}
      <div class="mini-prog">${progressHTML()}</div>
      <div class="res-actions">
        <div class="row"><a class="btn primary" href="#/me">マイカードで見る</a><button class="btn" id="sharebtn">友達に送る</button></div>
        <div class="row">${next?`<a class="btn small" href="#/q/${next}">次は${DIAGS[next].title}</a>`:`<a class="btn small" href="#/book">図鑑集めを見る</a>`}<a class="btn small" href="#/q/${id}">もう一度やる</a></div>
        <p class="note">ちがう答え方でやり直すと、別のいきものに会えるかもしれません。</p>
      </div></div></section>`);
  $('#sharebtn').onclick=()=>shareLink();
}
function shareLink(){
  const url=shareUrl(),text=`${myName()}のマイカード #じぶん図鑑 ${shownIds().map(k=>tn(k,me().res[k])).join(' / ')}`;
  if(navigator.share)navigator.share({title:'じぶん図鑑',text,url}).catch(()=>{});
  else copyText(url).then(()=>toast('共有リンクをコピーしました'));
}
async function copyText(t){try{await navigator.clipboard.writeText(t)}catch(e){const i=document.createElement('input');i.value=t;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove()}}

/* ---------- マイカード ---------- */
function meHead(){
  const s=me(),nm=myName(),n=collected();
  return `<div class="pf-head rise"><div class="avatar" aria-hidden="true">${esc([...nm][0])}</div>
    <div><div class="who">マイカード<span class="pips">${ORDER.map(k=>`<i class="${s.res[k]?'on':''}"></i>`).join('')}</span>${ORDER.filter(k=>s.res[k]).length} / ${ORDER.length} 診断ずみ ・ ${rankOf(n)}</div>
      <h1>${esc(nm)}</h1><p class="sum">${summary(s.res)}</p>
      <div class="namebox"><input id="nm" type="text" maxlength="12" placeholder="ニックネームを入れる" value="${esc(s.name)}" aria-label="ニックネーム"><button class="btn small" id="setnm">名前を変更</button></div>
    </div></div>`;
}
function bindName(){$('#setnm').onclick=()=>{Store.setName($('#nm').value);route();toast('名前を変更しました')}}
let MEMORE=false;
function mePage(){
  nav('me');
  const s=me();
  const nm=myName(),sh=shownIds();
  view(`<section class="pf">
    <div class="mysheet rise">
      <div class="ms-head"><div class="avatar sm" aria-hidden="true">${esc([...nm][0])}</div>
        <div><small>性格診断のマイカード</small><h1>${esc(nm)}</h1><p class="lvline"><b>${lvText(collected())}</b><span>図鑑 ${collected()} / ${TOTAL}</span></p></div><span class="ms-count">${sh.length}枚</span></div>
      <div class="cards ms-cards">${sh.length?sh.map(k=>`<div><a class="ms-link" href="#/r/${k}" aria-label="${DIAGS[k].title}の詳しい結果を見る">${tcardHTML(k,s.res[k])}</a></div>`).join(''):`<div>${tcardHTML(ORDER[0],null)}</div>`}</div>
      <p class="ms-foot"><b>性格診断 じぶん図鑑</b>あなたも診断してみよう</p>
    </div>
    ${sh.length?'<p class="ms-hint">👆 カードをタップすると、くわしい結果とレーダーチャートが見られます</p>':''}
    <div class="picker"><h2>マイカードに載せる診断</h2>
      <p>診断ずみのなかから、${MAX_SHOW}つまで自由に選べます(いま ${sh.length} / ${MAX_SHOW})。並び順はサイトで統一されています。</p>
      ${(()=>{const did=ORDER.filter(k=>s.res[k]),todo=ORDER.filter(k=>!s.res[k]);
        const pk=k=>{const d=DIAGS[k],t=s.res[k],on=sh.includes(k);return `<button class="pk ${on?'on':''}" data-pk="${k}" style="${sty(d)}" aria-pressed="${on}"><i></i><span><b>${d.title}</b><small>${esc(tn(k,t))}</small></span></button>`};
        const td=k=>{const d=DIAGS[k];return `<a class="pk todo" href="#/q/${k}" style="${sty(d)}"><i></i><span><b>${d.title}</b><small>まだ診断していません${isNew(k)?' ・ NEW':''}</small></span></a>`};
        return `${did.length?`<div class="pk-list">${did.map(pk).join('')}</div>`:'<p class="pk-empty">まだ診断していません。診断すると、ここに並びます。</p>'}
        ${todo.length?`<details class="more pk-more" id="pkmore" ${MEMORE?'open':''}><summary><span>ほかの診断を見る <b>${todo.length}</b></span></summary><div class="pk-list">${todo.map(td).join('')}</div></details>`:''}`})()}
    </div>
    ${tabsHTML('me')}
    <div class="namebox ms-name"><input id="nm" type="text" maxlength="12" placeholder="ニックネームを入れる" value="${esc(s.name)}" aria-label="ニックネーム"><button class="btn small" id="setnm">名前を変更</button></div>
    <div class="share"><h2>マイカードを友達に送る</h2>
      <p>リンクか画像で送れます。受け取った友達は、あなたのカードを見て、自分も診断できます。</p>
      <div class="urlrow"><input id="url" readonly aria-label="共有リンク" value="${esc(shareUrl())}"><button class="btn small lime" id="copy">リンクをコピー</button></div>
      <div class="row"><button class="btn small" id="native">LINEやSNSで送る</button><button class="btn small lime" id="img">画像で保存(スクショより見やすい)</button></div>
    </div>
    <div class="savebox" id="savebox"><div><h2>セーブ(登録なし)</h2>
      <p>診断結果と図鑑は、このブラウザに自動で保存されています。機種変更やブラウザのデータ削除に備えて、下のセーブリンクを控えておくと、別の端末でも続きから遊べます。</p>
      <p class="savestat" id="savestat"></p></div>
      <div class="urlrow"><input id="saveurl" readonly aria-label="セーブリンク" value="作成中…"><button class="btn small primary" id="savecopy">コピー</button><button class="btn small" id="saveshare">自分に送る</button></div>
      <p class="note warn"><b>⚠ セーブリンクには、あなたの名前・診断結果・ともだちの情報が入っています。</b>他の人に送らないでください。友達に送るのは、上の「マイカードを友達に送る」のリンクです。</p>
    </div>
  </section>`);
  bindName();
  const pm=$('#pkmore');if(pm)pm.ontoggle=()=>{MEMORE=pm.open};
  document.querySelectorAll('.pk[data-pk]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.pk,cur=shownIds();
    if(cur.includes(id))Store.setShow(cur.filter(x=>x!==id));
    else if(cur.length>=MAX_SHOW){toast(MAX_SHOW+'つまでです。ほかを外してから選んでください');return}
    else Store.setShow([...cur,id]);
    mePage();
  });
  $('#copy').onclick=()=>copyText(shareUrl()).then(()=>toast('リンクをコピーしました'));
  $('#native').onclick=shareLink;
  $('#img').onclick=shareImage;
  const when=s.saved?new Date(s.saved).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  $('#savestat').textContent=s.saved?`最終セーブ: ${when}${Store.persisted()?' ・ ブラウザの保護: オン':''}`:'まだセーブされていません(診断すると自動で保存されます)';
  Store.pack().then(p=>{
    const url=location.href.split('#')[0]+'#/s/'+p;
    const el=$('#saveurl');if(!el)return;el.value=url;
    $('#savecopy').onclick=()=>copyText(url).then(()=>toast('セーブリンクをコピーしました'));
    $('#saveshare').onclick=()=>navigator.share?navigator.share({title:'じぶん図鑑のセーブ',url}).catch(()=>{}):copyText(url).then(()=>toast('セーブリンクをコピーしました'));
  });
}

/* ---------- ともだち ---------- */
function friendsPage(){
  nav('me');
  const fr=me().friends;
  view(`<section class="pf">${meHead()}${tabsHTML('friends')}
    <div class="pastebox"><h2>友達のマイカードを図鑑に登録</h2>
      <p>友達から届いたリンクを貼ると、そのカードを開いて、図鑑に登録します。(リンクを直接開いても登録されます)</p>
      <div class="urlrow"><input id="pastein" placeholder="友達のリンクをここに貼る" aria-label="友達のリンク"><button class="btn small primary" id="pastego">開いて登録する</button></div></div>
    ${fr.length?`<ul class="flist">${fr.map(f=>`<li class="rise"><a class="frow" href="${shareHash(f.n,f.r,f.c)}">
      <div class="avatar sm" aria-hidden="true">${esc([...f.n][0])}</div>
      <div class="frow-main"><b>${esc(f.n)}</b><span>${summary(f.r)}</span></div>
      <div class="frow-art">${ORDER.filter(k=>f.r[k]).map(k=>`<span style="--s:${DIAGS[k].soft}">${art(k,f.r[k])}</span>`).join('')}</div></a></li>`).join('')}</ul>`
    :`<div class="empty-note"><h2>まだ友達のカードがありません</h2><p>友達から届いた共有リンクを開くと、ここにたまります。自分のカードを友達に送って、お返しをもらいましょう。</p><a class="btn primary" href="#/me">自分のリンクを送る</a></div>`}
  </section>`);
  bindName();
  const go1=()=>{const m=String($('#pastein').value).match(/#\/p\/[^\s"'<>]+/);if(!m){toast('友達のリンクが見つかりません');return}go(m[0])};
  $('#pastego').onclick=go1;$('#pastein').onkeydown=e=>{if(e.key==='Enter')go1()};
}

/* ---------- 図鑑集め ---------- */
function bookPage(){
  nav('me');
  view(`<section class="pf">${meHead()}${tabsHTML('book')}
    <div class="bookhead rise">${progressHTML()}<p>診断で出会ったいきものと、友達のカードで出会ったいきものが、図鑑にのります。まだ会っていない子は、影のまま。ちがう答え方で診断し直したり、友達に診断してもらったりして埋めよう。</p></div>
    ${ORDER.map(id=>{const d=DIAGS[id];return `<section class="bsec" style="${sty(d)}"><div class="sec-h"><h2>${d.title}</h2><span>${collectedIn(id)} / ${d.order.length}</span></div>
      <div class="egrid">${d.order.map(s=>entryHTML(id,s)).join('')}</div></section>`}).join('')}
  </section>`);
  bindName();
}
function entryHTML(id,slug){
  const d=DIAGS[id],st=stateOf(id,slug);
  const label=st==='own'?'ゲット':st==='met'?'であった':'みつけよう';
  return `<button class="entry ${st}" data-entry="${id}:${slug}" style="${sty(d)}"><div class="e-art">${art(id,slug)}</div><span class="e-no">No.${pad(noOf(id,slug))}</span><b>${st==='locked'?'？？？':esc(d.types[slug].name)}</b><small>${label}</small></button>`;
}
function openEntry(id,slug){
  const d=DIAGS[id],t=d.types[slug],st=stateOf(id,slug),dlg=$('#dlg');
  const who=(me().met[id]&&me().met[id][slug]||[]).map(x=>esc(san(x.n))).join('、');
  dlg.innerHTML=st==='locked'
    ?`<div class="dlg-body" style="${sty(d)}"><button class="dlg-x" aria-label="閉じる" data-close>×</button>
      <div class="tcard empty locked-card"><div class="art"><span class="kind">${d.short}</span><div class="silh">${art(id,slug)}</div><span class="no">No.${pad(noOf(id,slug))}<i> / ${pad(d.order.length)}</i></span></div><div class="tbody"><h3>？？？</h3><p class="tg">まだ出会っていない子です</p></div></div>
      <p class="dlg-hint">ヒント: こんな子です → ${t.traits.map(x=>`#${x}`).join(' ')}</p>
      <div class="row"><a class="btn primary" href="#/q/${id}" data-close>${d.title}をやる</a></div></div>`
    :`<div class="dlg-body" style="${sty(d)}"><button class="dlg-x" aria-label="閉じる" data-close>×</button>
      ${tcardHTML(id,slug,{fixed:1,tags:1})}
      <p class="dlg-desc">${t.desc}</p>${detailHTML(id,slug)}
      <p class="dlg-meta">${st==='own'?'あなたの診断結果で出会いました。':''}${who?`${st==='own'?'<br>':''}友達に出会えました: ${who}`:''}</p></div>`;
  dlg.showModal();
}

/* ---------- 友達のカード ---------- */
function friendCard(name,codes,cnt,id){
  const f=parseShare(name,codes,cnt),d=DIAGS[id],slug=f.res[id];
  if(!d||!slug||!d.types[slug])return home();
  nav('friends');
  const t=d.types[slug],back=`#/p/${name}/${codes}/${cnt||''}`,fn=esc(san(f.name));
  view(`<section class="res" style="${sty(d)}"><div class="sheet">
    <div class="res-cardcol rise">${tcardHTML(id,slug)}</div>
    <div class="res-info rise" style="animation-delay:.08s">
      <span class="eyebrow">${fn}の ${d.title}</span>
      <h1>${fn}は<br><em>${esc(t.name)}</em></h1>
      <p class="rtag">${t.tag}</p>
      <p class="desc">${t.desc}</p>
      ${detailHTML(id,slug)}
      <ul class="tags">${t.traits.map(x=>`<li>#${x}</li>`).join('')}</ul>
      <p class="sheet-foot"><b>性格診断 じぶん図鑑</b>あなたも診断してみよう</p>
    </div></div>
    <div class="res-after rise" style="animation-delay:.14s"><div class="res-actions">
      <div class="row"><a class="btn primary" href="#/q/${id}">${me().res[id]?'もう一度やってみる':'自分もやってみる'}</a><a class="btn" href="${back}">${fn}のカードにもどる</a></div>
    </div></div></section>`);
}
function friend(name,codes,cnt){
  const f=parseShare(name,codes,cnt),mine=Object.keys(me().res).length>0;
  const mineShown=shownIds(),isSelf=f.name===me().name&&ORDER.every(k=>(f.res[k]||'')===(mineShown.includes(k)?me().res[k]:''));
  let reg='';
  if(!isSelf&&Object.keys(f.res).length){
    const fresh=Store.meet(f.name,f.res,f.c),news=Store.lastMeet||[];
    const cards=ORDER.filter(k=>f.res[k]);
    reg=`<div class="regbox rise"><b>${fresh?'図鑑に登録しました':'図鑑には登録ずみです'}</b>
      <p>${esc(san(f.name))}のマイカードを開いたので、${cards.length}匹ぶんが図鑑の「であった」に入ります。${fresh?`そのうち<em>${fresh}匹</em>は新しい出会いです。`:'新しい出会いはありませんでした。'}</p>
      <ul class="reglist">${cards.map(k=>`<li class="${news.some(n=>n[0]===k)?'new':''}" style="--s:${DIAGS[k].soft}"><span>${art(k,f.res[k])}</span><small>${esc(tn(k,f.res[k]))}${news.some(n=>n[0]===k)?'<i>NEW</i>':''}</small></li>`).join('')}</ul>
      <a class="btn small" href="#/book">図鑑を見る</a></div>`;
  }
  nav('');
  let both=0,same=0;ORDER.forEach(k=>{if(f.res[k]&&me().res[k]){both++;if(f.res[k]===me().res[k])same++}});
  const mt=k=>(mine&&f.res[k]&&me().res[k])?(f.res[k]===me().res[k]?'<span class="match">同じ!</span>':'<span class="match diff">ちがう</span>'):'';
  view(`<section class="pf">
    <div class="pf-head rise"><div class="avatar" aria-hidden="true">${esc([...f.name][0])}</div>
      <div><div class="who">${esc(san(f.name))}のマイカード</div>
        <h1>${esc(f.name)}</h1>${f.c?`<p class="lvline"><b>${lvText(f.c)}</b><span>図鑑 ${f.c} / ${TOTAL}</span></p>`:''}<p class="sum">${summary(f.res)}</p></div></div>
    ${reg||(isSelf?'<p class="meetnote">これはあなた自身のリンクです。</p>':'')}
    ${mine&&both?`<div class="cmp">あなたと${esc(san(f.name))}、${both}つ中${same}つが同じタイプ<small>各カードの「同じ!」「ちがう」は、あなたの結果との比較です。</small></div>`:''}
    <div class="cards">${ORDER.filter(k=>f.res[k]).map((k,i)=>`<div class="fcell rise" style="animation-delay:${.05*i+.1}s"><a class="ms-link" href="#/pc/${name}/${codes}/${cnt||''}/${k}" aria-label="${DIAGS[k].title}の詳しい説明を見る">${tcardHTML(k,f.res[k],{cmp:1,match:mt(k)})}</a>${f.res[k]?`<a class="btn small ${me().res[k]?'':'lime'}" href="#/q/${k}">${me().res[k]?'もう一度やってみる':'自分もやってみる'}</a>`:''}</div>`).join('')}</div>
    <div class="share"><h2>${mine?'自分のカードも送り返そう':'あなたはどのいきもの?'}</h2>
      <p>${mine?'マイカードを送ると、友達もあなたのカードを見られます。':'診断をすると、あなた自身のマイカードができます。登録は要りません。'}</p>
      <div class="row"><a class="btn small lime" href="${mine?'#/me':'#/'}">${mine?'マイカードを開く':'診断サイトを見る'}</a><a class="btn small" href="#/">診断をえらぶ</a></div></div>
  </section>`);
}

/* ---------- セーブリンクの読み込み ---------- */
async function importPage(data){
  nav('');
  view(`<section class="pf"><div class="empty-note"><h2>セーブデータを読み込み中…</h2></div></section>`);
  let o;try{o=await Store.unpack(data)}catch(e){
    view(`<section class="pf"><div class="empty-note"><h2>セーブリンクを読み込めませんでした</h2><p>リンクが途中で切れているかもしれません。コピーし直して、もう一度開いてください。</p><a class="btn" href="#/">トップへ</a></div></section>`);return}
  const cnt=ORDER.reduce((n,id)=>n+DIAGS[id].order.filter(s=>(o.found[id]&&o.found[id][s])||(o.met[id]&&o.met[id][s]&&o.met[id][s].length)).length,0);
  view(`<section class="pf"><div class="empty-note rise"><h2>${esc(o.name||'ななしさん')}さんのセーブデータ</h2>
    <p>図鑑 ${cnt} / ${TOTAL} ・ ともだち ${o.friends.length}人<br>${summary(o.res)}</p>
    <div class="row" style="justify-content:center"><button class="btn primary" id="merge">今のデータと合体して読み込む</button><button class="btn" id="replace">このデータに置き換える</button></div>
    <p class="note">「合体」は、見つけたいきものとともだちを足し合わせます。「置き換え」は、この端末の今のデータを消してセーブデータにします。</p></div></section>`);
  $('#merge').onclick=()=>{Store.mergeIn(o);toast('読み込みました');go('#/me')};
  $('#replace').onclick=()=>{if(confirm('この端末の今のデータは消えます。置き換えますか?')){Store.replaceWith(o);toast('読み込みました');go('#/me')}};
}

/* ---------- このサイトについて ---------- */
function aboutPage(){
  nav('');
  view(`<section class="pf about"><div class="empty-note" style="text-align:left">
    <h2>このサイトについて</h2>
    <h3>じぶん図鑑とは</h3><p>診断をするたびに、結果のいきものカードがマイカードにたまっていくサイトです。マイカードは、リンクか画像で友達に送れます。診断の内容も、いきものの名前や絵も、このサイトのオリジナルです。</p>
    <h3>診断について</h3><p>娯楽を目的としたコンテンツです。医学的・心理学的な診断ではなく、結果は性格や能力を決めつけるものではありません。気軽に、話のきっかけとして楽しんでください。</p>
    <h3>データの扱い</h3><ul>
      <li>登録は要りません。診断結果・図鑑・ともだちのカードは、お使いのブラウザの中にだけ保存されます。</li>
      <li>名前や診断結果を、サーバーに送ったり集めたりはしていません。</li>
      <li>ブラウザのデータを消すと、保存も消えます。残したいときは、マイカードのページで「セーブリンク」を控えておいてください。</li>
      <li>「マイカードを友達に送る」のリンクには、あなたが載せたカードとニックネーム、図鑑の数だけが入っています。</li>
      <li>セーブリンクには、ともだちの情報も含まれます。自分用なので、他の人には送らないでください。</li>
    </ul>
    <h3>イラストについて</h3><p>いきものの絵は、AIの力を借りて制作したオリジナルのイラストです。無断での転載や再配布はご遠慮ください。</p>
    <div class="row"><a class="btn primary" href="#/">ホームにもどる</a></div>
  </div></section>`);
}
