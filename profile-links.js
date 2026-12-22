(function () {
  "use strict";
  function yearFromPage() {
    const m=(document.title+" "+location.pathname).match(/20(27|28|29|30|31)/);
    return m ? m[0] : "";
  }
  function getCardInfo(card) {
    const node=card.querySelector(".name, .player-info h3, .info h3, h3, .player-name");
    if(!node) return null;
    const name=(node.textContent||"").replace(/^\s*\d+[.)]?\s*/,"").trim();
    if(!name) return null;
    let school=(card.querySelector(".school")?.textContent||"").trim();
    if(!school) {
      const p=card.querySelector(".player-info p, .info p");
      school=(p?.textContent||"").trim();
    }
    const height=(card.querySelector(".height")?.textContent||"").replace(/^Height:\s*/i,"").trim();
    const href="player.html?name="+encodeURIComponent(name)
      +"&classYear="+encodeURIComponent(yearFromPage())
      +"&school="+encodeURIComponent(school)
      +"&height="+encodeURIComponent(height);
    return {name,node,school,href};
  }
  function decorate() {
    document.querySelectorAll(".ranking, .player, .player-card").forEach(card=>{
      const info=getCardInfo(card);
      if(!info) return;
      card.style.cursor="pointer";
      card.setAttribute("data-profile-href",info.href);
      const anchor=info.node.querySelector("a.player-profile-link");
      if(anchor) anchor.href=info.href;
      else {
        const a=document.createElement("a");
        a.className="player-profile-link";
        a.href=info.href;
        a.textContent=info.node.textContent;
        a.style.color="inherit";
        a.style.textDecoration="none";
        info.node.textContent="";
        info.node.appendChild(a);
      }
      if(!card.querySelector(":scope > .player-profile-action")) {
        const action=document.createElement("a");
        action.className="player-profile-action";
        action.href=info.href;
        action.textContent="View Profile · Claim Profile";
        action.style.cssText="display:inline-block;margin-top:10px;color:#ff8a33;font-weight:700;text-decoration:none";
        card.appendChild(action);
      }
    });
  }
  document.addEventListener("click",function(event){
    const card=event.target.closest(".ranking, .player, .player-card");
    if(!card || event.target.closest("a,button,input,select")) return;
    const href=card.getAttribute("data-profile-href");
    if(href) window.location.href=href;
  },true);
  document.addEventListener("keydown",function(event){
    if(event.key!=="Enter" && event.key!==" ") return;
    const card=event.target.closest(".ranking, .player, .player-card");
    if(!card || event.target.closest("a,button,input,select")) return;
    const href=card.getAttribute("data-profile-href");
    if(href){event.preventDefault();window.location.href=href;}
  },true);
  function start(){
    decorate();
    new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
