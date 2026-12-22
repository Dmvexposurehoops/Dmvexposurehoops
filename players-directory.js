(function () {
  "use strict";
  function startDirectory() {
    const grid = document.getElementById("playerGrid");
    const search = document.getElementById("search");
    const filter = document.getElementById("classFilter");
    const count = document.getElementById("count");
    const empty = document.getElementById("empty");
    if (!grid || !search || !filter || !count || !empty) return;

    const source = Array.isArray(window.players) ? window.players : [];
    const records = source.filter(function (p) {
      return p && typeof p.name === "string" && p.name.trim();
    });

    function render() {
      const query = search.value.toLowerCase().trim();
      const selectedClass = filter.value;
      const matches = records.filter(function (p) {
        const values = [p.name, p.school, p.position, p.aauTeam, p.classYear];
        const searchable = values.map(function (v) { return v == null ? "" : String(v); }).join(" ").toLowerCase();
        return (!selectedClass || String(p.classYear || "") === selectedClass) && searchable.includes(query);
      });

      grid.replaceChildren();
      count.textContent = matches.length + " player" + (matches.length === 1 ? "" : "s");
      empty.textContent = records.length
        ? "No players match your search yet."
        : "Player profiles are temporarily unavailable. Please refresh in a moment.";
      empty.style.display = matches.length ? "none" : "block";

      matches.forEach(function (p) {
        const card = document.createElement("article");
        card.className = "player-card";

        const link = document.createElement("a");
        link.className = "player-card-main";
        link.href = "player.html?name=" + encodeURIComponent(p.name);

        const banner = document.createElement("div");
        banner.className = "card-banner";
        const classLabel = document.createElement("span");
        classLabel.className = "class-label";
        classLabel.textContent = "CLASS OF " + (p.classYear || "TBD");

        if (typeof p.image === "string" && p.image.trim()) {
          const avatar = document.createElement("img");
          avatar.className = "player-card-avatar";
          avatar.src = p.image + (p.image.includes("?") ? "&" : "?") + "v=20261222-directoryfix";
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
        position.textContent = p.position || "Basketball";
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
        claim.href = "player.html?name=" + encodeURIComponent(p.name)
          + "&classYear=" + encodeURIComponent(p.classYear || "")
          + "&school=" + encodeURIComponent(p.school || "")
          + "&claim=1";

        card.append(link, claim);
        grid.append(card);
      });
    }

    search.addEventListener("input", render);
    filter.addEventListener("change", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startDirectory, { once: true });
  } else {
    startDirectory();
  }
})();