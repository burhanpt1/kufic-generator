// The roundel composer and the mark solver, pinned to the bit: a handful of arrangements in each mode (free, on a
// reading path, in fitted lanes, ruled), finished and built, each reduced to a checksum of everything it places
// (positions, variants, energies and the marks, every number at full precision). Work on the composer's speed must
// leave these as they are; a change that is meant to move a drawing records them anew (the failure prints the new
// checksum).
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { setRoundelBackend } from '../src/kernels/roundel';
import { thuluthStyleOf } from '../src/script/registry';
import { thuluth } from '../src/script/thuluth/engine';
import type { BuiltRoundel, Roundel, RoundelOptions, RoundelSpec } from '../src/script/thuluth/roundel';
import { buildRoundel, composeRoundel, finishOne } from '../src/script/thuluth/roundel';

const th = thuluth(thuluthStyleOf({ preset: 'roundel' }));
const sum = (v: unknown) =>
  createHash('sha256')
    .update(
      JSON.stringify(v, (_k, x: unknown) =>
        typeof x === 'number' && !Number.isFinite(x) ? String(x) : Object.is(x, -0) ? '-0' : x,
      ),
    ) // prettier-ignore
    .digest('hex')
    .slice(0, 16);
const placed = (r: Roundel) => ({ E: r.E, overlap: r.overlap, disc: r.disc, st: r.st, lv: r.lv, wp: r.wp, up: r.up, lanes: r.lanes, ruled: r.ruled, bowlGrow: r.bowlGrow, tailsDrawn: r.tailsDrawn, risen: r.risen }); // prettier-ignore
const built = (b: BuiltRoundel) => [placed(b.r), b.f.marks, b.f.solved, b.f.companion, b.f.discScale, b.f.missing, b.f.marksUnplaced, b.path]; // prettier-ignore

const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ',
  SALAWAT = 'اللهم صل على محمد وآل محمد',
  PEN: RoundelOptions = { elongate: true, cross: true, kern: true },
  RICH: RoundelOptions = { ...PEN, stack: true, nest: true, cradle: true, emph: 'ب', noRise: true, topFirst: true, ceiling: true, fillTarget: 0.5, oval: 1.3 }; // prettier-ignore

const COMPOSED: [string, string, RoundelOptions, string][] = [
  ['free', BASMALA, PEN, 'bf03bb194f675570'],
  ['free, every rule', BASMALA, RICH, '3e37964d6f088a67'],
  ['girift', SALAWAT, { ...PEN, girift: 0.04, merge: true, stack: true, learnedStack: true }, '4b43d8e8db34fc90'],
  ['fitted lanes', BASMALA, { ...PEN, lanes: {} }, '26456311f668c2ff'],
  ['lanes in a pear', SALAWAT, { ...PEN, lanes: {}, field: 'pear', stack: true }, 'c51a83064e3452d4'],
  ['a path (stag2)', BASMALA, { ...PEN, path: 'stag2' }, '9e07f742f15dc1ef'],
  ['a path (calliar4)', SALAWAT, { ...PEN, path: 'calliar4', stack: true }, 'c637b8ba93191d05'],
  ['ruled', BASMALA, { ...PEN, ruled: true }, '1e1c3d3aab0f8304'],
  ['ruled, with riders and stacks', SALAWAT, { ...PEN, ruled: { anchors: true }, stack: true, nest: true, oval: 1.3 }, '6fdb5f1619c748f2'],
  ['ruled in a tulip', BASMALA, { ...PEN, ruled: { anchors: true, lines: 3 }, field: 'tulip', stack: true }, '08a37e0e8d24281c'],
  ['two names', 'زينب قصي', { ...PEN, companion: 'سنة', stack: true }, '73397e4949f6bfd0'],
  ['one name', 'محمد', {}, 'a737cdab69581cee'],
]; // prettier-ignore
const FINISHED: [string, string, RoundelOptions, Partial<RoundelSpec>, string][] = [
  ['in a fitted frame', BASMALA, PEN, { frame: {} }, 'ba6428e5ffcc4650'],
  ['with ornaments and clearance', BASMALA, { ...PEN, lanes: {} }, { frame: { ornaments: true, density: 0.6, markReach: 2.2, clearance: 0.3, markDensity: 0.8, fathaGap: true } }, 'b962a22ba9093d4e'],
  ['in the composed disc, with a companion', SALAWAT, { ...PEN, ruled: true }, { frame: false, companion: 'سنة' }, 'dc9d012cc9535fe0'],
]; // prettier-ignore

describe('roundels, to the bit', () => {
  for (const [name, text, o, want] of COMPOSED)
    it(`composes: ${name}`, () => {
      expect(sum(composeRoundel(th, text, { ...o, tries: 2, iters: 500, seed: 11 }).map(placed))).toBe(want);
    });
  it('composes the same without the kernels', () => {
    setRoundelBackend('js');
    try {
      for (const k of [0, 3, 7]) {
        const [, text, o, want] = COMPOSED[k];
        expect(sum(composeRoundel(th, text, { ...o, tries: 2, iters: 500, seed: 11 }).map(placed))).toBe(want);
      }
    } finally {
      setRoundelBackend('auto');
    }
  });
  for (const [name, text, o, spec, want] of FINISHED)
    it(`finishes: ${name}`, () => {
      const [r] = composeRoundel(th, text, { ...o, tries: 1, iters: 300, seed: 9 });
      expect(sum(built(finishOne(th, { text, compose: o, ...spec }, structuredClone(r))))).toBe(want);
    });
  it('builds: the path fitted to the text', () => {
    const b = buildRoundel(th, { text: BASMALA, compose: { ...PEN, path: 'auto', tries: 2, iters: 300 }, frame: {} })!;
    expect(sum(built(b))).toBe('abe73e3b89bf0f1e');
  });
}, 300_000);
