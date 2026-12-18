(() => {
  'use strict';
  const view = document.querySelector('#view');
  const home = () => ['', '#', '#/', '#/lotteryhall'].includes(location.hash);
  const names = ['全部','赛车飞艇','六合彩','时时彩','快三','收藏'];
  const order = ['fast-race-1','fast-mark6-1','fast-tensc','fast-k3','fast-airship-5','fast-txffc','fast-bjrace','fast-luckyrace','fast-ship10','newhk','newmo','hk'];
  const minutes = {'fast-race-1':75,'fast-ship10':300,'fast-bjrace':600,'fast-airship-5':300,'fast-luckyrace':180};
  const categories = [/./,/赛车|飞艇|幸运10/,/六合彩/,/时时彩|分分彩/,/快三/];
  const storageKey = 'hall157.favorites.v1';
  const favorites = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(saved))saved.filter(k=>order.includes(k)).forEach(k=>favorites.add(k));
  } catch {}
  const icon = id=>id==='star'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3 6.6 7.1 1-5.2 5.1 1.3 7.1L12 18.3l-6.2 3.5 1.3-7.1-5.2-5.1L9 8.6z"/></svg>':`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"></use></svg>`;
  const nav = items=>items.map(([id,label,dest])=>dest.startsWith('@')?`<button type="button" data-hall-action="${dest.slice(1)}">${icon(id)}${label}</button>`:`<a href="#/${dest}">${icon(id)}${label}</a>`).join('');
  const shortcuts = [['user','个人中心','me'],['book','我的注单','bets'],['star','我的收藏','@fav'],['rules','玩法说明','rules'],['award','开奖记录','history'],['trend','号码走势','trend'],['rank','排行榜','rank'],['home','访问线路','@lines']];
  const dock = [['home','大厅','@home'],['star','收藏','@fav'],['award','开奖','history'],['book','注单','bets'],['user','我的','me']];
  let selected=0, slide=0, stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, root;
  const banner=`<section class="h-deck" aria-label="大厅轮播">
    <div class="h-track">
      <button class="h-slide h-brand" data-hall-action="copy"><span>收 藏 本 站 网 址</span><b>157751<small>.com</small></b><i>复制网址  ›</i></button>
      <div class="h-slide h-route"><b>大厅访问线路</b><a href="https://157751.com/#/lotteryhall">主站　157751.com ›</a><a href="https://cpdt.789012.com/#/lotteryhall">备用　cpdt.789012.com ›</a></div>
      <button class="h-slide h-race" data-hall-action="race"><span>极速赛车 · 幸运赛车</span><b>赛车飞艇专区</b><i>查看玩法  ›</i></button>
    </div>
    <div class="h-pips">${[0,1,2].map(i=>`<button type="button" data-hall-page="${i}" aria-label="第${i+1}张"></button>`).join('')}</div>
    <button class="h-pause" data-hall-action="pause"></button>
  </section>`;
  function build(grid) {
    const periods = new Map();
    try {
      for(const row of JSON.parse(sessionStorage.getItem('lh-bootstrap-v1')||'{}').data.games) periods.set(row.id,Number(row.intervalSec));
    } catch {}
    const fragment=document.createElement('div');
    fragment.className='hall18x';
    fragment.innerHTML=`<div class="h-top">${banner}
      <div class="h-news"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9"><path d="M3 9h5l9-5v16l-9-5H3zM6 15l2 6h3l-2-6m11-7q4 4 0 8"/></svg><span>演示大厅 · 开奖时间以玩法页倒计时为准</span><a href="#/rules">规则 ›</a></div>
      </div><div class="h-auth"></div><nav class="h-quick">${nav(shortcuts)}</nav>
      <section class="h-library"><nav class="h-tabs">${names.map((name,n)=>`<button data-hall-cat="${n}">${name}</button>`).join('')}</nav>
      <header><strong></strong><button data-hall-action="edit">☆ 管理收藏</button></header>
      <div class="h-grid"></div><p hidden>还没有收藏。点「管理收藏」选择常用玩法。</p></section>
      <div class="h-foot">模拟体验 · 不提供真实交易</div>
      <nav class="h-dock" aria-label="大厅导航">${nav(dock)}</nav>
      <div class="h-status" role="status"></div>`;
    const cards=Array.from(grid.querySelectorAll('.game-cell'));
    function id(card){return (card.getAttribute('href')||'').split('/').pop()}
    function weight(card){const i=order.indexOf(id(card));return i===-1?100:i}
    for(const card of cards.sort((a,b)=>weight(a)-weight(b))){
      const key=id(card), title=card.querySelector('.game-name').textContent;
      const wrap=document.createElement('div');
      wrap.dataset.kind=title;wrap.dataset.key=key;
      if(key) {
        const duration=periods.get(key)||minutes[key]||60;
        const daily={hk:'每周二、四、六',newhk:'每天一期',newmo:'每天一期'};
        card.querySelector('.game-issue').textContent=daily[key]||(Math.max(1,Math.round(duration/60))+'分钟一期');
        if(key==='newhk')card.href='#/bet/newhk';
        wrap.innerHTML=`<button class="h-fav" data-hall-pin="${key}" aria-label="收藏${title}">${icon('star')}</button>`;
      }
      wrap.prepend(card);
      fragment.querySelector('.h-grid').append(wrap);
    }
    for(const item of view.querySelectorAll('.points-bar:not(.guest),[data-reg-banner]'))fragment.querySelector('.h-auth').append(item);
    return fragment;
  }
  let editing=false;
  function filter(category,scroll=false) {
    selected=category;
    root.classList.toggle('h-edit',editing);
    root.querySelectorAll('[data-hall-cat]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
    root.querySelector('.h-library strong').textContent=editing?'点星标收藏玩法':selected===0?'热门彩种':selected===5?'我的收藏':names[selected];
    root.querySelector('[data-hall-action="edit"]').textContent=editing?'完成':'☆ 管理收藏';
    let count=0;
    root.querySelectorAll('.h-grid > div').forEach(w=>{
      const fav=favorites.has(w.dataset.key);
      w.hidden=selected===5?!fav:!categories[selected].test(w.dataset.kind);
      if(!w.hidden)count++;
      w.querySelector('.h-fav')?.setAttribute('aria-pressed',fav);
    });
    root.querySelector('.h-library p').hidden=count!==0;
    root.querySelectorAll('.h-dock button').forEach(b=>b.classList.toggle('active',b.dataset.hallAction===(selected===5?'fav':'home')));
    if(scroll)root.querySelector('.h-library').scrollIntoView({block:'start'});
  }
  function advance(i) {
    clearTimeout(timer);
    if(!root || !home()) return;
    slide=(i+3)%3;
    root.querySelector('.h-track').style.transform=`translate3d(-${slide*100}%,0,0)`;
    root.querySelectorAll('.h-slide').forEach((item,j)=>item.inert=slide!==j);
    root.querySelectorAll('[data-hall-page]').forEach((b,j)=>b.setAttribute('aria-pressed',slide===j));
    const toggle=root.querySelector('.h-pause');
    toggle.textContent=stopped?'▶':'Ⅱ';
    toggle.setAttribute('aria-label',stopped?'播放轮播':'暂停轮播');
    if(!stopped && !document.hidden)timer=setTimeout(()=>advance(slide+1),5200);
  }
  function bind(){
    let start,swiped=false;
    const deck=root.querySelector('.h-deck');
    deck.addEventListener('touchstart',e=>{start=e.touches[0];swiped=false;clearTimeout(timer)},{passive:true});
    deck.addEventListener('touchend',e=>{
      if(!start)return;
      const t=e.changedTouches[0],dx=t.clientX-start.clientX;
      swiped=Math.abs(dx)>28 && Math.abs(dx)>Math.abs(t.clientY-start.clientY);
      advance(slide+(swiped?(dx<0?1:-1):0));start=null;
      if(swiped)setTimeout(()=>swiped=false,350);
    },{passive:true});
    deck.addEventListener('touchcancel',()=>advance(slide));
    deck.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation();swiped=false}},true);
    root.addEventListener('click',async e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const d=b.dataset;
      if(d.hallPage!==undefined)return advance(+d.hallPage);
      if(d.hallCat!==undefined){editing=false;return filter(+d.hallCat)}
      if(d.hallPin){
        const k=d.hallPin;
        if(favorites.has(k))favorites.delete(k);else favorites.add(k);
        try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch{}
        return filter(selected);
      }
      switch(d.hallAction){
        case 'fav':editing=false;filter(5,true);break;
        case 'race':editing=false;filter(1,true);break;
        case 'home':editing=false;filter(0);window.scrollTo(0,0);break;
        case 'edit':editing=!editing;filter(editing?0:selected);break;
        case 'pause':stopped=!stopped;advance(slide);break;
        case 'lines':advance(1);window.scrollTo(0,0);break;
        case 'copy':{
          const msg=root.querySelector('.h-status');
          try{await navigator.clipboard.writeText('https://157751.com/');msg.textContent='已复制大厅网址'}
          catch{msg.textContent='长按复制 https://157751.com/'}
          setTimeout(()=>msg.textContent='',4000);break;
        }
      }
    });
  }
  function sync(){
    if(root?.isConnected&&home())return;
    clearTimeout(timer);root=null;
    document.body.classList.toggle('has-hall18x',home());
    if(!home())return;
    const grid=view.querySelector('.hot-grid.hall18');
    if(!grid)return;
    root=build(grid);
    view.replaceChildren(root);
    bind();filter(selected);advance(slide);
  }
  new MutationObserver(sync).observe(view,{childList:true});
  window.addEventListener('hashchange',sync);
  document.addEventListener('visibilitychange',()=>advance(slide));
  sync();
})();
