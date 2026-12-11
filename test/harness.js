/*
 * Black-box test harness for Nine Tribulations.
 * Boots index.html in jsdom with a hand-driven requestAnimationFrame clock,
 * exposes click/key/state helpers, and records every uncaught error.
 *
 * Usage:
 *   const H = require("./harness");
 *   const g = await H.boot({ file: "../index.html" });
 *   g.step(60);            // advance 60 simulated seconds
 *   g.click("mainBtn");    // click a button by id
 *   g.clickMotes(8);       // click up to 8 visible motes
 *   g.key("g");            // keyboard
 *   const save = g.state();// parsed localStorage save (or null)
 *   g.errors               // array of uncaught errors (must stay empty)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const noop = () => {};

function ctxStub() {
  return new Proxy({}, {
    get(t, p) {
      if (p in t) return t[p];
      return noop;
    },
    set(t, p, v) { t[p] = v; return true; }
  });
}

async function boot(opts) {
  opts = opts || {};
  const file = opts.file || path.join(__dirname, "..", "index.html");
  const html = fs.readFileSync(file, "utf8");
  const LS_KEY = opts.lsKey || "nine-tribulations";
  const seed = opts.seed || null; // {key: value} pre-seeded localStorage

  const errors = [];
  const vc = new VirtualConsole();
  vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
  vc.on("jsdomError", e => errors.push("jsdomError: " + (e.stack || e.message || e)));

  const clock = { now: 1000 };
  let rafQ = [];

  const dom = new JSDOM(html, {
    runScripts: "dangerously",
    url: "https://local.test/",
    pretendToBeVisual: false,
    virtualConsole: vc,
    beforeParse(window) {
      // Hand-driven clock.
      window.requestAnimationFrame = cb => { rafQ.push(cb); return rafQ.length; };
      window.cancelAnimationFrame = noop;
      Object.defineProperty(window, "performance", {
        value: { now: () => clock.now }, configurable: true, writable: true
      });
      // Stubs jsdom lacks.
      window.matchMedia = window.matchMedia || (q => ({ matches: false, media: q,
        addListener: noop, removeListener: noop,
        addEventListener: noop, removeEventListener: noop }));
      window.ResizeObserver = window.ResizeObserver || class { observe(){} unobserve(){} disconnect(){} };
      window.Element.prototype.animate = window.Element.prototype.animate ||
        (() => ({ finished: Promise.resolve(), cancel: noop, finish: noop }));
      window.HTMLElement.prototype.scrollTo = noop;
      window.HTMLCanvasElement.prototype.getContext = function () { return ctxStub(); };
      window.addEventListener("error", e => errors.push("window.onerror: " + (e.error && e.error.stack || e.message)));
      window.addEventListener("unhandledrejection", e => errors.push("unhandledrejection: " + e.reason));
      if (seed) for (const k of Object.keys(seed)) window.localStorage.setItem(k, seed[k]);
    }
  });

  const w = dom.window, d = w.document;

  // Flush boot scripts + first rAF scheduling.
  await new Promise(r => w.addEventListener("load", r, { once: true }));
  await tickMicrotasks();

  const g = {
    window: w, document: d, errors,
    get now() { return clock.now; },

    /* Advance simulated time in ~16ms frames. */
    step(seconds) {
      const frames = Math.max(1, Math.round(seconds / 0.016));
      const per = (seconds * 1000) / frames;
      for (let i = 0; i < frames; i++) {
        clock.now += per;
        const q = rafQ; rafQ = [];
        for (const cb of q) {
          try { cb(clock.now); }
          catch (e) { errors.push("rAF throw: " + (e.stack || e)); }
        }
      }
      return g;
    },

    byId(id) { return d.getElementById(id); },
    visible(el) {
      if (!el) return false;
      if (el.hidden) return false;
      const s = el.style;
      if (s.display === "none" || s.visibility === "hidden") return false;
      return true;
    },
    modalOpen() { const o = g.byId("overlay"); return !!o && !o.hidden; },

    click(id) {
      const el = typeof id === "string" ? g.byId(id) : id;
      if (!el) { errors.push("click: no element #" + id); return false; }
      el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
      return true;
    },
    clickText(re, root) {
      const scope = root || d;
      const btns = scope.querySelectorAll("button");
      for (const b of btns) {
        if (re.test(b.textContent) && !b.disabled && g.visible(b)) {
          g.click(b); return b.textContent.trim();
        }
      }
      return null;
    },
    clickMotes(max) {
      max = max || 8;
      let n = 0;
      const motes = d.querySelectorAll("#field .mote");
      /* The game binds motes to pointerdown when PointerEvent exists
         (see MOTE_DOWN in index.html); mirror that choice here. */
      const mk = w.PointerEvent
        ? () => new w.PointerEvent("pointerdown", { bubbles: true, cancelable: true })
        : () => new w.MouseEvent("click", { bubbles: true, cancelable: true });
      for (const m of motes) {
        if (n >= max) break;
        if (m.style.display === "none" || m.classList.contains("gone")) continue;
        m.dispatchEvent(mk());
        n++;
      }
      return n;
    },
    key(k) {
      d.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));
      return g;
    },
    state() {
      try { return JSON.parse(w.localStorage.getItem(LS_KEY)); }
      catch (e) { return null; }
    },
    seedState(obj) { w.localStorage.setItem(LS_KEY, JSON.stringify(obj)); },
    save() { w.dispatchEvent(new w.Event("beforeunload")); return g.state(); },
    /* Boot a fresh page sharing the current save (simulates reload). */
    async reload() {
      const cur = g.save();
      const seedObj = {};
      if (cur) seedObj[LS_KEY] = JSON.stringify(cur);
      g.dom && g.dom.window.close();
      const g2 = await boot({ file, seed: seedObj });
      return g2;
    },
    dom,
    close() { try { w.close(); } catch (e) {} }
  };
  return g;
}

function tickMicrotasks() {
  return new Promise(r => setImmediate(r));
}

module.exports = { boot };