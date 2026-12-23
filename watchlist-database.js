(async function(){
'use strict';
try{
 const heading=document.querySelector('h1'),select=document.getElementById('month');
 const classYear=(heading?.textContent||'').match(/20\\d{2}/)?.[0];
 if(!classYear||!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY)return;
 const db=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 const {data,error}=await db.from('watchlist_entries').select('player_name,height,month_key,month_label,created_at').eq('class_year',classYear).order('created_at',{ascending:true});
 if(error)throw error;
 if(select&&typeof watchlists!=='undefined'){
  for(const entry of data||[]){
   const key=entry.month_key;
   if(!watchlists[key])watchlists[key]=[];
   if(!watchlists[key].some(player=>player[0].toLowerCase()===entry.player_name.toLowerCase()))watchlists[key].push([entry.player_name,entry.height||'Not listed']);
   if(!Array.from(select.options).some(option=>option.value===key)){
    const option=document.createElement('option');option.value=key;option.textContent=entry.month_label;select.append(option);
   }
  }
  if(typeof window.displayPlayers==='function')window.displayPlayers();
 }else{
  const main=document.querySelector('main')||document.body,sections=new Map();
  for(const entry of data||[]){
   let section=sections.get(entry.month_key)||document.getElementById(entry.month_key);
   if(!section){
    section=document.createElement('section');section.id=entry.month_key;section.className='card';section.style.cssText='padding:22px;margin:18px 0';
    const title=document.createElement('h2');title.textContent=entry.month_label;
    const list=document.createElement('div');list.className='watchlist';section.append(title,list);main.append(section);sections.set(entry.month_key,section);
   }
   const list=section.querySelector('.watchlist');if(!list)continue;
   if([...list.children].some(card=>card.textContent.trim().toLowerCase().includes(entry.player_name.toLowerCase())))continue;
   const card=document.createElement('article');card.className='player db-watchlist-player';
   const name=document.createElement('h3'),link=document.createElement('a');link.href='player.html?name='+encodeURIComponent(entry.player_name);link.textContent=entry.player_name;name.append(link);
   const height=document.createElement('div');height.className='height';height.textContent='Height: '+(entry.height||'Not listed');
   card.append(name,height);list.append(card);
  }
  const input=document.getElementById('watchlistSearch');
  if(input)input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();document.querySelectorAll('.db-watchlist-player').forEach(card=>card.style.display=card.textContent.toLowerCase().includes(q)?'':'none');});
 }
}catch(error){console.error('Could not load approved monthly watchlist entries:',error);}
})();