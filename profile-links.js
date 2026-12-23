(function(){
"use strict";
function year(){const m=(document.title+" "+location.pathname).match(/20(27|28|29|30|31)/);return m?m[0]:"";}
function cardInfo(card){
 const node=card.querySelector(".name, .player-info h3, .info h3, h3, .player-name");if(!node)return null;
 const name=(node.textContent||"").replace(/^\s*\d+[.)]?\s*/,"").trim();if(!name)return null;
 let school=(card.querySelector(".school")?.textContent||"").trim();
 if(!school){const p=card.querySelector(".player-info p, .info p");school=(p?.textContent||"").replace(/\s*•\s*(?:CLASS OF )?20\d{2}\s*/i,"").trim();}
 const height=(card.querySelector(".height")?.textContent||"").replace(/^Height:\s*/i,"").trim();
 return {node,href:"player.html?name="+encodeURIComponent(name)+"&classYear="+encodeURIComponent(year())+"&school="+encodeURIComponent(school)+"&height="+encodeURIComponent(height)};
}
function decorate(){
 document.querySelectorAll(".ranking, .player, .player-card").forEach(card=>{
  const x=cardInfo(card);if(!x)return;
  card.style.cursor="pointer";card.setAttribute("data-profile-href",x.href);
  if(card.tagName==="A"){card.href=x.href;card.removeAttribute("aria-label");}
  else{
   let a=x.node.querySelector("a.player-profile-link");
   if(!a){a=document.createElement("a");a.className="player-profile-link";a.textContent=x.node.textContent;a.style.color="inherit";a.style.textDecoration="none";x.node.textContent="";x.node.appendChild(a);}
   a.href=x.href;
  }
  card.querySelectorAll(":scope > .player-profile-action").forEach(el=>el.remove());
 });
}
document.addEventListener("click",e=>{const c=e.target.closest(".ranking, .player, .player-card");if(!c||c.tagName==="A"||e.target.closest("a,button,input,select"))return;const h=c.getAttribute("data-profile-href");if(h)location.href=h;},true);
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const c=e.target.closest(".ranking, .player, .player-card");if(!c||c.tagName==="A"||e.target.closest("a,button,input,select"))return;const h=c.getAttribute("data-profile-href");if(h){e.preventDefault();location.href=h;}},true);
function start(){decorate();new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();