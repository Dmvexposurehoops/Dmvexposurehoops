(function(){
  const header=document.querySelector('header,.top');
  if(!header || document.querySelector('.site-global-search')) return;
  const wrap=document.createElement('div'); wrap.className='site-global-search';
  const input=document.createElement('input'); input.type='search'; input.placeholder='Search players, articles, rankings, watchlists...'; input.setAttribute('aria-label','Search the entire site'); input.autocomplete='off';
  const panel=document.createElement('div'); panel.className='site-search-results'; panel.hidden=true; panel.setAttribute('role','listbox');
  wrap.append(input,panel); header.appendChild(wrap);
  const data=Array.isArray(window.siteSearchIndex)?window.siteSearchIndex:[];
  function render(){
    const q=input.value.trim().toLowerCase(); panel.innerHTML='';
    if(q.length<2){panel.hidden=true;return;}
    const found=data.filter(x=>(x.name+' '+x.detail+' '+(x.searchText||'')).toLowerCase().includes(q))
      .sort((a,b)=>(a.name.toLowerCase()===q?-1:0)-(b.name.toLowerCase()===q?-1:0)).slice(0,12);
    if(!found.length){const empty=document.createElement('div');empty.className='site-search-empty';empty.textContent='No matching profiles, articles, rankings or watchlists.';panel.appendChild(empty);}
    found.forEach(item=>{
      const a=document.createElement('a');a.className='site-search-result';a.href=item.url;
      const name=document.createElement('strong');name.textContent=item.name;
      const meta=document.createElement('span');meta.textContent=item.type+' · '+item.detail;
      a.append(name,meta);panel.appendChild(a);
    });
    panel.hidden=false;
  }
  input.addEventListener('input',render);
  input.addEventListener('focus',render);
  document.addEventListener('click',e=>{if(!wrap.contains(e.target))panel.hidden=true;});
  input.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true;input.blur();}if(e.key==='Enter'){const first=panel.querySelector('a');if(first)location.href=first.href;}});
  const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function addAnchors(){
    document.querySelectorAll('.ranking,.player').forEach(card=>{
      let heading=card.querySelector('.name,.player-info h3,h3');
      if(!heading)return;
      const name=(heading.textContent||'').replace(/^\s*\d+[.)]?\s*/,'').trim();
      if(name && !card.id)card.id='player-'+slug(name);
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
      select.value=value;
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }
  const target=()=>{addAnchors();if(location.hash){const el=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(el)el.scrollIntoView({block:'center'});}};
  addAnchors();
  const observer=new MutationObserver(()=>{addAnchors();});
  observer.observe(document.body,{childList:true,subtree:true});
  if(location.hash)setTimeout(target,300);
})();