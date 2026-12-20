# Roadmap

Everything still to do, in one place. Last reviewed 30 October 2026, at `1519791` (ruled roundel composition).

**How to read it.** The first section is the order I'd work in. The rest is grouped by area, and every item says where it
came from (a file, a handover section or a commit), so it can be checked. When something here is finished, delete it
in the same PR; when new work comes up, add it here, not only in a commit message.

**Status marks:**

- `[ ]` not started
- `[~]` partly done
- `[!]` known broken, tolerated for now
- `[?]` a decision for the owner
- `[r]` built as an option, off by default, waiting on ratings before it is promoted

What is already done is listed at the end only as milestones; the commit history has the detail.

---

## Next up

1. **[~] A second round of ratings, on today's engine.** Published 30 October (`tests/ratings/rounds/2026-10-30`);
   waiting on votes. Most of the open composition work is a built option waiting
   on ratings, and the critic is not yet good enough to stand in for them. On real votes, with both compositions held
   out, it gets dense roundels right 61% of the time, mirrored 69% and single names 76%; the target is 85%
   (`npm run refit` prints the table; `tests/ratings/README.md` says what each figure means).
   - **Contents (owner, 30 October):**
     - ruled roundels, against free and lanes, on the same texts;
     - each built option as an on/off pair: girift, learned stacking, towers, mark spacing, nesting.
   - **Refit:** offer the reported checks as candidates, and promote any that earn their weight.
   - **Option pairs** are built on fitted lanes, not free composition: free composition scatters (see below), and a
     pair whose sides are both scattered says nothing about the option. Towers changed nothing in two of its four
     pairs, which were dropped.
   - **Who does what:** I sweep and publish the round; you vote. The loop is in `tests/ratings/README.md`.
2. **[~] Letters first: a new basis for roundels (owner, 15 November).** Round 3 showed the composer that drops
   words into a circle and scores the result is the wrong foundation; ten outside attempts at placing whole words
   all came to level lines, which is typesetting. The principle, in the owner's words: _letter placement and
   embellishment is the founding principle, and then text forms as a consequence of letters. This leads to the
   classical embellishments of stacking and nesting in bowls._
   - **What has held up** (experiments, `tests/char-*-sheet.test.ts`, each an env-gated sheet):
     - **The cradle:** one letter's bowl redrawn as a great sweep along the lower rim, the words after it inside.
     - **The ground line:** stem-bearing words on one low line, their stems redrawn to rise to the rim, the other
       words in the bays between them.
     - **The canopy:** an opening stroke led along the upper rim into the first letter (the owner's choice for the
       basmala: the arc into the ب; a word bent to fit the rim, with no letter leading it, was rejected).
     - Under trial: nested arcs (a sub-canopy and sub-cradle on circles concentric with the rim); stems curved as
       meridians (each keeps its share of the circle's width as it rises), with serifs mirrored left of the axis.
   - **Each stroke has its place on the circle:** where the rim runs the way the pen is already going. Measured on
     the chosen letters: openings of ب ي س at the top right; heads of stems rising up the right side; the roof of ح
     and the head of ع at the top left; tails of ر ز و م and the foot of د at the lower right; bowls of ن ي ل ق س ص
     along the bottom and up the left; returning bowls (ح ع) at the lower left.
   - **Decisions (owner, 15 November):** beauty first, so long as someone who knows the text can follow it; the
     name of God is treated like other words (its stems may curve, fan and carry arcs); long texts stay in one
     roundel, at smaller writing; vowels come later, once the letters are settled.
   - **Not yet:** nothing here is in `src/`; a text of fifteen words has no arrangement; rules are tuned on four
     texts and must be tried on the wider set in `tests/helpers/char-texts.ts`.
   - **Set aside (26 November):** the overnight work of 31 October on the old basis (branch
     `claude/affectionate-johnson-6q6a6d`, PR 78): a reading-order term in the composer's energy and the judge, ruled
     lines by default for three words or more with the line count chosen by roundness, stacked joins at a cost rather
     than rewarded, kerned pieces stopping short of touching, vowels held within four pens of their letter. Its own
     round (`tests/ratings/rounds/2026-11-01`, old engine against new) went 7 new to 8 old after 15 votes, with 16
     of 28 pairs disliked on both sides. Kept from it, as they stand apart from the composer: the reading order of
     the letters' bodies as a reported check (`reading`, `roundel/bodies.ts`; the Studio metric `ordered`), filler
     ornaments only in pockets among the letters (`pockets`), the letter redraws as a draft (`alts.redrawn`, below),
     and the scripts `round3.mjs` and `contact-sheet.mjs`. The finding behind the term holds for any composer: read
     letter by letter, the dense roundels lost their order to stacked joins dropping a word's last letters into the
     next line, and to the next word sliding in to the right of them.
3. **[!] Round 3 (15 November): 18 of 31 pairs "both poor"; no option decided.** The spacing options and the
   drafted letters were rated as on/off pairs (`tests/ratings/rounds/2026-11-15`, voted on
   https://claude.ai/artifact/3xqoZGMAQc4BVbtqKwsAPe). Decided pairs split 7 on, 6 off; the critic called 7 of 13.
   None of its features separates the 36 roundels set aside from the 13 chosen. So the options are not what is
   holding the roundels back: the swept roundel itself is. Next: find out from the owner what makes a pair "both
   poor" (the arrangement, the letters, the marks, the ornaments, the sampled recipe), and rate the options again on
   bases the owner accepts. Votes held (`votes.held.json`), not refitted.
4. **[~] Legibility first: one basmala roundel set by hand until it reads, then its rules.** An outside judge could
   read none of round 2's dense roundels (30 October): some letters were clear, the order was not. The owner's plan:
   - pin one basmala by hand on the tuning page, first on a straight line, then in a circle (owner, 31 October) (https://claude.ai/artifact/Nq3Ynm7NjHrfdKrkeRrKz7,
     `demos/tune.html`), until it is right;
   - reverse-engineer it: measure its word spacing, line steps, stacking and marks, and turn them into a reading check
     that every roundel must pass before taste scores it;
   - then train the critic on legibility as well as taste, and refit with round 2's held votes.
5. **[ ] A thuluth inscription band that reads strictly right to left.** Long bands such as Ayat al-Kursi still tangle
   their reading order (lab HANDOVER §11). The lab's `bandCompose` (`refresh/lab/band.js`) is the proposed basis
   (refresh/HANDOVER.md, addendum 2). This is also the first step towards tughra-style thuluth (see Thuluth
   composition).
6. **[ ] Roundel composition in the worker, with a time cap.** A roundel takes 20–60 s (lab HANDOVER §6). The roundel
   tests take 30–70 s each, and CI went from about 2 to 6½ minutes with them (run 172).
7. **[ ] The inscription ring and illumination from the lab's `ring.js`:** rays, panel and Iznik panel round a
   roundel. They are not ported; the roundel renderer says so (`src/script/thuluth/roundel/render.ts:1`).
8. **[~] Finish the istif write-up** (`docs/writeup/thuluth-istif.md`):
   - rebuild its showpieces on the finished engine;
   - report the critic's accuracy on the second rating round;
   - compare against masters' istif with the same critic.

   Candidate venues: Bridges, Nexus Network Journal, the Eurographics expressive track.

9. **[ ] Housekeeping:**
   - (none open)

---

## Thuluth letters

- [~] **Heh is the weakest letter; it needs a master example.**
  - The initial heh was redone as a split, two-eyed form (`63c3861`). The medial heh is unchanged: a figure-of-eight
    came out too close to mim.
  - Source: refresh/HANDOVER.md, letters; `tests/thuluth-legibility.test.ts`.
- [~] **The dense loop heads sit under the 0.3 confusion threshold.** Medial fa and qaf, heh and mim: at the roundel
  pen their small loops close into dark knots. Today, over the roundel, line and tile pens, nine pairs sit under 0.3
  (medial mim/heh 0.248, medial fa/heh 0.254, medial fa/mim 0.243 at their worst; initial fa/heh 0.288 at the tile
  pen). The second-wave drafts below take that to one, medial mim/heh at 0.283 (roundel pen), every fa and qaf pair
  at 0.325 or more. The test holds each pair at its present distance (`tests/thuluth-legibility.test.ts`).
- [ ] **The final ya at ordinary size is still hand-drawn.** The only master instance is a great sweep (lab HANDOVER
      §11).
- [ ] **The lab's "initial lam/tooth at 0.35" finding was never explained** (refresh/HANDOVER.md). The port has since
      redrawn the initial and medial lam. Check whether the finding still holds.
- [~] **The name of God is now one ligature** (owner, 30 October; `ALLAH_*` in `src/script/thuluth/fixes.ts`): lams
  shorter than the alif and joined in bowls, the heh a tall arch as high as the lams, the shadda on the second lam
  level with the alif's top, the small alif only where a vowelled text writes it. It is drawn everywhere thuluth writes
  الله; the lab's letters (`labLetters`) keep the old form. Still to judge on the tuning page.
  - Since the lams were shortened, the girift dial no longer draws the basmala in tighter; it still makes crossings
    (`tests/thuluth-paths.test.ts`).
- [~] **Mim, tah and lam-alif are hand-drawn and only "acceptable"** (lab HANDOVER §4). Each
  needs a master fit when photos allow.
- [ ] **Calibrate the port's rasm confusion matrix against the lab's `checker.js`.** That file is now vendored in
      `refresh/lab/`. The port's scale differs from the lab's: for example, isolated ba/ra and medial kaf/lam are not
      flagged.
- [~] **The handover's last test is still missing: "dots and vowels don't overlap ink"**, at every pen and in
  roundels. The lab found شيخ at 0.32 overlap (lab HANDOVER §9; refresh/HANDOVER.md).

- [r] **Drafted alternatives behind `style.alts`** (`src/script/thuluth/alts.ts`), off by default, for the owner to
  judge on sheets (`LETTERS=sheets npx vitest run tests/letters.test.ts`):
  - `stems: 'a' | 'b' | 'c'`: one clean head for every tall stem (a pointed tarwis, a plain cut, a fuller jali head).
    All three make the alif the lam's height and weight.
  - `muhammad: 'a' | 'b' | 'c'`: the letters of محمد redrawn everywhere, the jali ligature in the name only, or both.
    The ligature's roof passes under the mim; check against a master. Initial hah is not redrawn.
  - `fixes`: medial and isolated kaf, final dal, final qaf, fa/qaf dots. **On by default** (owner, 14 November);
    `fixes: false` gives the letters of before.
  - The owner's choice of the drafts is stems **c** and muhammad **c** (`CHOSEN` in `alts.ts`), kept as an option
    until rated. The ligature's roof under the mim is still unchecked against a master.
  - With the recommended set, initial mim/heh and final alif/lam come closer in the confusion matrix (0.51 to 0.37,
    0.60 to 0.37), still above 0.3; three medial pairs leave the under-0.3 list.
  - The audit's weakest forms not yet redrawn: final ain, medial ain, final hah, final waw's neck, final lam-alif.
  - `redrawn`: the letters redrawn at the roundel pen for the dense roundels (31 October, ported 26 November;
    `REDRAWN_FIXES` in `fixes.ts`): the heads of initial and medial hah drawn smaller (0.8 wide, 0.72 high; at the
    master's size every word with a hah turned on it), the initial mim smaller and the medial mim a loop on the line
    (the master's fit hung below it and closed into a blob), the seen's three pointed teeth a dot high (the learned
    ripple made بسم a wavy stroke), the medial heh a quarter larger, the final heh a sixth lower, and the name of God as two straight lams with a small round heh (the bowled design read as
    اللم). Off by default: with it on, 28 of the branch's tuned tests move (the names cartouche touches, the line
    spacing, the identity pins), so it waits for the owner's eye (`LETTERS=redrawn` sheets) before any of it is
    adopted. In the confusion matrix it moves the dense loop heads apart (medial fa/mim 0.28 to 0.29, medial
    mim/heh 0.25 to 0.29 at the roundel pen; initial fa/heh above 0.3).
- [r] **Drafts from a letter swarm (20 December), behind `alts.drafts`.** Fifteen designers each redrew one weak form
  with one construction, judged beside today's letter at the roundel and line pens; ten were stopped. The final mim
  and the tah, then the second wave's four, are the default since the owner chose them the same day
  (`DEFAULT_DRAFTS`; `drafts: []` gives the letters of before); the rest are off unless named. An alternative asked
  for by name (`redrawn`, `stems`, `muhammad`) wins over a default draft on the forms it draws: with the drafted
  stems the tah is theirs (today's loop under their head), with the name's letters the mims are theirs. Sheets: `LETTERS=drafts npx vitest run tests/letters.test.ts`.
  - [!] With the final mim, one kasra on ruled lines in the vocalised basmala stays on the mim's tail (with innerGap;
    one other is placed that was not, so the four layouts lose as many as before). The kasra wants a seat beside the
    tail, or the tail a little shorter: both change a letter the owner chose. `tests/mark-lift.test.ts` keeps
    measuring the lift on the letters of before.
  - The second wave, the same day, edited today's drawings rather than redrawing them, after the first wave's
    redrawn ains lost their heads. Now the default: `fa-ini` (the head on a short neck), `heh-ini` (its eyes
    parted), `fa-med` (the head raised 0.3 on a visible neck, lighter walls, the eye open), `mim-med` (the hanging
    loop larger, its eye open below the line). Fa and qaf share these drawings. Together they take the pairs under
    0.3 from nine to one (above). Both fa heads first ended their loop short of the neck, so the eye ran out (in
    قصي, and at the line and tile pens); each loop now ends on its own stroke. Stopped: medial heh (a wider ear read
    as fa), final and medial ain (no better than today), a second medial fa (the lighter-walled one won).
  - The third wave matched the other positions of the letters redrawn and narrowed the widest heads. Proposed, off
    unless named: `tah-end` (isolated and final tah from the drafted initial and medial: the same loop and stem),
    `hah-narrow` (hah, jim, khah: the head 0.8 as wide, 0.9 as tall; the fourth wave lowered the final, and so the
    isolated, head to match), `fa-qaf-eye` (final and isolated fa and qaf, the eye open: qaf's head larger and
    lighter, fa's widened sideways in the fourth wave). Stopped: isolated mim (clearing the isolated heh needed a
    long diagonal tail), initial mim (closed on the line, it came out a small dark blob; open, an arch), final heh
    (lower and wider, it read as final ain; with only its eye opened, the fourth wave's, no visible change).
  - [!] Medial heh against medial mim (0.283 at the roundel pen) is the pair left. Four constructions failed: a
    larger ear reads as fa's head; a loop hanging under the line meets mim's (0.18 to 0.26); a lower nib angle
    closes the counters; one eye across the line clears the numbers (mim 0.367) but shows no eye in words and
    reads as a hump or a hah. It wants a master example.
  - `mim-fin`: a closed round head with an open eye and a long straight tail. The isolated mim keeps today's form: the
    table draws it as the final one, and this head on its own came within 0.22 of the isolated heh.
  - `tah`: initial and medial, a loop on the line with its eye open, the stem from its left at the alif's height
    (today's stands a quarter taller). A drafted tah keeps its own stem under the drafted stems.
  - `ya-returning`: the returning ya (an S down from the join, a long flat return under the word). A style, not a fix.
  - Held, not proposed: `heh-med-eyes` (the classical two eyes; heavy in words, but the only medial heh that moved away
    from mim, 0.248 to 0.272) and `waw-fin-neck` (a smooth neck; short tail, and nearer final fa and ya, 0.33).
  - What did not work, for the next attempt: true circles in dot proportions came out mechanical (nun); an eye offset
    by half a nib came out as blobs (final and isolated heh, initial fa); ruler and compass came out stiff (lam-alif,
    medial fa); a lower nib angle to thin a loop's walls closed the eye; described from words alone, both ains lost
    their head (final read as ى, isolated as ح), so start from the current drawing; and smaller, rounder heads drift
    towards their neighbours (medial mim towards ba, nun and ya). Initial fa against heh, the closest pair, is open.
  - The harness: `tests/letter-candidate.test.ts` (`CANDIDATE=dir`) lays a candidate over the table and checks every
    position at the roundel, line and tile pens, so a form drawn for another (an isolated mim drawn as the final one)
    is caught.

## Thuluth composition and roundels

- [ ] **Tughra-style thuluth composition.** The stacked, interlocked pieces of a tughra, beyond the Kufic tughra
      monogram (owner, 16 October). This builds on stacking (istif), girift and the band composer above.
- [ ] **Companion text (blessings) in its own ring, at one pen.** It is currently set smaller inside the roundel. Jali
      convention is one pen throughout (lab HANDOVER §11; `companion` in `roundel/compose.ts`).
- [!] **Free composition scatters the words.** Without lanes, a path or ruling, a dense roundel nearly always ends
  as small words strewn across a large field (fill under 0.05, against 0.08–0.14 for lanes and ruled). In round 1,
  every free dense roundel but one was disliked. **Why (31 October):** nothing in the energy pulls consecutive words
  together. The only cohesion is the fill term, which is flat for every word not on the hull of the enclosing disc,
  and the overlap term (on masks grown by a margin) pushes neighbours apart, so random word moves drift outward and
  the disc follows them; a reading-order rule is satisfied by a scatter too. A cohesion term (the gap from each
  word's last body to the next word's head, beyond a word space, squared) would mend it, if the old basis is kept.
- [!] **Great bowls need an oval:** in a circle the bowl and the circle fight (lab HANDOVER §11). Either guard against
  it or design for it.
- [~] **A ta marbuta lifted onto another word's stroke by stacking can still get past the critic.** `orderFault`
  covers stacking itself (`c786fae`, `7380a89`).
- [ ] **The pen-writing animation (`renderRoundel animate`)** has no port.
- [r] **Built options, each waiting on ratings:**
  - ruled composition (`1519791`)
  - the girift dial (`9274874`, `e06c0d0`)
  - learned stacking (`a6a785f`)
  - towers (`8554321`)
  - hairline piercing (`e06c0d0`)
  - nesting, drawn-out tails, rising stems and `stackAt` (`d77fd76`, `1d7f561`, `8727be9`)
  - mark `clearance`, `markDensity` and `fathaGap` (`8271e6f`)
  - `wordGap` and `innerGap`: a clear space between words on a line, and a set space between the unjoined pieces
    inside a word (the kern stopped at 4 pen units, which left 2.5 nibs between ر and ح in الرحمن). Suggested for
    rating: lanes `wordGap: 2.4`, ruled `wordGap: 1.6`, both with `innerGap: 0.7`. Sheets:
    `WORDGAP=1` and `INNERGAP=1` (`tests/word-gap-sheet.test.ts`, `tests/inner-gap-sheet.test.ts`).
- [r] **Thuluth lines, rings and bands spaced by their ink** (`pieceGap`, `wordSpace` on the thuluth pen, in nibs;
  `src/script/thuluth/spacing.ts`), off by default. Suggested: line 0.6 / 3.0, band 0.5 / 2.6, roundel 0.45 / 2.2.
  A ring's closing seam is still set by boxes. Sheets: `LINESPACE=1` (`tests/line-spacing-sheet.test.ts`).
- [r] **With innerGap, a mark covered by another stroke is lifted over it** (`markLift`, `roundel/solve.ts`): on five
  vocalised texts, marks left on ink fall from 33 to 4. It would also help without innerGap (22 to 6) but is not on
  there, as it would move the pinned drawings.
- [ ] **With wordGap on ruled lines, the line count is chosen by a tuned weight** (`largestLetters`,
      `roundel/index.ts`), checked on four texts only.
- [r] **The Timurid band (Kufic over jali thuluth)** becomes a preset only once it rates well (`bd147de`). It is not
  in round 2, so it stays a showpiece until a later round.

## Kufic engine

- [~] **A full Fatimid letter set**, as vector stroke skeletons with an editor. There is a cell-based `fatimid` set
  (`ae2d8bd`), but the letter editor is still cell-based (docs/letters.md; COMPOSITION_ENGINE.md 6.6). Rana Kufi may
  be used for proportions only.
- [~] **Letters as authored centreline graphs**, for true over/under across letters. Curved strokes, variable width
  and leaves are done (`9951997`); per-glyph authored skeletons are not (CLAUDE.md).
- [ ] **Stacked Kufic ligatures** (CLAUDE.md).
- [ ] **Star outlines have short edges and tiny text.** shape--star-6-pen is the worst lab-compare case, at 0.224
      (COMPOSITION_ENGINE.md §10).

## Composition engine

- [~] **20 of the 35 Kufic lab-compare cases differ from the lab by more than 12%.** They were reviewed and accepted
  (`tests/golden-lab/reviewed.json`). Revisit the worst: star-6-pen, la-ilaha-poly5, square-4, fatimid-circle.
- [~] **Sheets of several compositions, written with one pen** (from the "Houses of rest" showpiece, a flat's plan
  with a composition in every room, 26 November). Done:
  - the sheet layer (`src/render/sheet.ts`): parts set by box or by size per cell, the field's lines under them left
    out; "Light upon light" is built on it;
  - the shared pen (`src/compose/pen.ts`, `solvePen`): one letter scale for the text borders of several compositions,
    scored on how evenly each ring's sides are stretched (`runSlack` in the border's metadata);
  - text along a segment (`src/compose/inscription.ts`; `SheetLayout.write`);
  - a ground under a nested region, and the share of the space it takes (`ground` and `share` on the `region` fill);
  - on a text border: the side its text starts on (`start`), a mark between repeats (`repeatMark`), openings the
    text breaks round (`openings`), and text up to inside corners (`insideCorners: 'meet'`).

  Still to do:
  - [ ] **A sheet as a schema node** (several child regions in one composition), so the Studio can make one. None
        of the new border options is in the Studio either.
  - [?] **Make `insideCorners: 'meet'` the default.** It is right geometrically, but it writes text into the narrow
    runs of the lamp and mosque silhouettes that now stay plain, which changes "Light upon light".
  - [ ] **An opening is a gap in the text only.** The band's ground and separators still run across it; its corners
        are in the border's metadata (`openings`) for whoever draws the door.
  - [ ] **Start a repeat at each corner where it can** (the bedroom at one pen holds one verse a side by chance).
  - [ ] **A fixed `scale` that doesn't fit drops the border.** Say by how much it misses and what would fit
        (`solvePen`'s `limit` already knows).
  - [ ] **The seal monogram doesn't fill its medallion** for short phrases, and its lines differ in weight.

- [ ] **Region clipping for spandrels still uses the TypeScript Clipper2.** Only ring and band offsets are native
      (`dd46d6b`). It runs once per composition, so it is low priority.

## Rendering and ornament

- [~] **Material rendering:** carved relief, gold on lapis, banna'i brick. Only palettes exist (`src/model/style.ts`);
  there is no relief shading.
- [~] **The "Light upon light" radial rays are still marked experimental** (`src/showpiece/radial.ts`).
- [ ] **The angular numeral ٤ reads as a Latin E** (`src/ornament/numerals.ts`). Redraw it.
- [ ] **Daylight as a primitive:** a clipped, fading beam from an edge (the Nur glow and the showpiece's windows are
      the same thing, each drawn by hand).

## Studio and interface

- [r] **Thuluth is never bred at random** (prior 0) until taste or a lock asks for it (`src/evolve/genes.ts`).

## Evolution, critic and ratings

- [~] **The critic's accuracy on the current engine is well below target:** dense 61% (95% interval 50–71%), mirrored
  69% (54–81%), single 76% (53–90%), against 85%. These are real votes with both compositions held out; the older
  78/75/87% counted the made-up rows for dislikes, which predict each other. For dense, one feature alone gets 56%.
- [ ] **The made-up rows for a dislike always use the first few winners in vote order,** so the fit depends on the
      order of voting. Use every winner, weighted 1/n (`tests/refit.test.ts`).
- [ ] **The single and mirrored fits look overfitted** (large weights on features with a tiny spread;
      `roundel/fits.data.ts`). Shrink them towards the dense fit until each has about 100 real votes.
- [r] **The reported checks** (word space, stray marks and dots, doubled ink, clashes, crossings, alignment, and the
  reading order of the letters' bodies, `reading`) are
  candidates in the round 2 refit, not promoted before it (`src/evolve/critic.ts:130`, `844ad32`). The with/without
  comparison the refit prints differs by one row at most, so it cannot decide a promotion; it needs more votes or a
  paired test.
- [~] **Single-name roundels are their own genre.** Per-genre fits exist (`18ca2a7`). Check the Husayn master now
  scores well.
- [ ] **Check whether the monogram critic still over-rewards four-fold symmetry.** Its weights are fixed
      (COMPOSITION_ENGINE.md §10; `src/monogram/methods.ts`).
- [r] **Seal reshaping** scored no better across eight texts (`155f709`).

## Performance

- [~] **Target: a generation of 16 in under 1 s** (COMPOSITION_ENGINE.md 6.7; `demos/perf.html`).
  - A generation of 24 is about 6 s on a four-core VM, from 14 s on 15 October.
  - What's left is rendering (about 30%), garbage collection (about 15%) and strip layout (about 12%), with no single
    hotspot. A full C port was weighed and declined: the expected gain is small, and it would move every golden.
- [ ] **Roundel composition in the worker with a time cap** (see Next up).

## Fabrication and export

- [ ] **A true relief render** to go with the relief map and STL (see Material rendering).

## Docs and process

- [~] **Finish the istif write-up** (see Next up).
- [~] **Chronogram Hijri/CE conversion uses the lab's approximations** (`src/studio/chronogram.ts`).

## Decisions

Taken with the owner on 30 October 2026:

- **Final and isolated seen:** keep the construction (teeth, then the final nun's bowl). Replace it if a master
  example turns up.
- **The route `calliar3` (the sharp V)** is out of the defaults (`path: 'auto'` and the sweep), and stays selectable
  by name.
- **Mirrored work** refuses الله only.
- **Rana Kufi** is for proportions only. No outlines are copied, and the licence stays as it is.
- **The Timurid band** is rated before it becomes a preset (not in round 2).
- **The reported checks** wait for the round 2 refit.
- **The rating page** stays a published page, linked from the Studio's Trainer tab.
- **Print files** stay as they are, at full detail.
- **Solid heads** (mim, waw, initial heh and initial ta at the roundel pen) are accepted as the jali convention, not a
  defect.
- **PLAN-2** is not needed in the repo; the commits record it.

## Decided: not doing

- **The lab's silhouette fields, in lab form.** The port has its own shaped fields.
- **Not ported from the lab** (refresh/PORT-PLAN.md):
  - cradle combined with paths or storeys
  - the storey model
  - hairlines in mirrored work
  - double symmetry
  - parallel diagonal lanes
- **Fitting the critic to synthetic damaged pairs:** tried, it didn't help.
- **A HarfBuzz and font-based cursive engine:** superseded by the pen-stroke thuluth engine.
- **A full C/WebAssembly rewrite.** Targeted kernels instead: `partition`, the rasteriser and Clipper2.

## Done (milestones)

- **The migration from the prototype, steps 1–7** (CLAUDE.md), and **COMPOSITION_ENGINE Phases 0–6**:
  - fills, flow, weave, tughra loops, long alternates, speed, fabrication, the visual critic
  - the Kufic lab port §1–§7
- **The thuluth port, HANDOVER PRs 1–9:**
  - the core, the strip adapter and mixed scripts
  - roundels, multigrid tilings and Iznik
  - legibility rules and the letter fixes
- **The refreshed lab, PORT-PLAN 1–6, and PLAN-2 §1–§10:**
  - marks rules, paths and lanes, müsennâ, the critic and rating loop, learned stacking
  - shaped fields, exact girift, towers and nesting, shared-stroke gating, straight-to-round in CI
  - the Timurid band, and the first draft of the write-up
- **Showpieces:** Light upon light (A1), the mosque programme, Zainab and Qusay (A3), the names cartouche.
- **Native kernels:** `partition` and the rasteriser in C, and Clipper2's C++.
- **Pruned ring fitting.**
