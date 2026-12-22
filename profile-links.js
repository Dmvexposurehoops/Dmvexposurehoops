(function () {
  "use strict";

  function getClassYear() {
    const match = (document.title + " " + location.pathname).match(/20(27|28|29|30|31)/);
    return match ? match[0] : "";
  }

  function textOf(element) {
    return element ? (element.textContent || "").trim() : "";
  }

  function connectPlayerCards() {
    const year = getClassYear();
    const cards = document.querySelectorAll(".ranking, .player, .player-card");

    cards.forEach(function (card) {
      if (card.dataset.profileLinked === "true") return;

      const nameNode = card.querySelector(".name, .player-info h3, .info h3, h3");
      if (!nameNode) return;

      const existingLink = nameNode.querySelector("a.player-profile-link");
      const rawName = textOf(existingLink || nameNode).replace(/^\s*\d+[.)]?\s*/, "").trim();
      if (!rawName) return;

      const schoolNode = card.querySelector(".school");
      let school = textOf(schoolNode);
      if (!school) {
        const infoParagraph = card.querySelector(".player-info p");
        school = textOf(infoParagraph).replace(/\s*[•·]\s*(?:CLASS OF\s*)?20(?:27|28|29|30|31)\s*$/i, "").trim();
      }

      const heightNode = card.querySelector(".height");
      const height = textOf(heightNode).replace(/^Height:\s*/i, "").trim();
      const classYear = year || "";
      const href = "player.html?name=" + encodeURIComponent(rawName)
        + "&classYear=" + encodeURIComponent(classYear)
        + "&school=" + encodeURIComponent(school)
        + "&height=" + encodeURIComponent(height);

      let link = existingLink;
      if (!link) {
        link = document.createElement("a");
        link.className = "player-profile-link";
        link.href = href;
        link.textContent = textOf(nameNode);
        link.style.color = "inherit";
        link.style.textDecoration = "none";
        nameNode.textContent = "";
        nameNode.appendChild(link);
      } else {
        link.href = href;
      }

      const action = document.createElement("a");
      action.className = "player-profile-action";
      action.href = href;
      action.textContent = "View Profile · Claim Profile";
      action.style.display = "inline-block";
      action.style.marginTop = "10px";
      action.style.color = "#ff8a33";
      action.style.fontWeight = "700";
      action.style.textDecoration = "none";
      action.addEventListener("click", function (event) {
        event.stopPropagation();
      });
      card.appendChild(action);

      card.style.cursor = "pointer";
      card.addEventListener("click", function (event) {
        if (event.target.closest("a, button, input, select")) return;
        location.href = href;
      });
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "link");
      card.setAttribute("aria-label", "View profile for " + rawName);
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          location.href = href;
        }
      });

      card.dataset.profileLinked = "true";
    });
  }

  function start() {
    connectPlayerCards();
    const observer = new MutationObserver(connectPlayerCards);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
