/*
 * Flow tests for Nine Tribulations v1.0.0, on the jsdom harness.
 * Every test asserts game behaviour, not implementation, and every test
 * ends with "no uncaught errors" as a hard requirement.
 *
 *   node flows.js
 */
"use strict";
const H = require("./harness");
const FILE = process.argv[2] || "../index.html";
const LS = "nine-tribulations";

let passed = 0, failed = 0;
function ok(cond, name, extra) {
  if (cond) { passed++; console.log("  ok  " + name); }
  else { failed++; console.log("  FAIL " + name + (extra ? " — " + extra : "")); }
}
function noErrors(g, name) {
  ok(g.errors.length === 0, name + ": no uncaught errors",
     g.errors.slice(0, 3).join(" | "));
}

/* Boot a page, dismiss the intro, return the game. */
async function freshGame(mods) {
  const seed = {};
  if (mods) {
    const base = await baseSave();
    mods(base);
    seed[LS] = JSON.stringify(base);
  }
  const g = await H.boot({ file: FILE, seed: Object.keys(seed).length ? seed : undefined });
  g.step(0.1);
  if (g.modalOpen() && !g.visible === false) {
    // dismiss intro if it is the only modal
    const t = g.byId("modalTitle").textContent;
    if (/First Breath/.test(t)) { g.clickText(/Begin/i); g.step(0.1); }
  }
  return g;
}
let baseCache = null;
async function baseSave() {
  if (baseCache) return JSON.parse(JSON.stringify(baseCache));
  const g = await H.boot({ file: FILE });
  g.step(0.1);
  baseCache = g.save();
  g.close();
  return JSON.parse(JSON.stringify(baseCache));
}

(async () => {

/* ---------- 1. first boot: intro is a locked gate ---------- */
{
  const g = await H.boot({ file: FILE });
  g.step(0.1);
  ok(g.modalOpen(), "1: intro modal is open on first boot");
  ok(/First Breath/.test(g.byId("modalTitle").textContent), "1: intro title");
  g.key("Escape");
  ok(g.modalOpen(), "1: Escape cannot close the locked intro");
  g.clickText(/Begin/i);
  g.step(0.2);
  ok(!g.modalOpen(), "1: Begin closes the intro");
  const s = g.save();
  ok(s && s.v === 2 && s.seenIntro === true, "1: save written, v2, intro seen");
  ok(s.run.years > 79, "1: a fresh life has 80 years");
  noErrors(g, "1");
  g.close();
}

/* ---------- 2. the hand: motes spawn, are caught, pay qi ---------- */
{
  const g = await freshGame(s => { s.seenIntro = true; });
  // jsdom reports zero layout; give the field a size and re-measure.
  Object.defineProperty(g.window.HTMLElement.prototype, "clientWidth",
    { configurable: true, get() { return 400; } });
  Object.defineProperty(g.window.HTMLElement.prototype, "clientHeight",
    { configurable: true, get() { return 400; } });
  g.window.dispatchEvent(new g.window.Event("resize"));
  g.step(3); // motes spawn
  const motes = g.document.querySelectorAll("#field .mote");
  let alive = 0;
  for (const m of motes) if (m.style.display !== "none") alive++;
  ok(alive > 0, "2: motes spawn in a sized field", "alive=" + alive);
  /* g.save() flushes through beforeunload; g.state() would read the
     stale autosave. */
  const s0 = g.save();
  const q0 = s0.run.qi, taken0 = s0.run.motesTaken;
  g.clickMotes(1);
  g.step(0.2);
  g.clickMotes(1);
  const s = g.save();
  ok(s.run.motesTaken > taken0, "2: motesTaken counted", taken0 + " -> " + s.run.motesTaken);
  ok(s.run.qi > q0, "2: catching a mote raises qi", q0 + " -> " + s.run.qi);
  ok(!!s.ach.breath, "2: achievement 'First Breath' unlocked");
  ok(s.karma >= 2, "2: achievement paid karma");
  noErrors(g, "2");
  g.close();
}

/* ---------- 3. the grid: nodes are bought, effects land ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.qi = 1e6;
  });
  g.step(0.1);
  const nodes = g.document.querySelectorAll("#nodeList .node");
  ok(nodes.length === 12, "3: Body Tempering shows 12 channels", String(nodes.length));
  ok(!nodes[0].disabled, "3: a node is buyable with qi");
  g.click(nodes[0]);
  g.step(0.1);
  const s = g.state();
  ok(s.run.grids[0][0] === true, "3: node cleared");
  ok(s.run.qi < 1e6, "3: qi was spent");
  ok(nodes[0].className.indexOf("owned") !== -1, "3: node shows as owned");
  noErrors(g, "3");
  g.close();
}

/* ---------- 4. the furnace: brew, wait, hold the pill ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.furnace = true;
    s.run.herbs = 50;
    s.run.qi = 1e6;
  });
  g.step(0.1);
  g.click("furnaceBtn");
  const brewBtns = g.document.querySelectorAll("#recipeList button");
  ok(brewBtns.length === 4, "4: four recipes listed");
  ok(brewBtns[3].disabled || brewBtns[3].row.style.display === "none",
     "4: Tribulation Key is locked below Qi Condensation");
  g.click(brewBtns[0]); // Qi-Gathering Pill
  g.step(0.1);
  let s = g.state();
  ok(s.run.brew && s.run.brew.key === "qiPill", "4: furnace is burning");
  ok(s.run.herbs < 50, "4: herbs spent at start of brew");
  g.step(9);
  s = g.state();
  ok(s.run.brew === null, "4: brew finished");
  ok(s.run.pills.qi === 1, "4: one pill in hand", JSON.stringify(s.run.pills));
  noErrors(g, "4");
  g.close();
}

/* ---------- 5. a sealed layer: pill, roll, breakthrough ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.layer = 3;          // sealed (plain) in Body Tempering
    s.run.qi = 1e6;
    s.run.pills.qi = 20;
  });
  g.step(0.1);
  ok(/ATTEMPT BREAKTHROUGH/.test(g.byId("mainBtn").textContent),
     "5: main button becomes the seal CTA");
  const act = () => g.byId("modalActions");
  g.click("mainBtn");
  ok(g.modalOpen(), "5: sealed-layer modal opens");
  let broke = false;
  for (let i = 0; i < 30 && !broke; i++) {
    g.clickText(/ATTEMPT BREAKTHROUGH/, act()); // scoped: not the page button
    g.step(0.2);
    const s = g.state();
    if (s.run.layer > 3) broke = true;
    if (!broke && !g.modalOpen()) { g.click("mainBtn"); g.step(0.05); }
  }
  ok(broke, "5: a sealed layer eventually yields to pill and qi");
  const s = g.state();
  ok(s.run.breakthroughs >= 1, "5: breakthrough counted");
  ok(s.run.pills.qi < 20, "5: pills were consumed");
  noErrors(g, "5");
  g.close();
}

/* ---------- 6. the first tribulation: prep, endure, cross ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.realm = 0;
    s.run.layer = 9;
    s.run.pills.key = 1;
    s.run.qi = 1e9;
    s.run.herbs = 100;
    s.run.grids[0] = s.run.grids[0].map(() => true);
  });
  g.step(0.1);
  ok(/FACE THE TRIBULATION/.test(g.byId("mainBtn").textContent),
     "6: final layer offers the tribulation");
  const act = () => g.byId("modalActions");
  g.click("mainBtn");
  ok(g.modalOpen() && /Tribulation/i.test(g.byId("modalTitle").textContent),
     "6: gate dialog");
  g.clickText(/FACE THE TRIBULATION/, act());
  ok(/Heavenly Tribulation/.test(g.byId("modalTitle").textContent),
     "6: prep screen");
  ok(/Bone-Forging Thunder/.test(g.byId("modalSub").textContent),
     "6: realm brings its own thunder");
  const herbsBefore = g.save().run.herbs;
  ok(!!g.clickText(/Weave shield/, act()), "6: weave button present");
  const herbsAfter = g.save().run.herbs;
  ok(herbsAfter < herbsBefore, "6: weaving a shield costs herbs");
  g.key("Escape");
  ok(g.modalOpen(), "6: prep is locked (R4)");
  g.clickText(/Endure/, act());
  ok(g.byId("tbFired") !== null, "6: judgement screen shows the bolt count");
  g.step(10); // 3 bolts x 1.6s + margin
  const s = g.state();
  ok(s.run.realm === 1, "6: crossed into Qi Condensation", "realm=" + s.run.realm);
  ok(s.run.layer === 1, "6: at layer one of the new realm");
  ok(s.run.tribs === 1, "6: tribulation counted");
  ok(!!s.ach.trib1, "6: 'Thunder-Touched' unlocked");
  noErrors(g, "6");
  g.close();
}

/* ---------- 7. defiance at the ninth gate ends a life ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.realm = 8;           // Great Ascension
    s.run.layer = 9;
    s.run.pills.key = 1;
    s.run.qi = 1e20;
    s.run.herbs = 1000;
    s.run.grids[8] = s.run.grids[8].map(() => true);
  });
  const act = () => g.byId("modalActions");
  g.step(0.1);
  g.click("mainBtn");
  ok(g.modalOpen(), "7: ninth gate dialog");
  const hasRefusal = Array.from(g.document.querySelectorAll("#modalActions button"))
    .some(b => /Set the key down/i.test(b.textContent));
  ok(hasRefusal, "7: refusal is a real option at the final gate");
  // Take defiance instead: face it, defy, win with a woven shield.
  g.clickText(/FACE THE TRIBULATION/, act());
  /* Defiance is 14 bolts; 3 base + 12 woven (5 herbs each) = 15. */
  let woven = 0;
  for (let i = 0; i < 12; i++) if (g.clickText(/Weave shield/, act())) woven++;
  ok(woven === 12, "7: shields woven for the defiance", String(woven));
  g.clickText(/DEFY HEAVEN/, act());
  g.step(30); // 14 bolts x 1.6s + margin
  const s = g.state();
  ok(s.run.closed === "defiance", "7: life ends as Defiance", String(s.run.closed));
  ok(s.tally.defiance === 1, "7: tally counts it");
  ok(s.karma >= 70, "7: defiance paid its karma");
  ok(/Defiance/.test(g.byId("modalTitle").textContent + g.byId("modalSub").textContent),
     "7: the ending is shown");
  g.clickText(/Continue to the wheel/i);
  ok(/Wheel Turns/.test(g.byId("modalTitle").textContent), "7: the wheel");
  g.clickText(/Begin another life/i);
  g.step(0.2);
  const s2 = g.state();
  ok(!g.modalOpen() && s2.run.realm === 0 && s2.run.years > 79,
     "7: a new life begins at the first realm");
  ok(!!s2.ach.ascend, "7: 'Immortal' unlocked by the defiance crossing");
  ok(!!s2.ach.trib9 === false, "7: 'Nine-Thunder' is not claimed by one defiance life");
  noErrors(g, "7");
  g.close();
}

/* ---------- 8. refusal ends a life without thunder ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.realm = 8; s.run.layer = 9;
    s.run.pills.key = 1; s.run.qi = 1e20;
    s.run.grids[8] = s.run.grids[8].map(() => true);
  });
  g.step(0.1);
  g.click("mainBtn");
  g.clickText(/Set the key down/i);
  g.step(0.2);
  const s = g.state();
  ok(s.run.closed === "refusal", "8: life ends as Refusal");
  ok(s.tally.refusal === 1, "8: tally counts it");
  ok(!!s.ach.refuse, "8: 'The Patient' unlocked");
  noErrors(g, "8");
  g.close();
}

/* ---------- 9. death by old age, and the wheel ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.years = 0.5;
  });
  g.step(8); // 0.5 years x 11 s/yr = 5.5 s
  const s = g.state();
  ok(s.run.closed === "death", "9: old age ends the life");
  ok(s.tally.death === 1 && s.lives === 2, "9: tally and lives updated");
  ok(!!s.ach.death, "9: 'Mortal' unlocked");
  g.clickText(/Continue to the wheel/i);
  g.clickText(/Begin another life/i);
  g.step(0.2);
  const s2 = g.state();
  ok(s2.run.years > 79 && s2.run.closed === null, "9: the next life starts clean");
  noErrors(g, "9");
  g.close();
}

/* ---------- 10. the mountain waits: offline credit ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.garden = true;
    s.lastSeen = Date.now() - 3600 * 1000; // one hour away
  });
  g.step(0.1);
  ok(g.modalOpen() && /While you were away/.test(g.byId("modalTitle").textContent),
     "10: 'While you were away' is reported");
  g.key("Escape");
  ok(g.modalOpen(), "10: the report is a locked gate (R4)");
  g.clickText(/Return to the cave/i);
  const s = g.state();
  ok(s.run.qi > 0, "10: bound qi was credited", String(s.run.qi));
  ok(s.run.herbs > 0, "10: the garden grew", String(s.run.herbs));
  ok(s.run.years < 80, "10: years wore away while away");
  noErrors(g, "10");
  g.close();
}

/* ---------- 11. a 0.4.x save is migrated, never discarded ---------- */
{
  const v1 = {
    v: 1, karma: 7, lives: 3, seenIntro: true,
    opts: { sound: false },
    perks: { life: 1, etch: 0, hand: 2 },
    tally: { death: 2 },
    titles: ["The Patient"],
    run: {
      realm: 2, layer: 5, qi: 12345, herbs: 9,
      nodes: [true,true,true,true,true,true,true,true,true,true,true,true],
      palaces: [true,true,true,false,false,false,false,false,true],
      pills: { qi: 2, found: 1, core: 1 },
      impurity: 12, years: 120, deviation: 0,
      furnace: true, garden: true,
      log: [{ t: "old line", c: "hi" }]
    }
  };
  const g = await H.boot({ file: FILE, seed: { [LS]: JSON.stringify(v1) } });
  g.step(0.2);
  const s = g.save();
  ok(s.v === 2, "11: migrated to v2");
  ok(s.run.realm === 2 && s.run.layer === 5, "11: realm and layer kept");
  ok(s.run.grids[0].every(Boolean), "11: Conception Vessel kept");
  ok(s.run.grids[3][8] === true && s.run.grids[3][0] === true, "11: palaces land in grid four");
  ok(s.run.pills.key === 2, "11: Foundation + Nine-Turn refund as Keys", JSON.stringify(s.run.pills));
  ok(s.perks.life === 1 && s.perks.hand === 2, "11: perks kept");
  ok(!!s.ach.refuse, "11: the title 'The Patient' becomes an achievement");
  ok(s.opts.sound === false, "11: options kept");
  noErrors(g, "11");
  g.close();
}

/* ---------- 12. a damaged save boots, it does not throw ---------- */
{
  const g = await H.boot({ file: FILE, seed: { [LS]: "{not json at all" } });
  g.step(0.2);
  ok(g.modalOpen() && /First Breath/.test(g.byId("modalTitle").textContent),
     "12: a fresh intro after a damaged save");
  noErrors(g, "12");
  g.close();
}

/* ---------- 13. the chronicle: export and import round-trip ---------- */
{
  const g = await freshGame(s => { s.seenIntro = true; s.karma = 42; });
  g.step(0.1);
  g.click("chronicleBtn");
  ok(g.modalOpen() && /Chronicle/.test(g.byId("modalTitle").textContent),
     "13: chronicle opens");
  ok(/Achievement/.test(g.byId("modalBody").textContent), "13: achievements are listed");
  g.clickText(/Export save/i);
  const box = g.byId("saveBox");
  ok(box && box.value && JSON.parse(box.value).karma === 42, "13: export holds the save");
  g.clickText(/Import save/i);
  g.step(0.2);
  ok(!g.modalOpen(), "13: importing its own save closes the table");
  ok(g.save().karma === 42, "13: the imported save is the game now");
  noErrors(g, "13");
  g.close();
}

/* ---------- 14. impurity closes a sealed layer and says so ---------- */
{
  const g = await freshGame(s => {
    s.seenIntro = true;
    s.run.layer = 3;
    s.run.qi = 1e6;
    s.run.pills.qi = 5;
    s.run.impurity = 90;
  });
  g.step(0.1);
  g.click("mainBtn");
  ok(g.modalOpen(), "14: the gate dialog still opens");
  const body = g.byId("modalBody").textContent;
  ok(/too fouled|blocked/i.test(body), "14: the refusal is stated out loud (R7)");
  const cta = Array.from(g.document.querySelectorAll("#modalActions button"))
    .find(b => /ATTEMPT/.test(b.textContent));
  ok(cta && cta.disabled, "14: the CTA is visibly disabled");
  noErrors(g, "14");
  g.close();
}

/* ---------- 15. a long idle run stays quiet ---------- */
{
  const g = await freshGame(s => { s.seenIntro = true; });
  g.step(300); // five minutes of sim time
  noErrors(g, "15");
  const s = g.save();
  ok(s && s.run.qi >= 0, "15: still alive and sane after 5 idle minutes");
  g.close();
}

console.log("\n" + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });