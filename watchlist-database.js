(async function(){
'use strict';
try{
 const heading=document.querySelector('h1'),select=document.getElementById('month');
 const classYear=(heading?.textContent||'').match(/20\\d{2}/)?.[0];
 if(!classYear||!select||typeof watchlists==='undefined'||!window.supabase||!window.DMV_SUPABASE_URL||!window.DMV_SUPABASE_PUBLISHABLE_KEY)return;
 const db=window.supabase.createClient(window.DMV_SUPABASE_URL,window.DMV_SUPABASE_PUBLISHABLE_KEY);
 const {data,error}=await db.from('watchlist_entries').select('player_name,height,month_key,month_label,created_at').eq('class_year',classYear).order('created_at',{ascending:true});
 if(error)throw error;
 for(const entry of data||[]){
  const key=entry.month_key;
  if(!watchlists[key])watchlists[key]=[];
  if(!watchlists[key].some(player=>player[0].toLowerCase()===entry.player_name.toLowerCase()))watchlists[key].push([entry.player_name,entry.height||'Not listed']);
  if(!Array.from(select.options).some(option=>option.value===key)){
   const option=document.createElement('option');option.value=key;option.textContent=entry.month_label;select.append(option);
  }
 }
 if(typeof window.displayPlayers==='function')window.displayPlayers();
}catch(error){console.error('Could not load approved monthly watchlist entries:',error);}
})();