(() => {
  const links = [
    ["Home","index.html"],
    ["Player Profiles","players.html"],
    ["Articles","articles.html"],
    ["Watchlists","watchlists.html"],
    ["Rankings","rankings.html"],
    ["Frequently Asked Questions","faq.html"],
    ["Get Exposure","exposure.html"],
    ["College Directory","college-directory.html"],
    ["Recruiting Needs","college-directory.html#recruiting-needs"],
    ["Recruiting Center","recruiting-center.html"],
    ["College Coach Contacts","college-contacts.html"],
    ["Compare Players","players.html#playerGrid"],
    ["Player Account","account.html"]
  ];
  const style = document.createElement("style");
  style.textContent = `
    :root[data-de-theme="light"]{--de-bg:#f5f7fb;--de-panel:#fff;--de-panel-2:#fff;--de-line:#dce3ee;--de-text:#17243a;--de-muted:#5d6b80;--de-orange:#2563eb;--de-orange-soft:#3b82f6;color-scheme:light}
    :root[data-de-theme="light"] body{background:#f5f7fb!important;color:#17243a!important}
    :root[data-de-theme="light"] body:before{background:radial-gradient(ellipse at 85% 0%,rgba(37,99,235,.09),transparent 36%)!important}
    :root[data-de-theme="light"] header.de-site-header{background:rgba(255,255,255,.96)!important;border-bottom:1px solid #dce3ee!important}
    :root[data-de-theme="light"] .de-brand{color:#17243a!important}
    :root[data-de-theme="light"] .de-menu-panel{background:#fff!important;border-color:#dce3ee!important;box-shadow:0 18px 40px rgba(20,40,80,.16)!important}
    :root[data-de-theme="light"] .de-menu-panel a,:root[data-de-theme="light"] .de-theme-toggle{color:#17243a!important}
    :root[data-de-theme="light"] .de-menu-panel a:hover,:root[data-de-theme="light"] .de-theme-toggle:hover{background:#eff6ff!important}
    :root[data-de-theme="light"] .card,:root[data-de-theme="light"] .player-card,:root[data-de-theme="light"] .article-card,:root[data-de-theme="light"] .ranking,:root[data-de-theme="light"] .watchlist,:root[data-de-theme="light"] .player,:root[data-de-theme="light"] .frame-wrap{background:#fff!important;border-color:#dce3ee!important;box-shadow:0 8px 22px rgba(20,40,80,.06)!important}
    :root[data-de-theme="light"] h1,:root[data-de-theme="light"] h2,:root[data-de-theme="light"] h3,:root[data-de-theme="light"] h4,:root[data-de-theme="light"] .name,:root[data-de-theme="light"] .player-name{color:#17243a!important}
    :root[data-de-theme="light"] p,:root[data-de-theme="light"] .school,:root[data-de-theme="light"] .subtitle{color:#5d6b80!important}
    :root[data-de-theme="light"] input,:root[data-de-theme="light"] select,:root[data-de-theme="light"] textarea{background:#fff!important;color:#17243a!important;border-color:#cbd5e1!important}
    :root[data-de-theme="light"] footer{background:#eef2f8!important;color:#64748b!important;border-color:#dce3ee!important}
    .de-site-header{position:sticky!important;top:0!important;z-index:1000!important;width:100%!important;min-height:82px!important;padding:14px clamp(18px,4vw,48px)!important;display:flex!important;align-items:center!important;justify-content:space-between!important;flex-direction:row!important;gap:20px!important;background:rgba(15,16,18,.97)!important;border-bottom:1px solid #292d32!important;backdrop-filter:blur(14px)!important}
    .de-brand{display:inline-flex!important;align-items:center!important;gap:0!important;flex:0 0 auto!important;color:#fff!important;text-decoration:none!important;font-size:clamp(18px,2.2vw,24px)!important;font-weight:950!important;letter-spacing:-.06em!important;white-space:nowrap!important}
    .de-brand span{color:var(--de-orange,#ff7417)!important}
    .de-menu-wrap{position:relative!important;z-index:30!important;display:flex!important;align-items:center!important}
    .de-menu-button{width:48px!important;height:48px!important;border:0!important;background:transparent!important;color:var(--de-text,#fff)!important;display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:6px!important;cursor:pointer!important;border-radius:10px!important}
    .de-menu-button:hover{background:rgba(127,127,127,.12)!important}
    .de-menu-button span{display:block!important;width:31px!important;height:3px!important;border-radius:4px!important;background:currentColor!important;transition:transform .18s,opacity .18s!important}
    .de-menu-button[aria-expanded="true"] span:first-child{transform:translateY(9px) rotate(45deg)!important}
    .de-menu-button[aria-expanded="true"] span:nth-child(2){opacity:0!important}
    .de-menu-button[aria-expanded="true"] span:last-child{transform:translateY(-9px) rotate(-45deg)!important}
    .site-global-search{position:relative!important;z-index:10!important;display:block!important;flex:0 1 230px!important;width:clamp(120px,24vw,230px)!important;max-width:230px!important;min-width:0!important;margin:0 auto!important}\n    .site-global-search input{width:100%!important;min-width:0!important;min-height:40px!important;padding:8px 10px!important;font-size:12px!important}\n    .de-menu-panel{position:absolute!important;z-index:40!important;top:calc(100% + 13px)!important;right:0!important;width:min(290px,calc(100vw - 32px))!important;padding:10px!important;display:none!important;flex-direction:column!important;gap:3px!important;background:#17191d!important;border:1px solid #343941!important;border-radius:14px!important;box-shadow:0 18px 40px rgba(0,0,0,.45)!important}
    .de-menu-panel[data-open="true"]{display:flex!important}
    .de-menu-panel a,.de-theme-toggle{display:flex!important;width:100%!important;align-items:center!important;padding:12px 13px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:#f5f6f8!important;text-decoration:none!important;font:650 14px/1.3 inherit!important;text-align:left!important;cursor:pointer!important}
    .de-menu-panel a:hover,.de-theme-toggle:hover{background:rgba(255,116,23,.14)!important;color:var(--de-orange,#ff7417)!important}
    .de-menu-divider{height:1px!important;background:var(--de-line,#343941)!important;margin:6px 4px!important}
    @media(max-width:600px){.de-site-header{min-height:72px!important;padding:11px 12px!important;flex-wrap:nowrap!important;gap:12px!important}.de-brand{flex:0 0 auto!important;font-size:clamp(15px,3.8vw,18px)!important;letter-spacing:-.06em!important}.site-global-search{flex:1 1 100px!important;width:clamp(90px,28vw,150px)!important;max-width:150px!important;min-width:0!important;margin:0 auto!important}.site-global-search input{min-height:38px!important;padding:7px 8px!important;font-size:11px!important}.de-menu-wrap{flex:0 0 42px!important;margin-left:0!important}.de-menu-button{width:42px!important;height:42px!important}}
  
    /* Complete light palette: white surfaces, orange accents, no dark panels. */
    :root[data-de-theme="light"]{--de-bg:#ffffff;--de-panel:#ffffff;--de-panel-2:#ffffff;--de-line:#f2a36b;--de-text:#242424;--de-muted:#555;--de-orange:#f47721;--de-orange-soft:#ff9a50;color-scheme:light}
    :root[data-de-theme="light"] body,:root[data-de-theme="light"] body:before{background:#fff!important;background-image:none!important;color:#252525!important}
    :root[data-de-theme="light"] body *{background-color:transparent!important;background-image:none!important;box-shadow:none!important}
    :root[data-de-theme="light"] header.de-site-header{background:#fff!important;border-bottom:2px solid #f47721!important}
    :root[data-de-theme="light"] .de-brand,:root[data-de-theme="light"] .de-menu-button{color:#222!important}
    :root[data-de-theme="light"] .de-brand span{color:#f47721!important}
    :root[data-de-theme="light"] .de-menu-panel{background:#fff!important;border:1px solid #f47721!important}
    :root[data-de-theme="light"] .de-menu-panel a,:root[data-de-theme="light"] .de-theme-toggle{color:#242424!important}
    :root[data-de-theme="light"] .de-menu-panel a:hover,:root[data-de-theme="light"] .de-theme-toggle:hover{background:#fff1e6!important}
    :root[data-de-theme="light"] h1,:root[data-de-theme="light"] h2,:root[data-de-theme="light"] h3,:root[data-de-theme="light"] h4,:root[data-de-theme="light"] strong,:root[data-de-theme="light"] b,:root[data-de-theme="light"] .name,:root[data-de-theme="light"] .player-name{color:#252525!important;-webkit-text-stroke:.35px #111;text-shadow:0 0 .35px #111}
    :root[data-de-theme="light"] p,:root[data-de-theme="light"] li,:root[data-de-theme="light"] label,:root[data-de-theme="light"] span,:root[data-de-theme="light"] .school,:root[data-de-theme="light"] .subtitle{color:#555}
    :root[data-de-theme="light"] a,:root[data-de-theme="light"] .eyebrow,:root[data-de-theme="light"] .accent,:root[data-de-theme="light"] .number,:root[data-de-theme="light"] .rank,:root[data-de-theme="light"] .class-label,:root[data-de-theme="light"] .position{color:#e96812!important}
    :root[data-de-theme="light"] .hero,:root[data-de-theme="light"] .home-hero,:root[data-de-theme="light"] .cta,:root[data-de-theme="light"] .home-cta,:root[data-de-theme="light"] .home-feature,:root[data-de-theme="light"] .home-player-card,:root[data-de-theme="light"] .home-feed-card,:root[data-de-theme="light"] .fact-card,:root[data-de-theme="light"] .faq-item,:root[data-de-theme="light"] .card,:root[data-de-theme="light"] .service,:root[data-de-theme="light"] .player-card,:root[data-de-theme="light"] .article-card,:root[data-de-theme="light"] .ranking,:root[data-de-theme="light"] .player,:root[data-de-theme="light"] .watchlist,:root[data-de-theme="light"] .frame-wrap,:root[data-de-theme="light"] .instagram-strip,:root[data-de-theme="light"] .modal-content{background:#fff!important;background-image:none!important;border:1px solid #f2a36b!important;color:#252525!important}
    :root[data-de-theme="light"] .hero h1,:root[data-de-theme="light"] .home-hero h1,:root[data-de-theme="light"] .home-feature h3,:root[data-de-theme="light"] .home-player-body h3{color:#252525!important}
    :root[data-de-theme="light"] .hero p,:root[data-de-theme="light"] .home-hero-copy p{color:#555!important}
    :root[data-de-theme="light"] .hero-buttons a,:root[data-de-theme="light"] .button,:root[data-de-theme="light"] .btn,:root[data-de-theme="light"] .button-link,:root[data-de-theme="light"] .home-actions a,:root[data-de-theme="light"] button[type="submit"]{background:#f47721!important;background-image:none!important;color:#fff!important;border:1px solid #f47721!important}
    :root[data-de-theme="light"] .hero-buttons .secondary,:root[data-de-theme="light"] .home-secondary,:root[data-de-theme="light"] .button.secondary{background:#fff!important;color:#e96812!important;border:1px solid #f47721!important}
    :root[data-de-theme="light"] input,:root[data-de-theme="light"] select,:root[data-de-theme="light"] textarea,:root[data-de-theme="light"] .search{background:#fff!important;color:#252525!important;border:1px solid #e5a06d!important}
    :root[data-de-theme="light"] footer{background:#fff!important;color:#555!important;border-top:2px solid #f2a36b!important}
    :root[data-de-theme="light"] .home-player-top,:root[data-de-theme="light"] .card-banner,:root[data-de-theme="light"] .art-label{background:#fff!important;color:#e96812!important;border:1px solid #f2a36b!important}
    :root[data-de-theme="light"] .home-player-initial,:root[data-de-theme="light"] .initials{background:#f47721!important;color:#fff!important;-webkit-text-stroke:0!important}
    :root[data-de-theme="light"] .court-ring{background:#fff!important;border-color:#f47721!important}
    :root[data-de-theme="light"] .court-ball{background:#f47721!important}
    :root[data-de-theme="light"] .profile-avatar,:root[data-de-theme="light"] .player-card-avatar{border-color:#f47721!important}
    :root[data-de-theme="light"] .site-search-results{background:#fff!important;border-color:#f2a36b!important}
    :root[data-de-theme="light"] .site-search-result{color:#252525!important}

    :root[data-de-theme="light"] .guide-btn,
    :root[data-de-theme="light"] .guide-button,
    :root[data-de-theme="light"] .site-guide-button,
    :root[data-de-theme="light"] #guide-btn,
    :root[data-de-theme="light"] #guide-button,
    :root[data-de-theme="light"] #site-guide,
    :root[data-de-theme="light"] [data-guide],
    :root[data-de-theme="light"] [aria-label*="guide" i],
    :root[data-de-theme="light"] [title*="guide" i]{
      background:#f47721!important;background-color:#f47721!important;background-image:none!important;color:#fff!important;border:1px solid #f47721!important; -webkit-text-stroke:0!important;text-shadow:none!important
    }
    :root[data-de-theme="light"] .guide-btn *,
    :root[data-de-theme="light"] .guide-button *,
    :root[data-de-theme="light"] .site-guide-button *,
    :root[data-de-theme="light"] #guide-btn *,
    :root[data-de-theme="light"] #guide-button *,
    :root[data-de-theme="light"] #site-guide *,
    :root[data-de-theme="light"] [data-guide] *,
    :root[data-de-theme="light"] [aria-label*="guide" i] *,
    :root[data-de-theme="light"] [title*="guide" i]{color:#fff!important}
  `;
  // Explicitly style the actual floating Guide launcher by its visible label.
  const styleGuideLauncher = () => {
    document.querySelectorAll('button,a,[role="button"],[tabindex]').forEach(el => {
      const label = (el.innerText || el.textContent || '').trim().replace(/\\s+/g,' ');
      const aria = (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '');
      if (/^(open )?guide$/i.test(label) || /guide/i.test(aria)) {
        el.style.setProperty('background', '#f47721', 'important');
        el.style.setProperty('background-color', '#f47721', 'important');
        el.style.setProperty('color', '#ffffff', 'important');
        el.style.setProperty('border', '2px solid #f47721', 'important');
        el.style.setProperty('opacity', '1', 'important');
        el.style.setProperty('visibility', 'visible', 'important');
        el.style.setProperty('display', 'inline-flex', 'important');
        el.style.setProperty('z-index', '2147483000', 'important');
        el.querySelectorAll('*').forEach(child => child.style.setProperty('color', '#ffffff', 'important'));
      }
    });
  };
  styleGuideLauncher();
  new MutationObserver(styleGuideLauncher).observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:['class','style','aria-label','title']});
  document.head.appendChild(style);
  const oldHeader = document.querySelector("body > header");
  const searchWrap = document.querySelector(".site-global-search");
  if (searchWrap && searchWrap.parentElement) searchWrap.parentElement.removeChild(searchWrap);
  const header = document.createElement("header");
  header.className = "de-site-header";
  const brand = document.createElement("a");
  brand.className = "de-brand";
  brand.href = "index.html";
  brand.innerHTML = 'DMV<span>Exposure</span>Hoops';
  const wrap = document.createElement("div");
  wrap.className = "de-menu-wrap";
  const button = document.createElement("button");
  button.className = "de-menu-button";
  button.type = "button";
  button.setAttribute("aria-label","Open site menu");
  button.setAttribute("aria-expanded","false");
  button.innerHTML = "<span></span><span></span><span></span>";
  const panel = document.createElement("nav");
  panel.className = "de-menu-panel";
  panel.setAttribute("aria-label","Site pages");
  links.forEach(([label,url])=>{const a=document.createElement("a");a.href=url;a.textContent=label;panel.appendChild(a)});
  const divider=document.createElement("div");divider.className="de-menu-divider";panel.appendChild(divider);
  const theme=document.createElement("button");theme.type="button";theme.className="de-theme-toggle";panel.appendChild(theme);
  const setTheme = mode => {
    document.documentElement.setAttribute("data-de-theme",mode);
    try{localStorage.setItem("dmvexposure-theme",mode)}catch(e){}
    theme.textContent = mode==="dark" ? "☀  Switch to light mode" : "☾  Switch to dark mode";
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=mode==="dark"?"#090a0c":"#f5f7fb";
  };
  let saved="dark";try{saved=localStorage.getItem("dmvexposure-theme")||"dark"}catch(e){}
  setTheme(saved==="light"?"light":"dark");
  theme.addEventListener("click",()=>setTheme(document.documentElement.getAttribute("data-de-theme")==="dark"?"light":"dark"));
  button.addEventListener("click",()=>{const open=panel.getAttribute("data-open")==="true";panel.setAttribute("data-open",String(!open));button.setAttribute("aria-expanded",String(!open));button.setAttribute("aria-label",open?"Open site menu":"Close site menu")});
  document.addEventListener("click",e=>{if(!wrap.contains(e.target)){panel.setAttribute("data-open","false");button.setAttribute("aria-expanded","false")}});
  wrap.append(button,panel);header.append(brand);
  if(searchWrap)header.append(searchWrap);
  header.append(wrap);
  if(oldHeader)oldHeader.replaceWith(header);else document.body.insertBefore(header,document.body.firstChild);
})();