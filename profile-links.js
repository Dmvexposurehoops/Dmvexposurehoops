(function(){
  function classYear(){const match=document.title.match(/20(27|28|29|30|31)/);return match?match[0]:'';}
  function connect(){
    const year=classYear();
    document.querySelectorAll('.ranking .name, #players .player h3').forEach(node=>{
      if(node.querySelector('a'))return;
      const raw=node.textContent.trim();
      const name=raw.replace(/^\\s*\\d+[.)]?\\s*/,'').trim();
      if(!name)return;
      const card=node.closest('.ranking,.player');
      const school=card&&card.querySelector('.school')?card.querySelector('.school').textContent.trim():'';
      const height=card&&card.querySelector('.height')?card.querySelector('.height').textContent.replace(/^Height:\\s*/i,'').trim():'';
      const link=document.createElement('a');
      link.href='player.html?name='+encodeURIComponent(name)+'&classYear='+encodeURIComponent(year)+'&school='+encodeURIComponent(school)+'&height='+encodeURIComponent(height)+'&source='+(node.closest('.ranking')?'ranking':'watchlist');
      link.textContent=raw;link.style.color='inherit';link.style.textDecoration='none';link.className='player-profile-link';
      node.textContent='';node.appendChild(link);
    });
  }
  const observer=new MutationObserver(connect);
  observer.observe(document.body,{childList:true,subtree:true});
  connect();
})();