// Sakan (src/showpiece/sakan): the carved panel for the sitting room. `npm run sakan` writes the drawing in each finish,
// the laser and plotter files, the relief map and an STL to docs/showpiece/sakan.
import { describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { cropToObject, heightmapFromPixels, heightmapToMesh, meshStats, meshToSTL } from '../src/fabricate/mesh';
import { loadKernels } from '../src/kernels';
import { isValidComposition } from '../src/model/schema';
import { DEFAULT_STYLE } from '../src/model/style';
import { kufi } from '../src/script/kufi';
import type { Shaped } from '../src/types';
import { FINISHES, FRAME, SAKAN, SAKAN_MM, sakanComposition, sakanFiles } from '../src/showpiece/sakan';
import type { Finish } from '../src/showpiece/sakan';
import { toPNG } from '../scripts/raster.mjs';

await loadKernels();

const OUT = 'docs/showpiece/sakan';
const files = sakanFiles('oak');
const grid = files.placed.items.find(i => i.type === 'grid') as Extract<
  (typeof files.placed.items)[number],
  { type: 'grid' }
>;

describe('Sakan', () => {
  it('writes An-Nahl 16:80 with nothing left out', () => {
    expect((kufi.shape(SAKAN, DEFAULT_STYLE.letter) as Shaped).unsupported).toEqual([]);
    for (const f of Object.keys(FINISHES) as Finish[]) expect(isValidComposition(sakanComposition(f))).toBe(true);
    expect(files.placed.meta.warnings).toEqual([]);
    expect(files.placed.meta.fill).toMatchObject({ type: 'monogram', ok: true });
  });
  it('fills the panel inside its frame, as a carving does, rather than floating in it', () => {
    const side = grid.grid.w * grid.cell,
      inner = Math.max(...files.placed.meta.outline.map(p => p[0])) * 2;
    expect(grid.grid.w).toBe(grid.grid.h);
    expect(side / inner).toBeGreaterThan(0.85);
    // and stays clear of the frame
    expect(side / inner).toBeLessThan(1 - 2 * FRAME);
  });
  it('makes files to cut, carve and print, at the panel’s size', async () => {
    expect(files.laser).toMatch(new RegExp(`width="${SAKAN_MM}mm"`));
    for (const l of ['cut-outline', 'engrave-letters']) expect(files.laser).toContain(`inkscape:label="${l}"`);
    expect(files.plotter).toMatch(/<g id="pen-letter"/);
    // the relief: greys only; the letters and the frame at the top, the ground sunk below them, the floor outside
    const greys = [...files.relief.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/g)].map(m => m[1]);
    for (const c of greys) expect(c.slice(1, 3) === c.slice(3, 5) && c.slice(3, 5) === c.slice(5, 7), c).toBe(true);
    const png = PNG.sync.read(await toPNG(files.relief, 600)),
      at = (x: number, y: number) => png.data[(Math.round(y) * png.width + Math.round(x)) * 4];
    expect(at(png.width * 0.02 + 6, png.height / 2)).toBeGreaterThan(240); // frame
    // inside the frame most of the board is the sunk ground, the letters standing out of it
    let low = 0,
      all = 0;
    for (let y = png.height * 0.1; y < png.height * 0.9; y += 3)
      for (let x = png.width * 0.1; x < png.width * 0.9; x += 3, all++) if (at(x, y) < 80) low++;
    expect(low / all).toBeGreaterThan(0.6);
    expect(low / all).toBeLessThan(0.92);
    let hi = 0;
    for (let i = 0; i < png.data.length; i += 4) hi = Math.max(hi, png.data[i]);
    expect(hi).toBe(255);
  });
  it('makes a solid to carve or print', async () => {
    const hm = heightmapFromPixels(cropToObject(PNG.sync.read(await toPNG(files.relief, 512))), { cutBelow: 0.05 }),
      mesh = heightmapToMesh(hm, { widthMM: SAKAN_MM, baseMM: 12, reliefMM: 6, resolution: 512 }),
      st = meshStats(mesh);
    expect(Math.abs(st.max[0] - st.min[0] - SAKAN_MM)).toBeLessThan(SAKAN_MM * 0.02);
    expect(st.max[2]).toBeCloseTo(18, 0);
    if (process.env.SAKAN) {
      mkdirSync(OUT, { recursive: true });
      for (const f of Object.keys(FINISHES) as Finish[]) writeFileSync(`${OUT}/sakan-${f}.svg`, sakanFiles(f).svg);
      writeFileSync(`${OUT}/sakan-laser.svg`, files.laser);
      writeFileSync(`${OUT}/sakan-plotter.svg`, files.plotter);
      writeFileSync(`${OUT}/sakan-relief.svg`, files.relief);
      writeFileSync(`${OUT}/sakan-relief.png`, await toPNG(files.relief, 2048));
      const big = heightmapFromPixels(cropToObject(PNG.sync.read(await toPNG(files.relief, 1024))), { cutBelow: 0.05 });
      writeFileSync(
        `${OUT}/sakan.stl`,
        meshToSTL(heightmapToMesh(big, { widthMM: SAKAN_MM, baseMM: 12, reliefMM: 6, resolution: 1024 }), 'sakan'),
      );
    }
  }, 120000);
});
