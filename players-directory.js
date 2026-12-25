(function () {
  "use strict";
  function startDirectory() {
    const grid = document.getElementById("playerGrid");
    const search = document.getElementById("search");
    const classFilter = document.getElementById("classFilter");
    const schoolFilter = document.getElementById("schoolFilter");
    const positionFilter = document.getElementById("positionFilter");
    const stateFilter = document.getElementById("stateFilter");
    const count = document.getElementById("count");
    const empty = document.getElementById("empty");
    const compareBar=document.getElementById("compareBar"),compareCount=document.getElementById("compareCount"),compareButton=document.getElementById("compareButton"),clearCompare=document.getElementById("clearCompare"),compareResult=document.getElementById("compareResult");
    const selected=new Set();
    const initialParams=new URLSearchParams(location.search);
    if (!grid || !search || !classFilter || !schoolFilter || !positionFilter || !stateFilter || !count || !empty) return;

    const records = (Array.isArray(window.players) ? window.players : []).filter(function (p) {
      return p && typeof p.name === "string" && p.name.trim();
    }).slice();

    function shuffleRecords() {
      for (let i = records.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [records[i], records[j]] = [records[j], records[i]];
      }
    }
    shuffleRecords();

    function normalize(value) {
      return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    }
    function samePlayer(a, b) {
      if (normalize(a.name) !== normalize(b.name)) return false;
      if (a.classYear && b.classYear && String(a.classYear) !== String(b.classYear)) return false;
      if (a.school && b.school && normalize(a.school) !== normalize(b.school)) return false;
      return true;
    }
    function positionParts(primary, secondary) {
      const allowed = ["PG", "SG", "SF", "PF", "C"];
      function one(value) {
        const key = String(value || "").trim().toLowerCase().replace(/\\s+/g, " ");
        const map = {
          "pg":"PG","point guard":"PG",
          "sg":"SG","shooting guard":"SG","combo guard":"SG","shooting guard/combo guard":"SG",
          "sf":"SF","small forward":"SF","wing":"SF","forward":"SF","wing/forward":"SF",
          "pf":"PF","power forward":"PF",
          "c":"C","center":"C"
        };
        return map[key] || "";
      }
      let first = one(primary), second = one(secondary);
      const key = String(primary || "").trim().toLowerCase().replace(/\\s+/g, " ");
      const pairs = {
        "pg/sg":["PG","SG"], "sg/pg":["SG","PG"],
        "sg/sf":["SG","SF"], "sf/sg":["SF","SG"],
        "power forward/center":["PF","C"], "pf/c":["PF","C"],
        "center/power forward":["C","PF"], "c/pf":["C","PF"]
      };
      if (pairs[key]) { first = first || pairs[key][0]; second = second || pairs[key][1]; }
      if (!allowed.includes(first)) first = "";
      if (!allowed.includes(second) || second === first) second = "";
      return { primary: first, secondary: second };
    }
  function mergeApprovedProfiles(rows) {
      (rows || []).forEach(function (row) {
        if (!row || !row.name) return;
        const incoming = {
          name: row.name, classYear: row.class_year || "", school: row.school || "",
          height: row.height || "", weight: row.weight || "", position: row.position || "", secondary_position: row.secondary_position || "",
          aauTeam: row.aau_team || "", bio: row.bio || "",
          image: row.photo_url || "", highlightLink: row.highlight_url || "", instagramUrl:row.instagram_url||"",tiktokUrl:row.tiktok_url||"",youtubeUrl:row.youtube_url||"",xUrl:row.x_url||""
        };
        const existing = records.find(function (p) { return samePlayer(p, incoming); });
        if (existing) {
          ["classYear","school","height","weight","position","secondary_position","aauTeam","bio","image","highlightLink","instagramUrl","tiktokUrl","youtubeUrl","xUrl"].forEach(function (key) {
            if (incoming[key]) existing[key] = incoming[key];
          });
        } else {
          records.push(incoming);
        }
      });
    }
    function populateFilter(select, label, values) {
      const current = select.value;
      const unique = Array.from(new Set(values.map(function (v) { return String(v || "").trim(); }).filter(Boolean))).sort(function (a, b) { return a.localeCompare(b); });
      select.replaceChildren();
      const all = document.createElement("option");
      all.value = "";
      all.textContent = "All " + label;
      select.append(all);
      unique.forEach(function (value) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.append(option);
      });
      if (unique.includes(current)) select.value = current;
    }
    function refreshFilters() {
      populateFilter(classFilter, "classes", records.map(function (p) { return p.classYear; }));
      populateFilter(schoolFilter, "schools", records.map(function (p) { return p.school; }));
      populateFilter(positionFilter, "positions", records.flatMap(function (p) { const pos = positionParts(p.position, p.secondary_position || p.secondaryPosition); return [pos.primary, pos.secondary]; }));
      populateFilter(stateFilter, "states", records.map(function (p) { return p.state || p.stateCode; }));
      stateFilter.disabled = stateFilter.options.length <= 1;
      if (stateFilter.disabled) stateFilter.title = "State information is not currently available in player profiles.";
    }
    function render() {
      const query = search.value.toLowerCase().trim();
      const selectedClass = classFilter.value;
      const selectedSchool = schoolFilter.value;
      const selectedPosition = positionFilter.value;
      const selectedState = stateFilter.value;
      const matches = records.filter(function (p) {
        const positions = positionParts(p.position, p.secondary_position || p.secondaryPosition); p.position = positions.primary; p.secondary_position = positions.secondary;
        const values = [p.name, p.school, p.position, p.secondary_position, p.aauTeam, p.classYear, p.height, p.weight, p.state, p.stateCode];
        const searchable = values.map(function (v) { return v == null ? "" : String(v); }).join(" ").toLowerCase();
        return (!selectedClass || String(p.classYear || "") === selectedClass) &&
          (!selectedSchool || String(p.school || "") === selectedSchool) &&
          (!selectedPosition || p.position === selectedPosition || p.secondary_position === selectedPosition) &&
          (!selectedState || String(p.state || p.stateCode || "") === selectedState) &&
          searchable.includes(query);
      });
      grid.replaceChildren();
      count.textContent = matches.length + " player" + (matches.length === 1 ? "" : "s");
      empty.textContent = records.length ? "No players match your search yet." : "Player profiles are temporarily unavailable. Please refresh in a moment.";
      empty.style.display = matches.length ? "none" : "block";
      matches.forEach(function (p) {
        const card = document.createElement("article");
        card.className = "player-card";
        const link = document.createElement("a");
        link.className = "player-card-main";
        link.href = "player.html?name=" + encodeURIComponent(p.name) + "&classYear=" + encodeURIComponent(p.classYear || "") + "&school=" + encodeURIComponent(p.school || "");
        const banner = document.createElement("div");
        banner.className = "card-banner";
        const classLabel = document.createElement("span");
        classLabel.className = "class-label";
        classLabel.textContent = "CLASS OF " + (p.classYear || "TBD");
        if (typeof p.image === "string" && p.image.trim()) {
          const avatar = document.createElement("img");
          avatar.className = "player-card-avatar";
          avatar.src = p.image;
          avatar.alt = p.name + " profile photo";
          banner.append(classLabel, avatar);
        } else {
          const initials = document.createElement("span");
          initials.className = "initials";
          initials.textContent = p.name.split(/\s+/).map(function (part) { return part[0] || ""; }).slice(0, 2).join("").toUpperCase();
          banner.append(classLabel, initials);
        }
        const body = document.createElement("div");
        body.className = "card-content";
        const heading = document.createElement("h3");
        heading.textContent = p.name;
        const position = document.createElement("div");
        position.className = "position";
        position.textContent = [p.position, p.secondary_position].filter(Boolean).join(" · ") || "Basketball";
        const details = document.createElement("p");
        details.textContent = [p.height, p.school, p.aauTeam].filter(Boolean).join(" · ");
        const readMore = document.createElement("span");
        readMore.className = "read-more";
        readMore.textContent = "View player profile ↗";
        body.append(heading, position, details, readMore);
        link.append(banner, body);
        const claim = document.createElement("a");
        claim.className = "claim-profile-link";
        claim.textContent = "Claim Profile";
        claim.href = "player.html?name=" + encodeURIComponent(p.name) + "&classYear=" + encodeURIComponent(p.classYear || "") + "&school=" + encodeURIComponent(p.school || "") + "&claim=1";
        const pick=document.createElement("label");pick.className="compare-pick";
        const check=document.createElement("input");check.type="checkbox";check.checked=selected.has(p.name);
        check.addEventListener("change",function(){if(check.checked){if(selected.size>=3){check.checked=false;window.alert("Compare up to three players at a time.");return;}selected.add(p.name);}else selected.delete(p.name);updateCompare();});
        pick.append(check,document.createTextNode("Compare"));
        card.append(link, claim, pick);
        grid.append(card);
      });
    }
    [search].forEach(function (el) { el.addEventListener("input", render); });
    [classFilter, schoolFilter, positionFilter, stateFilter].forEach(function (el) { el.addEventListener("change", render); });
    function updateCompare(){if(!compareBar)return;compareBar.hidden=selected.size===0;compareCount.textContent=selected.size+" selected";compareResult.hidden=true;compareResult.replaceChildren();}
    function showComparison(){const chosen=records.filter(p=>selected.has(p.name));if(!chosen.length)return;compareResult.hidden=false;compareResult.replaceChildren();const title=document.createElement("h3");title.textContent="Player comparison";const table=document.createElement("table");const fields=[["Class","classYear"],["School","school"],["State","state"],["Height","height"],["Weight","weight"],["Primary position","position"],["Secondary position","secondaryPosition"],["AAU team","aauTeam"],["Bio","bio"],["Highlights","highlightLink"]];const head=document.createElement("tr");head.append(document.createElement("th"));chosen.forEach(p=>{const th=document.createElement("th");th.textContent=p.name;head.append(th);});table.append(head);fields.forEach(([label,key])=>{const row=document.createElement("tr"),th=document.createElement("th");th.textContent=label;row.append(th);chosen.forEach(p=>{const td=document.createElement("td");td.textContent=p[key]||p[key==="secondaryPosition"?"secondary_position":key]||"—";row.append(td);});table.append(row);});compareResult.append(title,table);compareResult.scrollIntoView({behavior:"smooth",block:"nearest"});}
    if(compareButton)compareButton.addEventListener("click",showComparison);
    if(clearCompare)clearCompare.addEventListener("click",function(){selected.clear();updateCompare();render();});
    refreshFilters();
    if(initialParams.get("q"))search.value=initialParams.get("q");
    if(initialParams.get("class"))classFilter.value=initialParams.get("class");
    if(initialParams.get("school"))schoolFilter.value=initialParams.get("school");
    if(initialParams.get("position"))positionFilter.value=initialParams.get("position");
    if(initialParams.get("state"))stateFilter.value=initialParams.get("state");
    render();
    updateCompare();
    if (window.supabase && window.DMV_SUPABASE_URL && window.DMV_SUPABASE_PUBLISHABLE_KEY) {
      const client = window.supabase.createClient(window.DMV_SUPABASE_URL, window.DMV_SUPABASE_PUBLISHABLE_KEY);
      client.from("profiles")
        .select("name,class_year,school,height,weight,position,secondary_position,aau_team,bio,photo_url,highlight_url,instagram_url,tiktok_url,youtube_url,x_url")
        .eq("status", "approved")
        .then(function (result) {
          if (result.error) {
            console.warn("Approved player profiles could not be loaded:", result.error.message);
            return;
          }
          mergeApprovedProfiles(result.data || []);
          refreshFilters();
          render();
        })
        .catch(function (error) { console.warn("Approved player profiles could not be loaded:", error); });
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startDirectory, { once: true });
  } else {
    startDirectory();
  }
})();
