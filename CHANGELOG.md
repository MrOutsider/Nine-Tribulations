# Changelog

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
