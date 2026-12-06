(function(){
  function installSiteSearch(){
    if(document.querySelector('.site-global-search')) return;
    const header=document.querySelector('header,.top');
    const wrap=document.createElement('div');
    wrap.className='site-global-search';
    wrap.style.cssText='position:relative;display:block;flex:0 1 300px;width:clamp(130px,28vw,300px);max-width:300px;min-width:130px;margin:0 10px 0 auto;z-index:100;';
    const input=document.createElement('input');
    input.type='search';
    input.placeholder='Search players, articles, rankings, watchlists...';
    input.setAttribute('aria-label','Search the entire site');
    input.autocomplete='off';
    input.style.cssText='display:block;width:100%;min-height:44px;padding:11px 14px;border:1px solid #555;border-radius:10px;background:#101215;color:#fff;font:inherit;font-size:14px;box-sizing:border-box;';
    const panel=document.createElement('div');
    panel.className='site-search-results';
    panel.hidden=true;
    panel.setAttribute('role','listbox');
    panel.style.cssText='position:absolute;top:calc(100% + 7px);left:0;right:0;z-index:99999;max-height:60vh;overflow:auto;background:#15171a;border:1px solid #454a51;border-radius:12px;box-shadow:0 18px 40px rgba(0,0,0,.5);padding:6px;';
    wrap.append(input,panel);
    if(header){const menu=header.querySelector('.de-menu-wrap');if(menu)header.insertBefore(wrap,menu);else header.appendChild(wrap);}
    else document.body.insertBefore(wrap,document.body.firstChild);
    const data=Array.isArray(window.siteSearchIndex)?window.siteSearchIndex:[];
    function render(){
      const q=input.value.trim().toLowerCase();
      panel.replaceChildren();
      if(q.length<2){panel.hidden=true;return;}
      const found=data.filter(x=>(x.name+' '+x.detail+' '+(x.searchText||'')).toLowerCase().includes(q))
        .sort((a,b)=>(a.name.toLowerCase()===q?-1:0)-(b.name.toLowerCase()===q?-1:0)).slice(0,12);
      if(!found.length){
        const empty=document.createElement('div');empty.textContent='No matching profiles, articles, rankings or watchlists.';
        empty.style.cssText='padding:14px;color:#a8adb5;font-size:12px;';panel.appendChild(empty);
      }
      found.forEach(item=>{
        const a=document.createElement('a');a.href=item.url;
        a.style.cssText='display:flex;flex-direction:column;gap:3px;padding:11px 12px;border-radius:8px;color:#fff;text-decoration:none;';
        const name=document.createElement('strong');name.textContent=item.name;name.style.fontSize='14px';
        const meta=document.createElement('span');meta.textContent=item.type+' · '+item.detail;meta.style.cssText='font-size:12px;color:#a8adb5;';
        a.append(name,meta);
        a.addEventListener('mouseenter',()=>a.style.background='rgba(255,116,23,.14)');
        a.addEventListener('mouseleave',()=>a.style.background='transparent');
        panel.appendChild(a);
      });
      panel.hidden=false;
    }
    input.addEventListener('input',render);
    input.addEventListener('focus',render);
    document.addEventListener('click',e=>{if(!wrap.contains(e.target))panel.hidden=true;});
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape'){panel.hidden=true;input.blur();}
      if(e.key==='Enter'){const first=panel.querySelector('a');if(first)location.href=first.href;}
    });
    const slug=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    function addAnchors(){
      document.querySelectorAll('.ranking,.player').forEach(card=>{
        const heading=card.querySelector('.name,.player-info h3,h3');
        if(!heading)return;
        const name=(heading.textContent||'').replace(/^\\s*\\d+[.)]?\\s*/,'').trim();
        if(name&&!card.id)card.id='player-'+slug(name);
      });
    }
    const watchlistMatch=location.search.match(/[?&]month=([^&]+)/);
    if(watchlistMatch){
      const select=document.querySelector('#month');
      if(select){
        const value=decodeURIComponent(watchlistMatch[1]);
        if(!Array.from(select.options).some(o=>o.value===value)){
          const option=document.createElement('option');option.value=value;option.textContent=value[0].toUpperCase()+value.slice(1)+' 2026';select.appendChild(option);
        }
        select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    const target=()=>{addAnchors();if(location.hash){const el=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(el)el.scrollIntoView({block:'center'});}};
    addAnchors();
    if(document.body){
      const observer=new MutationObserver(addAnchors);
      observer.observe(document.body,{childList:true,subtree:true});
    }
    if(location.hash)setTimeout(target,350);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installSiteSearch);
  else installSiteSearch();
})();