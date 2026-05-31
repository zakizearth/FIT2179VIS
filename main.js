/* ============================================================
   main.js — Messi World Cup 2022
   FIT2179 Data Visualisation 2
   ============================================================ */

const sharedConfig = {
  background: "#111318",
  font: "DM Sans",
  axis: {
    gridColor: "#21262d", gridWidth: 1,
    labelColor: "#8b949e", labelFontSize: 11,
    titleColor: "#8b949e", titleFontSize: 11, titlePadding: 10,
    tickColor: "#21262d", domainColor: "#21262d"
  },
  legend: {
    labelColor: "#8b949e", labelFontSize: 11,
    titleColor: "#6e7681", titleFontSize: 10
  },
  view: { stroke: "transparent" }
};

function embedChart(selector, spec) {
  return vegaEmbed(selector, spec, {
    actions: false,
    config: sharedConfig
  }).then(function(result) {
    const el = document.querySelector(selector);
    if (el) el.classList.remove("chart-placeholder");
    return result;
  }).catch(function(err) {
    console.error("Chart failed [" + selector + "]:", err.message);
  });
}


// ── Chart 1 — Choropleth map ─────────────────────────────────
embedChart("#chart-map", "chart-map.vg.json");

// ── Chart 1b — Match stats (keep a reference to the Vega view)
let matchStatsView = null;

embedChart("#chart-match-stats", "chart-match-stats.vg.json")
  .then(function(result) {
    if (result) matchStatsView = result.view;
  });

// ── Chart 2 — Messi goals & assists ──────────────────────────
embedChart("#chart-messi-contributions", "chart-messi-contributions.vg.json");

// ── Chart 3 — Messi actual goals vs xG ───────────────────────
embedChart("#chart-messi-xg", "chart-messi-xg.vg.json");

// ── Chart 4 — Elite attacking matrix ─────────────────────────
embedChart("#chart-attacking-matrix", "chart-attacking-matrix.vg.json");

// ── Chart 5 — Goals scored vs conceded ───────────────────────
embedChart("#chart-goals", "chart-goals.vg.json");

// ── Chart 6 — Possession & passing accuracy ──────────────────
embedChart("#chart-possession", "chart-possession.vg.json");

// ── Chart 7 — Shots vs shots on target ───────────────────────
embedChart("#chart-shots", "chart-shots.vg.json");

// ── Chart 8 — Group stage swimlane dot matrix ────────────────
embedChart("#chart-groups", "chart-groups.vg.json");

// ── Chart 9 — All teams: xG vs actual goals ──────────────────
embedChart("#chart-team-xg", "chart-team-xg.vg.json");

// ── Chart 10 — Top scorers interactive bar ───────────────────
embedChart("#chart-top-scorers", "chart-top-scorers.vg.json");


/* ============================================================
   TIMELINE → MATCH STATS INTERACTIVITY
   Clicking a timeline dot updates the Vega signal directly,
   changing the match shown on the right without re-rendering.
   ============================================================ */

// Map each timeline item's data-opponent value to the exact
// string the Vega-Lite select param expects
const opponentMap = {
  "Saudi Arabia": "Saudi Arabia",
  "Mexico":       "Mexico",
  "Poland":       "Poland",
  "Australia":    "Australia",
  "Netherlands":  "Netherlands",
  "Croatia":      "Croatia",
  "France":       "France"
};

document.addEventListener("DOMContentLoaded", function () {

  const timelineItems = document.querySelectorAll(".tl-item[data-opponent]");

  timelineItems.forEach(function (item) {
    item.addEventListener("click", function () {
      const opponent = item.getAttribute("data-opponent");
      if (!opponent || !opponentMap[opponent]) return;

      // 1. Update active state styling
      timelineItems.forEach(function (el) { el.classList.remove("tl-active"); });
      item.classList.add("tl-active");

      // 2. Update the Vega signal so the chart reacts instantly
      if (matchStatsView) {
        matchStatsView
          .signal("match_select", opponentMap[opponent])
          .runAsync();
      }

      // 3. Scroll the stats panel into view on narrow screens
      const statsPanel = document.getElementById("chart-match-stats");
      if (statsPanel && window.innerWidth < 900) {
        statsPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  // Set the first item (Saudi Arabia) as the default active
  const firstItem = document.querySelector(".tl-item[data-opponent]");
  if (firstItem) firstItem.classList.add("tl-active");

});