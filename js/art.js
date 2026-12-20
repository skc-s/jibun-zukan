/* いきもの(キャラ)の描画。仮のSVGキャラと、画像差し替えの入口。 */
/* ---------- オリジナルキャラ(SVG) ---------- */
const INK='#0f2a26';
const PAL={lilac:'#cfc0ff',mint:'#a8e8cb',sky:'#a9dff7',sand:'#ffdc8f',pink:'#ffb9b2',lime:'#dcf47f',peach:'#ffd0aa'};
const SHAPES={
 round:{p:'<ellipse cx="100" cy="116" rx="62" ry="58"/>',top:58,hw:62},
 tall:{p:'<rect x="50" y="44" width="100" height="132" rx="50"/>',top:44,hw:50},
 square:{p:'<rect x="40" y="62" width="120" height="112" rx="38"/>',top:62,hw:60},
 drop:{p:'<path d="M100 36C136 78 162 100 160 132C158 164 132 176 100 176C68 176 42 164 40 132C38 100 64 78 100 36Z"/>',top:36,hw:58},
 bean:{p:'<path d="M52 112C50 62 150 60 148 112C150 156 122 176 100 176C78 176 50 156 52 112Z"/>',top:64,hw:48}
};
const starP=(cx,cy,r)=>{let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;p.push((cx+q*Math.cos(a)).toFixed(1)+','+(cy+q*Math.sin(a)).toFixed(1))}return p.join(' ')};
const heartP=(x,y,s)=>`M${x} ${y+s*.9}C${x-s*1.7} ${y-s*.1} ${x-s*.8} ${y-s*1.3} ${x} ${y-s*.4}C${x+s*.8} ${y-s*1.3} ${x+s*1.7} ${y-s*.1} ${x} ${y+s*.9}Z`;
const EYES={
 open:(x,i)=>`<circle cx="${x}" cy="118" r="11" fill="#fff"/><circle cx="${x+(i?-2:2)}" cy="120" r="5.5" fill="${INK}" stroke="none"/><circle cx="${x+(i?-4:0)}" cy="117" r="2" fill="#fff" stroke="none"/>`,
 side:(x)=>`<circle cx="${x}" cy="118" r="11" fill="#fff"/><circle cx="${x+5}" cy="119" r="5.5" fill="${INK}" stroke="none"/>`,
 dot:(x)=>`<circle cx="${x}" cy="118" r="5.5" fill="${INK}" stroke="none"/>`,
 happy:(x)=>`<path d="M${x-10} 122Q${x} 106 ${x+10} 122"/>`,
 sleepy:(x)=>`<path d="M${x-10} 116Q${x} 128 ${x+10} 116"/>`,
 heart:(x)=>`<path d="${heartP(x,118,7)}" fill="#f2574a" stroke="${INK}" stroke-width="3"/>`,
 swirl:(x)=>`<circle cx="${x}" cy="118" r="11" fill="#fff"/><path d="M${x} 118m0 0a2 2 0 1 1 3 2a5 5 0 1 1-8-4a8 8 0 1 1 11 6" stroke-width="2.5"/>`
};
const MOUTH={
 smile:'<path d="M88 138Q100 152 112 138"/>',
 flat:'<path d="M91 143H109"/>',
 cat:'<path d="M86 138Q93 148 100 140Q107 148 114 138"/>',
 wavy:'<path d="M86 144q4.5 -7 9 0t9 0t9 0"/>',
 open:'<path d="M88 136Q100 162 112 136Z" fill="#e8554a" stroke-width="3.5"/>',
 grin:'<path d="M86 136H114Q112 154 100 154Q88 154 86 136Z" fill="#fff" stroke-width="3.5"/>'
};
const ACC={
 cap:t=>`<path d="M66 ${t+16}Q66 ${t-14} 100 ${t-14}Q134 ${t-14} 134 ${t+16}Z" fill="#3b5bff"/><path d="M126 ${t+12}H162Q166 ${t+12} 166 ${t+19}H126Z" fill="#3b5bff"/>`,
 flower:t=>`<path d="M100 ${t+4}V${t-14}"/>`+[0,72,144,216,288].map(a=>`<circle cx="${(100+9*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(t-22+9*Math.sin(a*Math.PI/180)).toFixed(1)}" r="6.5" fill="#fff" stroke-width="3"/>`).join('')+`<circle cx="100" cy="${t-22}" r="5" fill="#ffd23f" stroke-width="3"/>`,
 antenna:t=>`<path d="M100 ${t+2}V${t-24}"/><circle cx="100" cy="${t-30}" r="7.5" fill="#f2574a"/>`,
 glasses:()=>`<circle cx="76" cy="118" r="17" fill="#fff" fill-opacity=".45"/><circle cx="124" cy="118" r="17" fill="#fff" fill-opacity=".45"/><path d="M93 118H107"/>`,
 star:t=>`<polygon points="${starP(100,t-22,15)}" fill="#ffd23f" stroke-width="3.5"/>`,
 sprout:t=>`<path d="M100 ${t+4}Q100 ${t-8} 100 ${t-16}"/><path d="M100 ${t-14}Q80 ${t-36} 70 ${t-22}Q80 ${t-8} 100 ${t-14}Z" fill="#6fcf97"/><path d="M100 ${t-14}Q120 ${t-36} 130 ${t-22}Q120 ${t-8} 100 ${t-14}Z" fill="#6fcf97"/>`,
 catears:(t,b)=>`<path d="M60 ${t+30}L56 ${t-8}L96 ${t+8}Z" fill="${b}"/><path d="M140 ${t+30}L144 ${t-8}L104 ${t+8}Z" fill="${b}"/><path d="M64 ${t+14}L63 ${t+2}L78 ${t+8}Z" fill="#ff9f9a" stroke="none"/><path d="M136 ${t+14}L137 ${t+2}L122 ${t+8}Z" fill="#ff9f9a" stroke="none"/>`,
 whiskers:()=>`<path d="M44 134H64M46 144L64 140M156 134H136M154 144L136 140" stroke-width="3"/>`,
 bow:t=>`<path d="M134 ${t+14}L158 ${t+2}V${t+26}Z" fill="#f2574a"/><path d="M134 ${t+14}L112 ${t+2}V${t+26}Z" fill="#f2574a"/><circle cx="134" cy="${t+14}" r="6" fill="#ff8f86"/>`,
 partyhat:t=>`<path d="M72 ${t+14}L100 ${t-40}L128 ${t+14}Z" fill="#3b5bff"/><path d="M82 ${t-4}L118 ${t-4}" stroke="#ffd23f" stroke-width="5"/><circle cx="100" cy="${t-42}" r="7" fill="#ffd23f"/>`,
 headphones:t=>`<path d="M54 114Q54 ${t-8} 100 ${t-8}Q146 ${t-8} 146 114" stroke-width="6"/><rect x="42" y="100" width="16" height="32" rx="8" fill="#f2574a"/><rect x="142" y="100" width="16" height="32" rx="8" fill="#f2574a"/>`,
 flame:t=>`<path d="M100 ${t-36}Q122 ${t-14} 110 ${t+6}Q104 ${t-4} 100 ${t-2}Q96 ${t-4} 90 ${t+6}Q78 ${t-14} 100 ${t-36}Z" fill="#ff9f43"/><path d="M100 ${t-16}Q108 ${t-6} 100 ${t+2}Q92 ${t-6} 100 ${t-16}Z" fill="#ffd23f" stroke="none"/>`,
 sweat:t=>`<path d="M152 ${t+22}Q162 ${t+38} 152 ${t+46}Q142 ${t+38} 152 ${t+22}Z" fill="#8fd3ff" stroke-width="3.5"/>`,
 hearts:t=>`<path d="${heartP(154,t+8,6)}" fill="#f2574a" stroke-width="3"/><path d="${heartP(46,t+28,5)}" fill="#ff8f86" stroke-width="3"/>`,
 bunny:(t,b)=>`<g transform="rotate(-10 78 ${t+10})"><ellipse cx="78" cy="${t-14}" rx="12" ry="30" fill="${b}"/><ellipse cx="78" cy="${t-10}" rx="5" ry="18" fill="#ff9f9a" stroke="none"/></g><g transform="rotate(10 122 ${t+10})"><ellipse cx="122" cy="${t-14}" rx="12" ry="30" fill="${b}"/><ellipse cx="122" cy="${t-10}" rx="5" ry="18" fill="#ff9f9a" stroke="none"/></g>`,
 headband:t=>`<path d="M54 ${t+34}Q100 ${t+20} 146 ${t+34}" stroke="${INK}" stroke-width="13"/><path d="M54 ${t+34}Q100 ${t+20} 146 ${t+34}" stroke="#f2574a" stroke-width="7"/><polygon points="${starP(100,t+30,8)}" fill="#fff" stroke-width="2"/>`,
 megaphone:()=>`<path d="M150 126L186 106V148L150 136Z" fill="#ffd23f"/><rect x="138" y="124" width="14" height="14" rx="3" fill="${INK}"/>`,
 monocle:()=>`<circle cx="124" cy="118" r="17" fill="#fff" fill-opacity=".45"/><path d="M130 134Q146 156 150 172" stroke-width="2.5"/>`,
 bulb:t=>`<circle cx="156" cy="${t-2}" r="11" fill="#ffe36e"/><rect x="151" y="${t+9}" width="10" height="7" rx="2" fill="#c9cfcc" stroke-width="3"/><path d="M156 ${t-22}v-5M140 ${t-14}l-4-4M172 ${t-14}l4-4" stroke-width="3"/>`,
 confetti:t=>`<circle cx="52" cy="${t-4}" r="4" fill="#f2574a" stroke="none"/><circle cx="150" cy="${t-12}" r="4" fill="#3b5bff" stroke="none"/><rect x="158" y="${t+26}" width="8" height="8" fill="#ffd23f" stroke="none" transform="rotate(20 162 ${t+30})"/><rect x="36" y="${t+22}" width="8" height="8" fill="#00a896" stroke="none" transform="rotate(-20 40 ${t+26})"/>`
};
Object.assign(ACC,{
 crown:t=>`<path d="M76 ${t+12}L80 ${t-10}L92 ${t+2}L100 ${t-14}L108 ${t+2}L120 ${t-10}L124 ${t+12}Z" fill="#ffd23f"/>`,
 flask:()=>`<path d="M158 112V128L146 150Q144 156 150 156H170Q176 156 174 150L162 128V112Z" fill="#9be7ff" fill-opacity=".85"/><path d="M154 112H166"/><circle cx="160" cy="146" r="3" fill="#fff" stroke="none"/>`,
 captainhat:t=>`<path d="M62 ${t+16}Q64 ${t-8} 100 ${t-10}Q136 ${t-8} 138 ${t+16}Z" fill="#fff"/><path d="M60 ${t+16}H140V${t+25}H60Z" fill="#3b5bff"/><circle cx="100" cy="${t+4}" r="5" fill="#ffd23f" stroke-width="2.5"/>`,
 flag:()=>`<path d="M24 156V82"/><path d="M24 84L62 95L24 108Z" fill="#f2574a"/>`,
 goggles:t=>`<path d="M56 ${t+30}Q100 ${t+20} 144 ${t+30}" stroke-width="7"/><circle cx="82" cy="${t+30}" r="12" fill="#9be7ff"/><circle cx="118" cy="${t+30}" r="12" fill="#9be7ff"/>`,
 lantern:()=>`<path d="M34 108V122"/><rect x="21" y="122" width="26" height="30" rx="6" fill="#ffd23f"/><path d="M28 122V152M40 122V152" stroke-width="2.5"/><path d="M14 118l-6-4M54 118l6-4M34 104V98" stroke-width="3"/>`,
 moon:t=>`<path d="M54 ${t-20}A17 17 0 1 0 70 ${t+4}A13 13 0 1 1 54 ${t-20}Z" fill="#ffe36e" stroke-width="3.5"/>`,
 quill:()=>`<path d="M178 94L156 152" stroke-width="3"/><path d="M178 94Q194 110 170 128Q166 110 178 94Z" fill="#fff"/>`,
 beret:t=>`<ellipse cx="96" cy="${t+10}" rx="36" ry="15" fill="#f2574a"/><circle cx="104" cy="${t-6}" r="4.5" fill="#f2574a"/>`,
 pompom:()=>[28,172].map(x=>`<path d="M${x} 132l${x<100?-8:8} -18M${x} 132v-22M${x} 132l${x<100?8:-8} -18" stroke="#ffd23f" stroke-width="3"/><circle cx="${x}" cy="130" r="13" fill="#ffd23f"/>`).join(''),
 firework:t=>[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,c=['#f2574a','#ffd23f','#3b5bff','#00a896'][i%4];return `<path d="M${(100+14*Math.cos(a)).toFixed(1)} ${(t-28+14*Math.sin(a)).toFixed(1)}L${(100+28*Math.cos(a)).toFixed(1)} ${(t-28+28*Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="5"/>`}).join('')+`<circle cx="100" cy="${t-28}" r="5" fill="#fff" stroke-width="3"/>`,
 clipboard:()=>`<rect x="150" y="112" width="28" height="38" rx="4" fill="#fff"/><rect x="157" y="107" width="14" height="9" rx="2" fill="${INK}"/><path d="M156 128H172M156 136H172M156 144H166" stroke-width="2.5"/>`,
 scarf:()=>`<path d="M62 152Q100 168 138 152V164Q100 180 62 164Z" fill="#f2574a"/><rect x="116" y="160" width="15" height="24" rx="5" fill="#f2574a"/>`,
 cup:()=>`<path d="M20 140H48V152Q48 162 34 162Q20 162 20 152Z" fill="#fff"/><path d="M48 144Q60 144 58 152Q56 157 48 155" stroke-width="3"/><path d="M29 132q-3-6 0-11M39 132q-3-6 0-11" stroke-width="2.5"/>`,
 tie:()=>`<path d="M100 150L89 158L100 165L111 158Z" fill="#f2574a"/><path d="M100 165L92 184H108Z" fill="#f2574a"/>`,
 whistle:()=>`<path d="M100 150L120 158" stroke-width="2.5"/><rect x="114" y="154" width="22" height="11" rx="5.5" fill="#c9cfcc"/>`,
 wrench:()=>`<path d="M178 98L158 152" stroke-width="8"/><path d="M178 98L158 152" stroke="#c9cfcc" stroke-width="3.5"/><circle cx="180" cy="94" r="9" fill="#c9cfcc"/>`,
 bandana:t=>`<path d="M58 ${t+30}Q100 ${t+16} 142 ${t+30}L100 ${t+50}Z" fill="#f2574a"/>`,
 brush:()=>`<path d="M180 96L158 152" stroke-width="4"/><path d="M180 96Q192 88 188 80Q176 84 174 96Z" fill="#3b5bff"/>`,
 sunglasses:()=>`<rect x="56" y="106" width="40" height="24" rx="10" fill="${INK}"/><rect x="104" y="106" width="40" height="24" rx="10" fill="${INK}"/><path d="M96 114H104"/><path d="M64 112l8 0" stroke="#fff" stroke-width="3"/>`,
 bolt:t=>`<path d="M160 ${t-8}L144 ${t+16}H156L148 ${t+38}L172 ${t+10}H160Z" fill="#ffd23f"/>`,
 popper:()=>`<path d="M146 152L162 122L182 142Z" fill="#ff7ab6"/><path d="M166 118q6-16 18-10M172 128q16-8 20 6" stroke-width="3"/>`
});
const BACK=['catears','bunny'];
let CP=0;
function mascot(sp){
  const sh=SHAPES[sp.shape],t=sh.top,b=sp.body,tilt=sp.tilt||0,ac=sp.acc||[];
  const eyes=EYES[sp.eyes];
  const front=ac.filter(a=>!BACK.includes(a)).map(a=>ACC[a](t,b)).join('');
  const back=ac.filter(a=>BACK.includes(a)).map(a=>ACC[a](t,b)).join('');
  const arm=(s)=>`<ellipse cx="${100+s*(sh.hw-1)}" cy="136" rx="13" ry="9" fill="${b}" transform="rotate(${s*-28} ${100+s*(sh.hw-1)} 136)"/>`;
  return `<svg class="mas" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">`
   +`<ellipse cx="100" cy="186" rx="52" ry="6" fill="${INK}" fill-opacity=".16" stroke="none"/>`
   +`<g transform="rotate(${tilt} 100 176)">${back}${arm(-1)}${arm(1)}<ellipse cx="78" cy="177" rx="16" ry="8" fill="${b}"/><ellipse cx="122" cy="177" rx="16" ry="8" fill="${b}"/>`
   +`<defs><clipPath id="cp${++CP}">${sh.p}</clipPath></defs><g fill="${b}">${sh.p}</g>`
   +`<g clip-path="url(#cp${CP})" stroke="none"><ellipse cx="136" cy="176" rx="74" ry="52" fill="${INK}" fill-opacity=".08"/><ellipse cx="72" cy="${t+26}" rx="19" ry="9" fill="#fff" fill-opacity=".6" transform="rotate(-32 72 ${t+26})"/></g><g fill="none">${sh.p}</g>`
   +(sp.cheeks?`<ellipse cx="60" cy="134" rx="9" ry="6" fill="#ff7f7a" fill-opacity=".55" stroke="none"/><ellipse cx="140" cy="134" rx="9" ry="6" fill="#ff7f7a" fill-opacity=".55" stroke="none"/>`:'')
   +`${eyes(76,0)}${eyes(124,1)}${MOUTH[sp.mouth]}${front}</g></svg>`;
}
const SPEC_CORE={
 gunshi:{shape:'tall',body:PAL.lilac,eyes:'dot',mouth:'flat',acc:['glasses','crown']},
 hakase:{shape:'bean',body:PAL.lilac,eyes:'swirl',mouth:'wavy',acc:['flask'],tilt:6},
 taicho:{shape:'square',body:PAL.lilac,eyes:'open',mouth:'grin',acc:['captainhat','flag']},
 hatsumei:{shape:'round',body:PAL.lilac,eyes:'side',mouth:'grin',acc:['goggles','bulb'],tilt:-5},
 todai:{shape:'tall',body:PAL.mint,eyes:'sleepy',mouth:'smile',cheeks:1,acc:['lantern','moon']},
 shijin:{shape:'bean',body:PAL.mint,eyes:'happy',mouth:'smile',cheeks:1,acc:['quill','moon'],tilt:6},
 oendan:{shape:'square',body:PAL.mint,eyes:'open',mouth:'open',cheeks:1,acc:['headband','pompom']},
 hanabi:{shape:'round',body:PAL.mint,eyes:'open',mouth:'open',cheeks:1,acc:['firework'],tilt:-4},
 banin:{shape:'tall',body:PAL.sky,eyes:'dot',mouth:'flat',acc:['cap','clipboard']},
 nukumori:{shape:'bean',body:PAL.sky,eyes:'happy',mouth:'smile',cheeks:1,acc:['scarf','hearts']},
 dandori:{shape:'square',body:PAL.sky,eyes:'open',mouth:'grin',acc:['tie','whistle']},
 omotenashi:{shape:'round',body:PAL.sky,eyes:'happy',mouth:'open',cheeks:1,acc:['bow','cup']},
 udekiki:{shape:'bean',body:PAL.sand,eyes:'dot',mouth:'flat',acc:['bandana','wrench'],tilt:6},
 ekaki:{shape:'bean',body:PAL.sand,eyes:'sleepy',mouth:'smile',cheeks:1,acc:['beret','brush'],tilt:5},
 tobikomi:{shape:'round',body:PAL.sand,eyes:'open',mouth:'grin',acc:['sunglasses','bolt'],tilt:-5},
 party:{shape:'round',body:PAL.sand,eyes:'happy',mouth:'open',cheeks:1,acc:['popper','confetti','star']}
};
const specT16=c=>SPEC_CORE[c];
const SPECS={
 love:{a:{shape:'round',body:PAL.pink,eyes:'heart',mouth:'open',cheeks:1,acc:['flame']},
  b:{shape:'bean',body:PAL.mint,eyes:'sleepy',mouth:'smile',cheeks:1,acc:['sprout']},
  c:{shape:'round',body:PAL.peach,eyes:'side',mouth:'cat',acc:['catears','whiskers'],tilt:-5},
  d:{shape:'square',body:PAL.sand,eyes:'happy',mouth:'smile',cheeks:1,acc:['bow','hearts']}},
 att:{a:{shape:'round',body:PAL.sky,eyes:'open',mouth:'smile',acc:['flower']},
  b:{shape:'drop',body:PAL.lilac,eyes:'open',mouth:'wavy',acc:['sweat']},
  c:{shape:'tall',body:PAL.mint,eyes:'sleepy',mouth:'flat',acc:['headphones']},
  d:{shape:'bean',body:PAL.peach,eyes:'swirl',mouth:'wavy',acc:['hearts'],tilt:7}},
 oshi:{a:{shape:'round',body:PAL.lilac,eyes:'happy',mouth:'open',cheeks:1,acc:['pompom','headband']},
  b:{shape:'bean',body:PAL.sky,eyes:'sleepy',mouth:'smile',cheeks:1,acc:['hearts']},
  c:{shape:'tall',body:PAL.mint,eyes:'open',mouth:'flat',acc:['glasses','clipboard']},
  d:{shape:'square',body:PAL.peach,eyes:'happy',mouth:'grin',acc:['quill','popper']}},
 role:{a:{shape:'round',body:PAL.sand,eyes:'happy',mouth:'open',cheeks:1,acc:['partyhat','confetti']},
  b:{shape:'bean',body:PAL.pink,eyes:'happy',mouth:'smile',cheeks:1,acc:['bunny']},
  c:{shape:'square',body:PAL.lime,eyes:'open',mouth:'grin',acc:['headband','megaphone']},
  d:{shape:'tall',body:PAL.lilac,eyes:'side',mouth:'flat',acc:['monocle','bulb']}}
};

/* ---------- いきものの絵の入口 ----------
   assets/creatures/manifest.js に "診断id/タイプ名" が載っている絵は、その画像(PNG)を表示します。
   載っていないものは、この仮のSVGキャラを表示します。画像の仕様は docs/ART.md を見てください。 */
const Art={
  specFor(id,slug){
    const d=DIAGS[id];
    if(id==='core')return SPEC_CORE[slug];
    const old={love:'love',dist:'att',mate:'role',oshi:'oshi'}[id],i=d.order.indexOf(slug);
    if(!old||i>3)return Art.genSpec(id,slug);
    return SPECS[old]['abcd'[i]];
  },
  /* 絵がまだ無い診断用の、仮キャラ。診断IDとタイプ順から、形・色・小物を自動で決める */
  genSpec(id,slug){
    const di=ORDER.indexOf(id),ti=DIAGS[id].order.indexOf(slug),n=di*10+ti;
    const sh=Object.keys(SHAPES),ey=Object.keys(EYES),mo=Object.keys(MOUTH),ac=Object.keys(ACC),pal=Object.values(PAL);
    const acc=[ac[(n*7+3)%ac.length]];if(ti%2)acc.push(ac[(n*11+5)%ac.length]);
    return {shape:sh[n%sh.length],body:pal[(n*3+1)%pal.length],eyes:ey[(n*2+di)%ey.length],mouth:mo[(n+di)%mo.length],cheeks:n%2,acc:[...new Set(acc)]};
  },
  svg(id,slug){return mascot(Art.specFor(id,slug))},
  /* 1ファイル版HTMLでは、絵を ART_DATA(base64)に埋め込む */
  src(id,slug){return (typeof ART_DATA!=='undefined'&&ART_DATA[id+'/'+slug])||`assets/creatures/${id}/${slug}.webp`},
  has(id,slug){return typeof ART_MANIFEST!=='undefined'&&ART_MANIFEST.includes(id+'/'+slug)},
  html(id,slug){
    return Art.has(id,slug)
      ?`<img class="cr" src="${Art.src(id,slug)}" alt="" data-id="${id}" data-slug="${slug}" onerror="Art.fallback(this)">`
      :Art.svg(id,slug);
  },
  fallback(img){img.onerror=null;img.outerHTML=Art.svg(img.dataset.id,img.dataset.slug)},
  /* 書き出し画像用: 画像を読み込む。なければ仮SVGを画像にする */
  load(id,slug){
    const fromSvg=()=>new Promise(r=>{const s=new Image();s.onload=()=>r(s);s.onerror=()=>r(null);s.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Art.svg(id,slug))});
    if(!Art.has(id,slug))return fromSvg();
    return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(fromSvg());i.src=Art.src(id,slug)});
  }
};
const art=(id,slug)=>Art.html(id,slug);
