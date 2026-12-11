/* Quick sanity: boot the game (old or new), run a minute, click around. */
"use strict";
const H = require("./harness");

(async () => {
  const g = await H.boot({ file: process.argv[2] || "../index.html" });
  g.step(1);
  // Dismiss intro if present.
  if (g.modalOpen()) g.clickText(/Begin|Endure|Continue/i);
  g.step(60);
  g.clickMotes(8);
  g.click("gatherBtn");
  g.key("g");
  g.click("mainBtn");
  g.step(30);
  console.log("errors:", g.errors.length);
  for (const e of g.errors.slice(0, 5)) console.log("  " + e.split("\n").slice(0, 3).join("\n    "));
  const s = g.state();
  console.log("save present:", !!s);
  process.exit(g.errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });