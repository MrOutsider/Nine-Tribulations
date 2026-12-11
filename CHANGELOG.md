# Changelog

## 1.0.0 — The rewrite: nine realms, nine tribulations

- **Nine realms**, not four: Body Tempering through Great Ascension. Every
  realm ends in a named heavenly tribulation; nine tribulations, nine
  crossings, and a real ending at the top (Ascension, Defiance — or
  Refusal, if the key is set down on the ledge).
- **The tribulation is a generic engine**: each realm brings bolt count,
  weave cost, name and flavour through its data record. Shields are woven
  from herbs, Thunder Scar and grid nodes; what the heart demon was paid
  stands at your shoulder and takes a bolt. Defiance doubles the thunder.
  Failing costs the key and a quarter of the remaining years — never the
  last year.
- **Offline progress**: bound qi, gardens and the furnace keep working
  while the tab is closed (capped at 12h, modulated by the Soul Echo
  perk). "While you were away" reports what came of it, out loud.
- **Achievements** (21, several titled, +2 karma each) and a **Chronicle**
  holding the lifetime record and save export/import.
- **Karma perks** number six now: Root of Life, Etched Meridian, Karmic
  Hand, Thunder Scar, Soul Echo, Herb Memory.
- **Save v2.** A 0.4.x (v1) save migrates on load: realms and layers keep
  their place, the Conception Vessel and the nine palaces land where they
  always were, and Foundation / Nine-Turn pills are refunded as
  Tribulation Keys. Nothing is discarded.
- **One economy**: grid node costs and values are generated from a single
  per-realm scale (`makeGrid`), and furnace qi costs scale with the realm,
  so the curve keeps its shape from the first pill to the last.
- Coding rules R1–R9 carried over unchanged; `test/` gains a jsdom
  harness and 95 black-box flow assertions.

## 0.1.0 — Second Realm content (Qi Condensation)

## 0.2.0 — The Fourth Realm (Golden Core)

## 0.2.1 — Save integrity, perk maths, tribulation gating

## 0.2.2 — Breath rhythm

## 0.2.3 — The Dao Record keeps everything

## 0.2.4 — Intro, breath rate, and the auto-advance control

## 0.2.5 — The body-wide ledger

## 0.3.0 — The qi field

- There is no longer a qi-per-second number that simply arrives. Qi appears as motes hanging in the air around the figure.
- Income split from one channel into two: `drawRate()` is motes per second, `moteValue()` is qi per mote.
- `NODES[i].qps` became `NODES[i].value` on a compressed curve.
- Absorbing again inside `CHAIN_WINDOW` seconds builds a chain.
- Motes come in three kinds; a foul mote is worth triple.
- Added `POOL_MAX` slots, with `HAND_CAP` read by `fieldMeta`.
- `run.motesTaken` and `run.motesLost` are saved and read.

## 0.3.1 — The hand, and only the hand

- The **DRAW IN** button, the figure click and the Space binding are gone. A mote in the air is the only interactive way to gain qi.
- `figureWrap` is scenery again — no role, no tabindex, no affordance.

## 0.4.0 — Ink on a scroll

- The whole sheet is now a scroll: aged paper, a fixed double frame, gold corner marks on every panel, a cinnabar seal on dialogs, a brush-seal mark before each heading, a serif display face and a faint Dao watermark behind the figure. The palette keeps its meaning — jade, gold, cinnabar and violet still name realm, fortune and residue — only the surface changed.
- A pointer-transparent canvas (`#ambient`) sits behind the page and carries slow drifting gold dust and cinnabar embers. Every absorbed mote and every ceremony fires a short burst through it. It reads and writes no game state, and is skipped entirely under reduced-motion preferences.
- Motes keep their transform-driven motion and gain a soft pulse. No DOM behaviour changed — CSS only.
- `fx.ripple()` had no caller and no matching CSS rule; deleted. `ceremony()` still uses `fx.flash()` and `ceremonySound()`.
- No save shape changed. A 0.3.1 save loads as-is.

## 0.4.1 — The ledger closes

- `pay()` is now the single owner of herbs, qi and years; `spendPill()` owns pills. Every cost is re-checked at the moment of spending, and multi-resource costs are spent atomically.
- The demon bargain checks the layer's qi as well as your years before taking either, so you are never charged for a layer it fails to open.
- `sealGateWhy()` is the one source of truth for "why is this gate shut", feeding the sealed-layer dialog, the attempt guards and the main button's title. The **ADVANCE** button pulses "ready" only when the gate is genuinely open, and explains itself otherwise.
- A spawn dropped because the field was full is no longer counted as a mote lost. `run.deviances` is new and is read by the Dao Record. `run.breakthroughs` now means *sealed gates broken* rather than layers climbed, so the record's closing lines are accurate.
- `fmtHerb()` shows what you actually hold instead of flooring it, and the garden line reports a percentage rather than a multiplier.
- The tribulation judgement resolves the instant the last bolt lands — there is no longer a window where the qi, pill and shield are spent but the outcome is still pending.
- The intro and judgement dialogs are created locked, and the Escape handler trusts `ui.modalLocked` alone.
- A save that cannot be read or written now says so out loud instead of quietly starting you over.
- Removed dead code: `recipeNote()` and its `.note` rule, an inert `#scene` background transition, and a duplicated screen reset. `.mote.m-loose` finally has a rule, so the class the field writes is actually read.
- The Dao Record trims past `LOG_MAX` entries, DOM nodes included, so the array and the page cannot drift apart.
- `run.deviances` is additive — a 0.4.0 save loads as-is.

## 0.4.2 — The layer readout

- `#layerText` was built as `"layer " + r.layer + " / " + r.layers` in `render()`, where `r` is `S.run`. Nothing in `freshLife()` or `load()` writes a `layers` field onto the run — the count belongs to the realm record — so the panel read `layer 1 / undefined` instead of a count. It now reads `realm.layers` from `R()`, the same object `spendAndAdvance()` already compares `S.run.layer` against.
- `spendAndAdvance()`'s `const r = R()` is renamed `realm`. `r` names `S.run` in `render()` and across most of the file, and shadowing it there is how a readout came to name a field that is never written. Its only two references were `r.layers` and `r.years`.
- `load()` remains the only place `run.layer` is validated, clamped to `REALMS[run.realm].layers` after `realm` is resolved. No field was added to the run.
- No save shape changed. A 0.4.1 save loads as-is.

## 0.4.3 — An unstamped summons

- The cinnabar seal stamp in the top-right corner of every dialog is gone. It was drawn entirely by the `#modal::after` rule, so that rule is deleted, and the `padding-right:40px` on `#modal h3` goes with it — it existed only to keep a long heading clear of the stamp. No DOM, no save shape and no JS changed. A 0.4.2 save loads as-is.

## 0.4.4 — The door that was never built

- `enterRealm()` was called in two places — the realm-crossing branch of `spendAndAdvance()`
  and `finishTrib()` — and it was never written. Every realm breakthrough died on
  `ReferenceError: enterRealm is not defined`. The throw came *after* `pay({qi})` and
  `grantYears()`, so the qi was gone and the years were granted and the layer count never
  moved: Body Tempering layer 9 was a wall you paid to walk into. The error unwound out of
  the click handler, so the log lines, the ceremony and that call's `save()` were all skipped,
  and the run sat in the half-finished state until the next autosave.
- `enterRealm(n)` now exists, defined between `advance()` and `spendAndAdvance()` so it sits
  beside both of its callers. It is the one owner of the realm transition (R2): it writes
  `S.run.realm` and resets `S.run.layer` to 1, and nothing else in the file moves either
  field. `load()` still clamps a loaded pair after `realm` is resolved, and `freshLife()`
  still begins a life at realm 0, layer 1.
- A target this build has not built is refused out loud (R7) rather than written: a toast
  saying so, and `false`. Both call sites already read `if(!enterRealm(S.run.realm+1)) return;`,
  so a save repaired into a corner by `load()` — or a hand-edited one — cannot be pushed past
  the Golden Core, and neither caller needed a change.
- Impurity is still not purged on the way in. The comment saying *why* — impurity is the
  body's, not the realm's — moved with the function, so the rule is not re-litigated by
  whoever reads the call site next.
- Both callers still read `S.run.realm` **after** the call, so the "REALM BREAKTHROUGH" line
  names the realm just entered, and the realm-2 / realm-3 follow-up lines and the `ceremony(1)`
  order are unchanged.
- `#layerText`, `layerCost()` and `power()` all read `S.run.layer`. The layer readout repaired
  in 0.4.2 was correct inside a realm; with `enterRealm()` in place it is correct on the far
  side of a gate too, which is the half that was never reachable.
- Version bumped in the header comment, `<title>`, `#buildLine` and `VERSION`. No DOM, no JS
  behaviour and no save shape changed beyond the function that was missing. A 0.4.3 save loads
  as-is.

## 0.4.5 — The alarm that rang with no fire

Five defects, none of them in the same place. Four were the interface reporting
something that was not true; one was a screen the sim could not leave.

- `impurityBlock()` answered from `S.run.impurity` alone and knew nothing about
  whether the current layer is sealed, but `spendAndAdvance()` has no impurity
  gate: impurity closes a sealed wall, not an open layer. At 99 impurity every
  unsealed layer still advanced, and three readers inherited the wrong answer —
  `#impurityWrap` took the `.blocked` class and painted the ledger cinnabar,
  `impurityHint()` appended "BLOCKED - no wall opens above 70", and the crossing
  toast said "no breakthrough will open". Each now describes the rule as built:
  `impurityBlock()` returns `null` when `sealKind()` is null, the class is
  `isBott() && r.impurity>=IMPURITY_BLOCK`, and the toast reads "no sealed layer
  will open". No gate's answer changed — `sealGateWhy()`, `sealBlocked()`,
  `gateReason()` and the sealed-layer dialog all already sit behind a
  `sealDef()` test, which is why scoping the function in one place fixes the
  panel without touching a wall.

- `#brewText` was cached on `ui._brewKey`, holding the recipe key or `null`. But
  the string is built from two facts: which recipe is in the furnace, and whether
  the furnace exists at all. `null` meant two different things — "nothing
  brewing" and "nothing brewing, and the furnace is still locked" — and two
  meanings cannot share one key. A life that died mid-brew, or a full erase, left
  "Refining Qi-Gathering Pill..." painted over a cold furnace until the next brew
  began. The key is now the whole state the string depends on: `"locked"` when
  there is no furnace, `null` when there is one and nothing is in it. The cache
  cannot go stale, and no caller has to remember to invalidate it (R6/R8). The
  erase handler resets `_brewKey` to `undefined` rather than `null`, so it does
  not claim a cache entry that was never made.

- A crossing was paid for before anyone asked whether the far side exists.
  `enterRealm()` bounds-checks and returns `false` — that guard arrived in 0.4.4
  — but all three call sites spent first and asked second. `spendAndAdvance()`
  moved qi and granted years and only then called it; `attempt()` spent a
  Foundation Pill and the layer's qi, rolled the dice, and only then called it;
  `finishTrib()` closed the judgement dialog and granted years and only then
  called it. Each is now preceded by a question that writes nothing.
  `canEnterRealm(n)` is that question: it reads `REALMS` and returns a boolean,
  so a refusal costs the player nothing (R2). The pill is back in the hand, the
  qi is back in the body, and the years were never spent. `enterRealm()` keeps
  its own bounds check as the owner's invariant; it is now unreachable from a
  caller that has not asked.

- `finishTrib()` was the worst of the three. If `enterRealm()` failed it returned
  from a screen with no way out — the modal was already force-closed,
  `resetTrib()` had already run, and `ui.screen` was `"trib-run"` with
  `ui.tribRun` null: no tick, no buttons, no recovery short of a reload
  (R3/R4). The far side is now checked before the dialog closes and before a
  single year moves. A refusal hands the player back a screen they can act from
  and says so in the Dao Record.

- Two dead or stale reads. `openBreakthrough()` declared
  `const blocked = sealBlocked()` and nothing read it — the body uses
  `blockWhy`, the CTA uses `gateWhy` — deleted (R6); `sealBlocked()` still has
  its reader in `render()`. And `load()` repaired a save with no readable
  `years` to a bare `80`, quietly refunding the Root of Life tiers the player
  paid karma for; `out.perks` is filled in above that line, so the repair now
  reads `80 + PERKS.life.tiers[out.perks.life-1]`, the same table `freshLife()`
  consults (R5).

- Version bumped in the header comment, `<title>`, `#buildLine`, the script
  banner and `VERSION`. No DOM changed, and no save shape changed — `v:1`
  throughout. A 0.4.4 save loads as-is; the only value a load now repairs
  differently is `years`, and it repairs it more generously than before.
