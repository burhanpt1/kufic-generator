// A harness for drawing a letter: a candidate form is laid over the letter table and judged beside the current one.
// Nothing runs without CANDIDATE, a directory holding candidate.json:
//   { "label": "…", "forms": [{ "c": "ع", "form": "fin", "glyph": { "s": [{ "pts": [[x, y, w?, corner?], …], "ang"?: n }],
//     "exit": null | x, "dotX"?: x } }], "words": ["جامع", …] }
// in the table's units (before the body scale; y up, the baseline at 0, joined from the right at (0, 0), leaving on
// the left at (exit, 0)). A form with no glyph is left as it is (its current drawing is written out to start from).
// It writes CANDIDATE/out/: sheet.png (current and candidate at the roundel pen, the candidate at the line pen),
// current.json (the current drawings, in the same units) and report.txt / report.json (proportions against the alif,
// the nearest other letters in the same position, and the hard rules), and prints the report.
//   CANDIDATE=dir npx vitest run tests/letter-candidate.test.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { thuluthStyleOf } from '../src/script/registry';
import type { Form, GlyphDef, Poly, SkelPt, Stroke, Thuluth } from '../src/script/thuluth';
import { sampleStroke, thuluth } from '../src/script/thuluth';
import { confusionMatrix, familyAt } from '../src/script/thuluth/checker';
import { toPNG } from '../scripts/raster.mjs';
import type { Cell } from './helpers/letters-sheet';
import { glyphCell, inkCell, sheet } from './helpers/letters-sheet';

const DIR = process.env.CANDIDATE;
interface Candidate {
  label?: string;
  forms: { c: string; form: Form; glyph?: GlyphDef }[];
  words?: string[];
}
type Pen = 'roundel' | 'line' | 'tile';
/** The confusion threshold of tests/thuluth-legibility.test.ts. */
const THRESHOLD = 0.3;

const engine = (pen: Pen, cand?: Candidate) => {
  const th = thuluth(thuluthStyleOf({ preset: pen }));
  // laid over the table before anything is drawn (the engine reads the table lazily and caches what it draws)
  for (const f of cand?.forms ?? []) {
    if (!f.glyph) continue;
    const fam = familyAt(f.c, f.form)!;
    (th.table as Record<string, Partial<Record<Form, GlyphDef>>>)[fam] = { ...th.table[fam], [f.form]: f.glyph };
  }
  return th;
};

/** The ink of one drawn form, as polygons. */
function formPolys(th: Thuluth, g: GlyphDef): Poly[] {
  const st = th.style,
    k = typeof st.slant === 'number' ? st.slant : st.slant === 'left' ? -0.06 : st.slant === 'right' ? 0.14 : 0;
  return g.s.flatMap(sd => {
    const s: Stroke = {
      ang: sd.ang ?? st.ang,
      s: sampleStroke((sd.lean ? sd.pts.map(([x, y, w, c]) => [x + k * y, y, w, c]) : sd.pts) as SkelPt[], st.tension),
    };
    return th.strokePolys(s);
  });
}
const boxOf = (ps: Poly[]) => {
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (const p of ps)
    for (const [x, y] of p) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  return { x0, x1, y0, y1 };
};

/** Proportions of a drawn form, in alif heights (the isolated alif's ink at the same pen). */
function proportions(th: Thuluth, c: string, form: Form) {
  const alif = boxOf(formPolys(th, th.glyphFor('ا', 'iso')!)),
    A = alif.y1 - alif.y0,
    g = th.glyphFor(c, form);
  if (!g) return null;
  const b = boxOf(formPolys(th, g)),
    r = (v: number) => Math.round((v / A) * 1000) / 1000;
  return { top: r(b.y1), depth: r(-b.y0), height: r(b.y1 - b.y0), width: r(b.x1 - b.x0), exit: g.exit };
}

/** Problems that rule a candidate out whatever it looks like. */
function integrity(f: Candidate['forms'][number], current: GlyphDef | null): string[] {
  const out: string[] = [],
    g = f.glyph!;
  if (!Array.isArray(g.s) || !g.s.length) return ['no strokes'];
  g.s.forEach((sd, i) => {
    if (!Array.isArray(sd.pts) || sd.pts.length < 2) out.push(`stroke ${i}: fewer than two points`);
    else if (
      !sd.pts.every(
        (p: SkelPt) =>
          p.slice(0, 2).every(Number.isFinite) && p.every((v: number | undefined) => v == null || Number.isFinite(v)),
      )
    )
      // prettier-ignore
      out.push(`stroke ${i}: a coordinate that is not a finite number`);
  });
  const joins = f.form === 'ini' || f.form === 'med';
  if (joins && (g.exit == null || !Number.isFinite(g.exit))) out.push(`a ${f.form} form must leave on the left: exit is a number`); // prettier-ignore
  if (!joins && g.exit != null) out.push(`a ${f.form} form does not join onwards: exit must be null`);
  if (joins && g.exit != null && g.exit >= 0) out.push('exit must be left of the entry (negative)');
  const enters = f.form === 'med' || f.form === 'fin';
  if (enters) {
    const p0 = g.s.flatMap(sd => sd.pts).reduce((m, p) => (Math.hypot(p[0], p[1]) < Math.hypot(m[0], m[1]) ? p : m));
    if (Math.hypot(p0[0], p0[1]) > 0.35) out.push(`a ${f.form} form is joined from the right at (0, 0): no point of it is there`); // prettier-ignore
  }
  if (current && current.exit != null && g.exit == null && joins)
    out.push('the current form joins onwards; so must this');
  return out;
}

it.runIf(!!DIR)(
  'letter candidate',
  () => {
    const cand = JSON.parse(readFileSync(join(DIR!, 'candidate.json'), 'utf8')) as Candidate,
      out = join(DIR!, 'out');
    mkdirSync(out, { recursive: true });
    const base = { roundel: engine('roundel'), line: engine('line'), tile: engine('tile') },
      mine = { roundel: engine('roundel', cand), line: engine('line', cand), tile: engine('tile', cand) };
    // the current drawings, in the table's units, to start from
    writeFileSync(
      join(out, 'current.json'),
      JSON.stringify(
        cand.forms.map(f => ({
          c: f.c,
          form: f.form,
          glyph: base.roundel.table[familyAt(f.c, f.form)!]?.[f.form] ?? null,
        })),
        null,
        1,
      ),
    );
    const lines: string[] = [`# ${cand.label ?? 'candidate'}`],
      report: Record<string, unknown>[] = [];
    let fail = false;
    // the confusion matrix with and without the candidate, at each pen
    const cm = (th: Thuluth) => confusionMatrix(th);
    const CM = {
      roundel: [cm(base.roundel), cm(mine.roundel)],
      line: [cm(base.line), cm(mine.line)],
      tile: [cm(base.tile), cm(mine.tile)],
    };
    for (const f of cand.forms) {
      const fam = familyAt(f.c, f.form)!,
        cur = base.roundel.table[fam]?.[f.form] ?? null,
        head = `${f.c} ${f.form} (${fam})`;
      if (!f.glyph) {
        lines.push(`\n## ${head}: no glyph given; the current drawing is in out/current.json`);
        continue;
      }
      const probs = integrity(f, cur);
      const entry: Record<string, unknown> = { c: f.c, form: f.form, family: fam, problems: probs };
      lines.push(`\n## ${head}`);
      if (probs.length) {
        fail = true;
        lines.push(...probs.map(p => `FAIL ${p}`));
        report.push(entry);
        continue;
      }
      for (const pen of ['roundel', 'line'] as Pen[]) {
        const pc = proportions(base[pen], f.c, f.form),
          pn = proportions(mine[pen], f.c, f.form);
        entry[`size_${pen}`] = { current: pc, candidate: pn };
        if (pen === 'roundel')
        lines.push(`size, in alif heights (roundel pen): current ${JSON.stringify(pc)}\n                                    candidate ${JSON.stringify(pn)}`); // prettier-ignore
        const ofThis = (c: { a: string; b: string; form: Form }) =>
            c.form === f.form && (familyAt(c.a, c.form) === fam || familyAt(c.b, c.form) === fam),
          other = (c: { a: string; b: string }) => (familyAt(c.a, f.form) === fam ? c.b : c.a),
          [was, now] = CM[pen].map(m => m.filter(ofThis)),
          wasD = new Map(was.map(c => [other(c), c.d]));
        const nearest = now.slice(0, 4).map(c => ({ letter: other(c), d: +c.d.toFixed(3), was: +(wasD.get(other(c)) ?? NaN).toFixed(3) })); // prettier-ignore
        entry[`nearest_${pen}`] = nearest;
        lines.push(`nearest other letters, ${pen} pen (1 − IoU; ${THRESHOLD} or more is clear): ${nearest.map(n => `${n.letter} ${n.d} (was ${n.was})`).join(', ')}`); // prettier-ignore
      }
      report.push(entry);
    }
    // every pair of letters in every position, at each pen: a pair the candidate brings under the threshold, or nearer
    // while under it, fails. A form the table lacks falls back to another (an isolated mim is drawn as the final one),
    // so a drawing can change more than the position it was drawn for.
    lines.push('');
    for (const pen of ['roundel', 'line', 'tile'] as Pen[]) {
      const key = (c: { a: string; b: string; form: Form }) => `${c.a}/${c.b} ${c.form}`,
        [was, now] = CM[pen],
        wasD = new Map(was.map(c => [key(c), c.d]));
      for (const c of now) {
        if (c.d >= THRESHOLD) break;
        const w = wasD.get(key(c));
        if (w == null || w >= THRESHOLD || c.d < w - 0.005) {
          fail = true;
          lines.push(`FAIL ${pen} pen: ${c.a} and ${c.b} (${c.form}) confusable at ${c.d.toFixed(3)} (was ${w?.toFixed(3) ?? '—'})`); // prettier-ignore
        }
      }
    }
    lines.push(
      `\n${fail ? 'RESULT: FAIL (see the FAIL lines)' : 'RESULT: PASS the hard rules (now judge the sheet by eye)'}`,
    );
    // the sheet: each form alone, then the words, current and candidate at the roundel pen, the candidate at the line pen
    const words = cand.words?.length ? cand.words.slice(0, 6) : cand.forms.map(f => f.c),
      row = (th: Thuluth, label: string): { label: string; cells: Cell[] } => ({
        label,
        cells: [
          ...cand.forms.map(f => glyphCell(th, f.c, f.form, { group: 'alone', label: `${f.c} ${f.form}` }) ?? { body: '', box: [0, 0, 1, 1] as Cell['box'] }), // prettier-ignore
          ...words.map(w => inkCell(th, w, { group: 'words', label: w })),
          inkCell(th, words[0], { group: 'skel', label: `${words[0]} (skeleton)`, skel: true }),
        ],
      });
    const svg = sheet([row(base.roundel, 'current\nroundel pen'), row(mine.roundel, 'candidate\nroundel pen'), row(mine.line, 'candidate\nline pen')], { cell: [360, 360], title: cand.label ?? 'candidate' }); // prettier-ignore
    writeFileSync(join(out, 'sheet.png'), toPNG(svg, Math.min(3200, 190 + 360 * (cand.forms.length + words.length + 1) + 12))); // prettier-ignore
    writeFileSync(join(out, 'report.json'), JSON.stringify({ label: cand.label, fail, forms: report }, null, 1));
    writeFileSync(join(out, 'report.txt'), lines.join('\n') + '\n');
    console.log(lines.join('\n'));
    expect(true).toBe(true);
  },
  300_000,
);
