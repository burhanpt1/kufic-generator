// Sakan (سكنا): a carved panel for the sitting room. The flat's moodboard puts a square Kufic panel in oak on the wall
// between the shelves and the block-printed blind; this is that panel, with words. An-Nahl 16:80, "God has made your
// homes a place of rest for you", the verse the sitting room already carries in "Houses of rest", runs twice round a
// square spiral, and stands once more as a seal at its heart. Square Kufic is drawn on a grid, so it carves cleanly:
// raised letters on a sunk ground, inside a raised frame. `npm run sakan` writes the drawing, the laser and CNC files,
// the relief map and an STL to docs/showpiece/sakan.
import { resolve } from '../compose';
import type { Placed } from '../compose/placed';
import { laserSVG, plotterSVG, reliefSVG } from '../fabricate';
import type { Composition, Palette } from '../model/schema';
import { DEFAULT_STYLE } from '../model/style';
import { renderPlaced } from '../render/composition';
import { U } from '../render/svg';

/** An-Nahl 16:80, its opening: and God has made your homes a place of rest for you. */
export const SAKAN = 'وٱلله جعل لكم من بيوتكم سكنا';

/** The panel's finishes, after the moodboard: pale oak throughout, or oak letters standing on a muted olive ground
 *  (the sofa's colour), or on deep indigo (the cushions'). */
export const FINISHES: Record<'oak' | 'olive' | 'indigo', Palette> = {
  oak: { ink: '#C99A5B', ink2: '#B88A4E', paper: '#A87C47', mark: '#C99A5B' },
  olive: { ink: '#C99A5B', ink2: '#B88A4E', paper: '#5B6347', mark: '#C99A5B' },
  indigo: { ink: '#C99A5B', ink2: '#B88A4E', paper: '#283B57', mark: '#C99A5B' },
};
export type Finish = keyof typeof FINISHES;

/** The panel's width in millimetres: about the width of the placeholder on the moodboard's wall, a little over a
 *  quarter of the sofa's. */
export const SAKAN_MM = 500;
/** The raised frame round the carving, as a share of the panel's width. */
export const FRAME = 0.045;

/** The panel: a square, one fine raised frame, and the verse as a square Kufic spiral (two turns) with its seal at the
 *  centre. Letters on a grid carve as pockets and islands with no curves to chase. */
export function sakanComposition(finish: Finish = 'oak'): Composition {
  const style = structuredClone(DEFAULT_STYLE);
  style.palette = { ...FINISHES[finish] };
  style.colouring = 'solid';
  // square cells, square ends: the grid as it is, for the router
  style.stroke = { ...style.stroke, kind: 'blocks', weight: 1, softness: 0, banded: false };
  style.terminals = { kind: 'none', reach: 'tails' };
  return {
    version: 1,
    seed: 1680,
    canvas: { shape: 'square', margin: 1 },
    style,
    texts: { t: { text: SAKAN, repeat: 'fill', wordGap: 2 } },
    root: {
      type: 'frame',
      child: {
        type: 'region',
        outline: { kind: 'polygon', sides: 4 },
        size: 60,
        borders: [],
        features: { tips: 'none', corners: 'none' },
        fill: { type: 'monogram', text: 't', method: 'spiral', params: { spiralRings: 2, core: 'seal', fill: 1.25 } },
      },
    },
  };
}

export interface SakanFiles {
  placed: Placed;
  /** The design in its finish. */
  svg: string;
  /** Laser or CNC (cut the outline, engrave the letters, score the frame), at SAKAN_MM. */
  laser: string;
  /** A pen plotter's drawing at SAKAN_MM, for marking out by hand. */
  plotter: string;
  /** Relief depth map (white high): letters raised, the frame a step below them, the ground sunk. */
  relief: string;
}

/** A square band round the panel's edge (outline to FRAME inward), in the drawing's units, as SVG path data. */
function frameD(placed: Placed): string {
  const [ox, oy] = placed.canvas.origin,
    P = placed.meta.outline.map(([x, y]) => [(ox + x) * U, (oy + y) * U]),
    xs = P.map(p => p[0]),
    ys = P.map(p => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    t = (x1 - x0) * FRAME,
    r = (a: number, b: number, c: number, d: number) => `M${a} ${b}H${c}V${d}H${a}Z`;
  return r(x0, y0, x1, y1) + r(x0 + t, y1 - t, x1 - t, y0 + t);
}
const addFrame = (svg: string, d: string, fill: string) =>
  svg.replace(/<\/svg>\s*$/, `<path fill-rule="evenodd" fill="${fill}" d="${d}"/></svg>`);

export function sakanFiles(finish: Finish = 'oak'): SakanFiles {
  const placed = resolve(sakanComposition(finish)),
    frame = frameD(placed);
  return {
    placed,
    svg: addFrame(renderPlaced(placed, { idPrefix: 'sk' }), frame, FINISHES[finish].ink2),
    laser: laserSVG(placed, { widthMM: SAKAN_MM }),
    plotter: plotterSVG(placed, { widthMM: SAKAN_MM, patterns: false }),
    // the frame flush with the letters, so the panel reads as one board carved down
    relief: addFrame(reliefSVG(placed, { levels: { ground: 0.2, letters: 1 } }), frame, '#ffffff'),
  };
}
