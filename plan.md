# Nine Tribulations — "The Vessel Whole"

## Game design document for the v1.0.0 rewrite

Nine Tribulations is a single-file, no-dependency, offline idle/cultivation
game about one woman climbing nine realms toward immortality, one heavenly
tribulation at a time. Everything lives in `index.html`. Progress lives in
`localStorage`. Nothing is ever sent anywhere.

---

## 1. Design pillars

1. **The number goes up, but the player earns it.** Every gain traces to an
   action: a mote caught by hand, a node cleared, a pill refined, a gate
   broken. Idle income exists but is a fraction of what the hand earns.
2. **Heaven is the boss.** Each realm ends in a named heavenly tribulation.
   It is fought with preparation (shields woven from herbs, perks, bargains)
   not reflexes. Defiance is always an option and always louder.
3. **One life is not enough — and that is the point.** Death, ascension,
   defiance and refusal all end a life and turn the wheel. Karma persists;
   everything else is taken.
4. **The ledger never lies.** One owner per resource, one reason per refusal,
   and every control that cannot act says why on its face.
5. **The mountain does not pause.** The tab may close; bound qi, the garden
   and the furnace keep working (capped, reported honestly on return).

---

## 2. The climb: nine realms, nine tribulations

| # | Realm | Grid (title) | Sealed layers | Tribulation |
|---|-------|--------------|---------------|-------------|
| 1 | Body Tempering | Conception Vessel · 12 channels | 3, 6 | Bone-Forging Thunder (3 bolts) |
| 2 | Qi Condensation | Breath Seals · 10 gates | 3 turbid, 6 demon | Heart-Fire Thunder (4) |
| 3 | Foundation Establishment | Three Purities · 9 furnaces | 4, 7 | Root-Binding Thunder (4) |
| 4 | Golden Core | Nine palaces | 4, 7 demon | Core-Searing Thunder (5) |
| 5 | Nascent Soul | Seven stars | 3 turbid, 6 demon | Soul-Calling Thunder (5) |
| 6 | Spirit Transformation | Spirit Domain · 6 realms | 4, 7 | Domain-Shattering Thunder (6) |
| 7 | Void Refining | Void · 8 gates | 3 demon, 6 turbid | Void-Gaping Thunder (6) |
| 8 | Body Integration | Ten foldings | 4 turbid, 7 demon | Flesh-Tempering Thunder (7) |
| 9 | Great Ascension | Nine Ascents · 9 virtues | 4 demon, 7 turbid | Nine Thunders (7) |

- Each realm has **9 layers**. Open layers cost qi (`realm.base * growth^(layer-1)`)
  and grant `realm.years` years of life. Node costs and values are generated
  from the same per-realm scale (`makeGrid`), so the curve keeps its shape.
- **Sealed layers** need a pill and a roll (75% base odds, modified by
  impurity, the Karmic Hand perk and grid odds bonuses):
  - *plain* — one pill, one roll.
  - *turbid* — admits only a body at or below 30 impurity.
  - *demon* — the heart demon. It can be **bargained with**: pay a slice of
    your remaining years (plus a surcharge per rushed condensation) for
    certain passage; what you bargained with stands at your shoulder in the
    tribulation and takes one bolt for you (+1 shield).
  - *trib* — the realm's heavenly tribulation. Needs a **Tribulation Key**
    (brewed, realm 2+) and a **complete grid**. No roll: the thunder comes.
- **Qi Condensation alone** offers a condensing stance: *rushed* costs 30%
  less qi per layer but +15 impurity each. Every other realm: no shortcut.
- Failure at a non-trib seal: the pill and the qi are spent, qi deviation
  halves bound draw for 60s, +12 impurity. Nothing already gained is lost.

## 3. The qi field (the hand)

- Motes spawn around the figure and live ~4s. Loose (×1), dense (×4),
  foul (×3 and +1 impurity). Clicking is throttled (6.25/s) and chained
  (up to ×1.5 within a 1.2s window).
- Bound qi accrues passively at 35% of draw rate × mote value; the rest
  hangs in the air for the hand to take. Deviation halves the draw.
- 35% of the draw is bound, so the idle floor is real but the hand wins.

## 4. Impurity (the ledger of the body)

- Pills and foul motes leave residue (0–100). Only the Pill of Clarity
  (−30) lifts it.
- Impurity lowers seal odds (up to −35), lowers the draw (÷ up to ~1.5×) and
  **closes sealed layers above 70**. It never blocks an open layer, and the
  UI never claims it does.
- Thunder-Scarred resist nodes (cap 60%) soften tribulation bolts; residue
  resist from grids is shown in the impurity hint.

## 5. The cave (herbs, furnace, garden)

- **Gather** herbs by hand (10s cooldown); an **herb garden** unlocks at
  Body Tempering layer 5 and self-tends (1 herb / 12s × yield mult).
- **Furnace** unlocks at Body Tempering layer 3. Recipes (herb + qi costs;
  qi cost scales with the realm):
  - *Qi-Gathering Pill* — breaks a sealed layer.
  - *Pill of Longevity* — grants years scaled to the realm (2× realm years).
  - *Pill of Clarity* — −30 impurity, the only clean pill.
  - *Tribulation Key* — realm 2+ only; faces one heavenly tribulation.
- Rushing is not a furnace option; the stance lives in the realm panel.

## 6. The tribulation engine (generic, data-driven)

Each realm's `trib` record carries bolt count, weave cost, name and flavour.

1. **Prep** (locked modal): shield pool = 3 base + Thunder Scar perk
   (1/2/3) + shield nodes + 1 if a demon was bargained with. Weave +1
   shield for the realm's weave cost in herbs.
2. **Endure** the realm's bolts, or **DEFY** (bolt count doubled — heaven
   notices). Deterministic: each bolt takes `1 × (1 − resist)` from the pool.
3. **Survive**: tribulation counter++, years granted, cross into the next
   realm, ceremony. **Fail**: the key is spent, a toll of 25% of remaining
   years is taken (never the last year), and the gate can be faced again.
4. **The ninth**: surviving the Nine Thunders ends the life — *Ascension*
   (+40 karma), or *Defiance* (+70) if defied. At the final gate the player
   may also **set the key down**: *Refusal* (+20), a real and final choice.

## 7. Death, the wheel, karma

- Years tick down (11s per year); at zero the life ends in *Death* (+10).
- The **Wheel** sells six karma perks (3 tiers each): Root of Life,
  Etched Meridian, Karmic Hand, Thunder Scar, Soul Echo, Herb Memory.
- **Achievements** (21, several titled) each pay +2 karma on first unlock
  and are kept forever in the **Chronicle** alongside the lifetime tally.

## 8. Offline progress ("the mountain does not pause")

- On boot, time away is computed from `lastSeen`, capped at 12h, at 50%
  efficiency (+25% per Soul Echo tier).
- Credited: bound qi, garden herbs; years decay at 35% of the offline rate.
- A locked "While you were away" modal reports exactly what came of it.
  Nothing is credited for a closed life or an empty save.

## 9. Save format (v2) and migration

- v2: `{v, karma, lives, seenIntro, perks{6}, tally{4}, ach{}, opts, lastSeen,
  run{qi, grids[9], realm, layer, herbs, pills{qi,key}, brew, years,
  deviation, furnace, garden, impurity, counters, log}}`.
- A v1 (0.4.x) save is **migrated, never discarded**: realms 0–3 keep their
  place, the Conception Vessel keeps its cleared points, the nine palaces
  land in the fourth grid, Foundation/Nine-Turn pills refund as Tribulation
  Keys, titles map to achievements.
- Every load validates field by field; unknown enums, non-finite numbers and
  half-repaired states are discarded, never used raw.
- The Chronicle offers **export / import** of the raw save.

## 10. Engineering rules (carried from 0.4.5)

- **R1** English only. **R2** one owner per value (`pay()` / `spendPill()`);
  callers never pre-deduct. **R3** a modal is a gate: closing it returns the
  sim to "play". **R4** mandatory dialogs are locked. **R5** never trust a
  save. **R6** no dead code. **R7** no silent no-ops — disabled says why.
  **R8** render is hot: DOM writes only through `setText/setHTML/...` and
  only on real change; no DOM rebuilds in `render()`. **R9** diffs explain
  themselves.

## 11. Work plan (this change)

- [x] HTML shell, CSS for nine realms/scenes, static data, state, save/load
      and v1 migration, formatting, derived values, ledger, qi field,
      ambient scenery, fx — already in the working tree.
- [ ] **Section 9 — actions**: impurity ledger, condense stance, gather,
      garden, furnace brew/finish, buyNode.
- [ ] **Section 10 — seals and breakthroughs**: bargain, sealed-layer modal,
      attempt, spendAndAdvance, enterRealm.
- [ ] **Section 11 — the tribulation**: prep/weave/defy, bolt tick,
      finish/fail, the ninth-gate refusal.
- [ ] **Section 12 — achievements**: check/unlock, +2 karma, Chronicle.
- [ ] **Section 13 — endings and rebirth**: endRun, record, wheel, perks,
      newLife; save export/import.
- [ ] **Section 14 — modal, log, toast**.
- [ ] **Section 15 — render**: grid per realm, scene class r0–r8, panels,
      footer, all through the set* cache helpers.
- [ ] **Section 16 — offline** report.
- [ ] **Section 17 — the loop** (dt clamp, autosave every 5s, trib tick).
- [ ] **Section 18 — wiring and boot** (keys G/B/Escape, resize, intro).
- [ ] Tests: extend `test/` with flow tests on the jsdom harness (boot,
      mote click, node buy, brew, seal, tribulation win/fail, death and
      rebirth, offline credit, v1 migration, corrupt save, achievements).
- [ ] CHANGELOG entry for 1.0.0; commit (no push).

## 12. Out of scope (kept honest in the UI)

No sects, artifacts, companions beyond the bargained demon, no networking,
no analytics. The build stops at the ninth tribulation, and says so.