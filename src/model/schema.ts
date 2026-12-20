// The composition model (COMPOSITION_ENGINE.md §3.2), version 1: a serialisable tree of regions, borders, fillers
// and features. Types are written out for readability; the zod schemas below validate untrusted JSON (links,
// saved files, mutated genomes) against them.
import { z } from 'zod';
import type { Outline } from '../geometry/outlines';
import { MONO_LIMITS, clampMonoParams } from '../monogram/params';
import type { MonoLimit } from '../monogram/params';
import type { LetterStyle } from '../script/types';

export type { Outline };
export type Seed = number;

export interface Palette {
  ink: string;
  ink2: string;
  paper: string;
  mark: string;
}
/** Thuluth's pen (ignored by Kufi): a calibrated preset, optionally adjusted. Kufi's letter, stroke and terminals
 *  groups do not apply to thuluth, except letter.marks ('all' shows the vowels). */
export interface ThuluthPen {
  /** line: a written line; band: an inscription band; tile: glazed tile (2.5:1 contrast); roundel: painted jali (6:1). */
  preset: 'line' | 'band' | 'tile' | 'roundel';
  /** Nib width (pen units) and angle (degrees). */
  nib?: number;
  angle?: number;
  /** Size of the letter bodies against the stems. */
  body?: number;
  /** Thinnest stroke, as a share of the nib. */
  floor?: number;
  /** Baseline between two joined loop letters (body units). */
  loopGap?: number;
  heh?: 'round' | 'almond' | 'eye';
  /** Ink spacing on lines, rings and bands (ThuluthStyle.pieceGap, wordSpace), in nibs: the clear space between the
   *  unjoined pieces of a word (about 0.45), and between words (about 1.5). Unset, each stays as the letters' boxes
   *  set it. */
  pieceGap?: number;
  wordSpace?: number;
}
export type ScriptId = 'kufi' | 'thuluth';
export interface Style {
  script: ScriptId;
  /** Thuluth only. */
  pen?: ThuluthPen;
  letter: LetterStyle;
  stroke: {
    kind: 'blocks' | 'curved' | 'pen';
    corner: number;
    weight: number;
    softness: number;
    banded: boolean;
    /** Curved strokes: verticals thinner than horizontals by up to half (0 = even width, the default). */
    contrast?: number;
    /** Curved strokes: free stem ends thin toward their tips (0 = none, the default). */
    taper?: number;
  };
  terminals: {
    kind: 'none' | 'notch' | 'bevel' | 'leaf' | 'palmette';
    reach: 'tall' | 'tails' | 'all';
    /** Curved strokes: leaves sprouting from long free stems, where there is room beside them. */
    flourish?: 'none' | 'sprouts';
  };
  palette: Palette;
  colouring: 'solid' | 'byRing' | 'byRepeat' | 'radial';
  /** Abjad conventions: ة counts 5 or 400; Eastern (mashriqi) or Western (maghribi) values. */
  abjad: { taMarbuta: 5 | 400; system: 'mashriqi' | 'maghribi' };
}
/** A partial style: any top-level group, itself partial. */
export type StyleOverride = { [K in keyof Style]?: Style[K] extends object ? Partial<Style[K]> : Style[K] };

export interface TextSlot {
  /** Line breaks give one ring per line in a multi-ring border stack. */
  text: string;
  /** 'fill' = whole repeats to fill; 'once' = exactly one pass. */
  repeat: 'fill' | 'once';
  wordGap: number;
}

export type SeparatorKind = 'none' | 'lines' | 'pearls' | 'chevron' | 'braid';
export interface Separator {
  kind: SeparatorKind;
  /** Width in cells. */
  width: number;
}
export interface PatternSpec {
  /** mg8, mg10, mg12: quasi-periodic rhomb tilings (de Bruijn multigrids) with 8-, 10- and 12-fold symmetry. */
  tiling: 'square' | '488' | 'hex' | '31212' | 'mg8' | 'mg10' | 'mg12';
  /** Contact angle in degrees. */
  angle: number;
  /** Tile edge in cells. */
  scale: number;
}
/** Iznik tilework (the thuluth lab's dressing of a multigrid): cobalt vines, saz leaves and hatayi flowers on a
 *  quasi-periodic rhomb tiling with fold-fold symmetry; scale = rhomb edge in cells. */
export interface IznikSpec {
  fold: 8 | 10 | 12;
  scale: number;
  /** Square ceramic joints drawn over the field. */
  seams?: boolean;
}
export interface Ground {
  kind: 'plain' | 'tint' | 'vine' | 'pattern' | 'iznik';
  pattern?: PatternSpec;
  iznik?: IznikSpec;
}

export interface TextBorder {
  type: 'textBorder';
  /** Text slot name. */
  text: string;
  /** Letter scale; 'auto' = tuned with the repeat count so the text fits whole. */
  scale?: 'auto' | number;
  /** Inner rings smaller: target scale = (ring size / outer size)^taper. */
  taper?: number;
  separator?: Separator;
  /** A gap in cells where a closed ring's text starts and ends, for a text read once (a verse) rather than a band
   *  that repeats; centred where the ring starts. Default: none (the text closes up on itself). */
  seam?: number;
  ground?: Ground;
  /** Plaited tall stems (needs ascenders of 9 or more). */
  plait?: boolean;
  /** The side the text starts on (default: the bottom). A verse read once starts where the eye does; with a top
   *  edge that is the top, and the reading goes on clockwise from there. */
  start?: BorderSide;
  /** A mark between one repeat of the text and the next, where they meet along a side. */
  repeatMark?: 'diamond' | 'star';
  /** Openings in the band (a door, a window): the text breaks round each, at a word. `at` is a point on or near
   *  the outline, in the outline's own coordinates (a poly's points as given; otherwise the unit outline); `width`
   *  is in cells. */
  openings?: BandOpening[];
  /** At a concave corner (the inside corner of an L, the valley of a star) the two bands turn away from each other:
   *  'meet' runs the text up to the corner; 'clear' (the default) keeps it back as at a convex corner. */
  insideCorners?: 'clear' | 'meet';
}
export type BorderSide = 'bottom' | 'left' | 'top' | 'right';
export interface BandOpening {
  at: [number, number];
  width: number;
}
export interface OrnamentBorder {
  type: 'ornamentBorder';
  ornament: 'lines' | 'pearls' | 'chevron' | 'braid';
  width: number;
}
export type BorderNode = TextBorder | OrnamentBorder;

export type MonogramMethod =
  'mirror' | 'below' | 'quad' | 'pair' | 'pinwheel' | 'pinwheelIn' | 'block' | 'spiral' | 'tughra' | 'seal';
export type FillerNode =
  | {
      type: 'lines';
      text: string;
      lineGap: number;
      /** Reserved: validated and kept, but the lines filler does not read it (nor did the lab's). */
      minWords?: number;
      /** Variable line height, 0–1: lines shrink where the region narrows (0 = one letter size throughout). */
      vary?: number;
      plait?: boolean;
    }
  | {
      type: 'maze';
      text: string;
      corridors: number;
      wall: boolean;
      seed?: number;
      /** Interlaced: ribbons that cross over and under on a lattice instead of one corridor. */
      interlace?: boolean;
      plait?: boolean;
    }
  /** Lines along streamlines that follow the outline near its edge; strength 0 = level lines, 1 = hug the edge. */
  | { type: 'flow'; text: string; lineGap: number; strength?: number }
  | { type: 'monogram'; text: string; method: MonogramMethod; params: Record<string, number | string | boolean> }
  | { type: 'abjad'; text: string }
  /** Text along the interlaced strands of a star pattern (lab port §4). */
  | { type: 'strapwork'; text: string; tiling: 'square' | '488' | 'hex' | '31212' }
  /** Horizontal and vertical text straps woven in a checkerboard (lab port §7). */
  | { type: 'lattice'; text: string }
  /** A star pattern; with text, its lines are written in the text (the stars outlined in words). */
  | { type: 'pattern'; pattern: PatternSpec; text?: string }
  /** Iznik tilework over the whole space. */
  | { type: 'iznik'; iznik: IznikSpec }
  | { type: 'rings' }
  | { type: 'vine' }
  | { type: 'solid' }
  | {
      type: 'region';
      node: RegionNode;
      /** What lies under and round the nested region, over the whole space: a star field with a medallion in its
       *  middle. Words of a pattern written in text are left out where the region covers them. */
      ground?: GroundFiller;
      /** The share of the space the nested region takes (0–1; default: all it can). */
      share?: number;
    }
  /** A thuluth roundel or cartouche: the text arranged to fill an oval, its marks solved, on a gilded field. */
  | {
      type: 'roundel';
      text: string;
      recipe?: RoundelRecipe;
      frame?: boolean;
      colours?: RoundelColours;
      /** Iznik tiles over the space round the cartouche (it sits on them, as on a tile panel). */
      ground?: IznikSpec;
      /** Iznik tiles under the letters, inside the field, washed with the field colour (0–1, default 0.5) so the
       *  letters read; the letters then get a halo in the field colour. */
      fieldTiles?: IznikSpec & { wash?: number };
      /** The rim: a band with a fine inner line (double, the default) or the band alone (single). */
      rim?: 'single' | 'double';
    };

/** How a roundel is made (the thuluth lab's layout recipes): composer options, a pinned layout, hand adjustments. */
export interface RoundelRecipe {
  /** Composer: stems may cross horizontals; words lift onto shelves and into great bowls; kerning; the field's
   *  proportion and fill; an emphasised letter; the reading-order rules. */
  elongate?: boolean;
  cross?: boolean;
  merge?: boolean;
  cradle?: boolean;
  kern?: boolean;
  /** The piece after a ra, zay, waw (or ya) nested in the curve of its tail. */
  nest?: boolean;
  /** The search may stack a piece of a word above the one before it, so words rise in layers. */
  stack?: boolean;
  /** Stack the joins masters stack (learned from 70 Calliar thuluth compositions: before ra, zay, dal, hah, mim, final
   *  nun, waw, final ya), pulled by how often they do; off, only before hah and mim. */
  learnedStack?: boolean;
  /** Hairline piercing for a single text: each group drawn in reading order, edged in the field's colour this wide
   *  (pen units), so where one letter passes through another a fine gap shows which is on top. */
  hairline?: number;
  /** Towers: three stacked joins in one letter group, on long connected runs (محمد, الحمد, العالمين). */
  towers?: boolean;
  /** How strongly towers are pulled for, against single stacks (1; the lab saw them win only when pulled hard). */
  towerPull?: number;
  /** Girift: how much a stem crossing a horizontal is sought (0.04 is safe, 0.12 collapses into one knot). */
  girift?: number;
  /** Groups written only with a stacked join where they have one (e.g. 'شمير': the shin above the mim). */
  stackAt?: string[];
  /** Tall stems rise into the empty space above them, up to the oval. */
  rise?: { margin?: number; most?: number; oval?: number };
  /** Tails with the rest of their word nested in them drawn out level beneath it, like a tughra's arms; `across`: a
   *  word's last tail runs on under the next word; `free`: a word's last tail is drawn out even with nothing in it;
   *  `sag`: a level tail dips at its middle, so it swoops; `head`: a joined letter whose tail runs under the next word
   *  rises into its tooth first; `dotAt`: its dots along the run (0 the middle). */
  tails?: {
    letters?: string;
    gap?: number;
    reach?: number;
    follow?: 'bowl' | 'level';
    across?: boolean;
    free?: number;
    sag?: number;
    head?: boolean;
    dotAt?: number;
  };
  /** Words that must sit on a shelf of a group of another word (an elongation by the letter it leads into, or with
   *  `tail` over that group's final tail, drawn out beneath it). */
  seat?: { word: number; on: number; at?: number; tail?: boolean }[];
  /** The lengths elongated joins are tried at (default 6, 9, 13). */
  kashLengths?: number[];
  noRise?: boolean;
  ceiling?: boolean;
  topFirst?: boolean;
  fillTarget?: number;
  oval?: number;
  emph?: string;
  tries?: number;
  iters?: number;
  seed?: number;
  /** A recorded arrangement: each group's variant and each word's place. */
  fixed?: { lv: number[]; wp: { x: number; y: number }[]; up?: number[] };
  /** Great gestures: the returning ya (width, depth), the Husayn nun, the long-headed hah. */
  great?: { ya?: boolean; yaWide?: number; yaDeep?: number; nun?: boolean; hah?: boolean };
  tweaks?: {
    at: string;
    scale?: number;
    tint?: string;
    under?: { group: number; gap?: number; dx?: number };
    /** Moved by (dx, dy) pen units after it is placed. */
    move?: [number, number];
  }[];
  /** Redraw a great final bowl along the frame; dotAt places its dots along it (share of the left half, negative to
   *  the right; by default the middle, or the nearest place clear of other dots). */
  bowl?: {
    clear?: number;
    side?: number;
    tailUp?: number;
    lead?: number;
    autoOval?: boolean;
    dotAt?: number;
    free?: boolean;
  };
  /** Marks: how far a vowel may sit from its letter; ornaments in the gaps and their density. */
  markReach?: number;
  ornaments?: boolean;
  density?: number;
  ornStyle?: 'plume' | 'trefoil';
  /** A reading path for the words, read from the top: a named path (line, diagonal, zigzag, bolt, cup, rows2, rows3,
   *  stag2, stag3, calliar1–4, calliar6) or polylines in field coordinates (−1…1, y up), one per stroke. */
  path?: string | [number, number][][];
  /** A shaped field (Derman's classical fields): the letters fill its outline, its lanes are its chords, marks and
   *  ornaments stay inside it, and a pointed field gets a finial. */
  field?: 'pear' | 'drop' | 'tulip' | 'mihrab' | 'hull';
  /** Fitted lanes (best for many words): level by default (deg 180), their number and spacing fitted to the text. */
  lanes?: { deg?: number; n?: number; bandFrac?: number };
  /** On a path: its length as a share of the text's width, and how far a word may stray from its target. */
  pathFill?: number;
  pathTol?: number;
  /** On a path, the reading rules (across, then downward); on by default. */
  readRule?: boolean;
  /** Ruled composition (the constrained mode): words exactly on ruled lines, in order, each line packed tight and
   *  justified to its chord; the search fills that structure. Replaces path and lanes. */
  ruled?: boolean | { lines?: number; anchors?: boolean; maxGap?: number; justify?: number; rhythm?: number; axis?: number }; // prettier-ignore
  /** Compose with this many seeds and keep the one the taste fitted to the owner's ratings likes best; later seeds
   *  also sample the options left open, unless vary is false. */
  choose?: number;
  vary?: boolean;
  /** How many of the composer's best layouts are finished and judged as drawn (3; 6 with a great bowl). */
  judge?: number;
  /** Mirrored (müsennâ): the text set against a vertical axis and mirrored, the halves combined into one design (a
   *  narrow stroke on the axis shared unless shareStrokes is false). Best when a tall stroke can be shared (علي, with
   *  great.ya); never for a text holding الله. */
  mirror?: boolean | { shareStrokes?: boolean };
  /** The rules for the marks from the Arabic sources (on by default): each fatha as long as its space allows (short,
   *  medium, or long with the main pen), and with ornaments a clarifying letter under each of ح س ص ط ع ك م. false
   *  restores the short fatha, no long fatha, and only the small ح and س. */
  fathaRule?: boolean;
  longFatha?: boolean;
  allSigns?: boolean;
  /** Marks, second generation: a clearance every mark keeps from letters and other marks (pen units); the density of
   *  marks from Râkım's sparse (0) to Sâmi's dense (1); the long fatha only where it spans a gap. */
  clearance?: number;
  markDensity?: number;
  fathaGap?: boolean;
  /** Ornaments only in pockets among the letters (true); false: in the largest gaps anywhere, as the lab placed them. */
  pockets?: boolean;
  /** A short companion text set smaller among the words (a date, a second name), and its scale (0.42). It is written
   *  here, not in a text slot: it belongs to this one roundel. */
  companion?: string;
  companionScale?: number;
  /** Kerning: how much the pieces of a broken word may touch as they slide together (pixels of overlap, 3). */
  kernTouch?: number;
  /** Stacked joins: how strongly they are preferred (1.6; 0 for none); with learnedStack, how often masters must stack
   *  a join for it to be offered (0.2 of the time), and whether a final bowl (ى ي ن) may be stacked under the letter
   *  before it. */
  stackPull?: number;
  stackMin?: number;
  stackBowls?: boolean;
  /** The stretch levels a group may be written at (pen units of kashida at each join; 0, 2, 4 and 7). */
  levels?: number[];
  /** The room kept round each group so groups do not touch (pixels of the composer's raster, 1). */
  margin?: number;
  /** On a path or lanes: how much a word pays for straying past pathTol (0.6). The reading rules' weights: a later
   *  word level with an earlier one lying to its right (1.5), a later word climbing more than orderSlack pen units (1)
   *  above the one before (3). */
  pathW?: number;
  readW?: number;
  orderFirm?: number;
  orderSlack?: number;
  /** The clear space kept between words that follow each other on a line (pen units, ink edge to ink edge; the
   *  roundel pen's nib is 1.6): without it words may touch, and a line reads as one run of letters. */
  wordGap?: number;
  /** The clear space set between the pieces of a word broken by a non-joining letter (pen units, ink edge to ink
   *  edge): each slides in after the one before until that much is left, over a tail and under a head, so a word
   *  holds together. Without it the pieces are kerned on the composer's raster, and may touch or stand a word's
   *  space apart. */
  innerGap?: number;
}
export interface RoundelColours {
  field?: string;
  letters?: string;
  /** The gilding's highlight across letters and rim (#f0d07a, gold); the letter colour itself for flat white. */
  sheen?: string;
  rim?: string;
  line?: string;
  counters?: string;
  /** Two names and a conjunction: the first name's letters in one colour with its eyes in the second's, the second
   *  name the other way round, and the conjunction (the tinted tweak, or a waw opening a word) in the accent. With
   *  eyes, every letter's eyes take that colour instead (no inversion). */
  pair?: { first: string; second: string; accent: string; eyes?: string };
}

export interface FeatureSet {
  tips?: 'finial' | 'diamond' | 'none';
  corners?: 'diamond' | 'star' | 'none';
}

export interface RegionNode {
  type: 'region';
  outline: Outline;
  /** Outline scale in cells; 'auto' = solved from the outermost text border. */
  size?: 'auto' | number;
  /** Enlarges an auto size (an evolvable parameter). */
  spread?: number;
  /** Outermost first. */
  borders: BorderNode[];
  fill?: FillerNode;
  features?: FeatureSet;
  style?: StyleOverride;
}

/** The fills that can lie under a nested region. */
export type GroundFiller = Extract<FillerNode, { type: 'pattern' | 'iznik' | 'vine' | 'solid' | 'rings' }>;

export type SpandrelNode = FillerNode | { type: 'stars' };
export interface FrameNode {
  type: 'frame';
  spandrels?: SpandrelNode;
  child: RegionNode;
  style?: StyleOverride;
}

export interface Composition {
  version: 1;
  seed: Seed;
  canvas: { shape: 'square' | 'portrait' | 'landscape'; margin: number };
  style: Style;
  texts: Record<string, TextSlot>;
  root: FrameNode;
}

// ---------- zod ----------
const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const letter = z.object({
  ascenders: z.union([z.literal(7), z.literal(9), z.literal(11), z.literal(13), z.literal(15)]),
  ra: z.enum(['desc', 'short', 'hook']),
  ayn: z.enum(['open', 'cup']),
  lamAlif: z.enum(['plain', 'knot']),
  meem: z.enum(['flat', 'drop']).optional(),
  sad: z.enum(['tall', 'short']).optional(),
  loops: z.enum(['stretch', 'rigid']).optional(),
  set: z.enum(['square', 'fatimid']).optional(),
  marks: z.enum(['off', 'dots', 'all']),
  vowels: z.enum(['modern', 'early']),
  alternates: z.boolean().optional(),
});
const stroke = z.object({
  kind: z.enum(['blocks', 'curved', 'pen']),
  corner: z.number().min(0).max(2),
  weight: z.number().min(0.1).max(1.2),
  softness: z.number().min(0).max(1),
  banded: z.boolean(),
  contrast: z.number().min(0).max(1).optional(),
  taper: z.number().min(0).max(1).optional(),
});
const terminals = z.object({
  kind: z.enum(['none', 'notch', 'bevel', 'leaf', 'palmette']),
  reach: z.enum(['tall', 'tails', 'all']),
  flourish: z.enum(['none', 'sprouts']).optional(),
});
const palette = z.object({ ink: colour, ink2: colour, paper: colour, mark: colour });
const num = z.number().finite();
/** Every option a roundel recipe takes (each has its own test: tests/roundel-recipe.test.ts). */
export const ROUNDEL_RECIPE_KEYS = (): string[] => Object.keys(roundelRecipe.shape);
const roundelRecipe = z
  .object({
    elongate: z.boolean(),
    cross: z.boolean(),
    merge: z.boolean(),
    cradle: z.boolean(),
    kern: z.boolean(),
    nest: z.boolean(),
    stack: z.boolean(),
    stackAt: z.array(z.string().min(1).max(40)).max(20),
    learnedStack: z.boolean(),
    girift: z.number().min(0).max(0.3),
    towers: z.boolean(),
    hairline: z.number().min(0.05).max(1),
    towerPull: z.number().min(0).max(5),
    rise: z
      .object({ margin: z.number().min(0).max(10), most: z.number().min(1).max(4), oval: z.number().min(1).max(3) })
      .partial(),
    tails: z
      .object({
        letters: z.string().max(8),
        gap: z.number().min(0).max(6),
        reach: z.number().min(-6).max(10),
        follow: z.enum(['bowl', 'level']),
        across: z.boolean(),
        free: z.number().min(0).max(30),
        sag: z.number().min(0).max(8),
        head: z.boolean(),
        dotAt: z.number().min(-1).max(1),
      })
      .partial(),
    seat: z
      .array(
        z.object({
          word: z.number().int().min(0),
          on: z.number().int().min(0),
          at: z.number().int().min(0).optional(),
          tail: z.boolean().optional(),
        }),
      )
      .max(10),
    kashLengths: z.array(z.number().min(1).max(40)).min(1).max(8),
    noRise: z.boolean(),
    ceiling: z.boolean(),
    topFirst: z.boolean(),
    fillTarget: z.number().min(0.1).max(0.9),
    oval: z.number().min(1).max(3),
    emph: z.string().max(4),
    tries: z.number().int().min(1).max(40),
    iters: z.number().int().min(0).max(20000),
    seed: z.number().int(),
    fixed: z.object({
      lv: z.array(z.number().int().min(0)).max(200),
      wp: z.array(z.object({ x: num, y: num })).max(100),
      up: z.array(z.number().int().min(0)).max(200).optional(),
    }),
    great: z.object({ ya: z.boolean(), yaWide: num, yaDeep: num, nun: z.boolean(), hah: z.boolean() }).partial(),
    tweaks: z
      .array(
        z.object({
          at: z.string().min(1).max(40),
          scale: z.number().min(0.2).max(2).optional(),
          tint: colour.optional(),
          under: z.object({ group: z.number().int().min(0), gap: num.optional(), dx: num.optional() }).optional(),
          move: z.tuple([z.number().min(-40).max(40), z.number().min(-40).max(40)]).optional(),
        }),
      )
      .max(20),
    bowl: z
      .object({
        clear: num,
        side: num,
        tailUp: num,
        lead: num,
        autoOval: z.boolean(),
        dotAt: z.number().min(-1).max(1),
        free: z.boolean(),
      })
      .partial(),
    markReach: z.number().min(0.5).max(6),
    ornaments: z.boolean(),
    density: z.number().min(0).max(1),
    ornStyle: z.enum(['plume', 'trefoil']),
    path: z.union([
      z.string().max(20),
      z
        .array(
          z
            .array(z.tuple([z.number().min(-2).max(2), z.number().min(-2).max(2)]))
            .min(2)
            .max(40),
        )
        .min(1)
        .max(8),
    ]),
    field: z.enum(['pear', 'drop', 'tulip', 'mihrab', 'hull']),
    lanes: z
      .object({
        deg: z.number().min(0).max(360),
        n: z.number().int().min(1).max(6),
        bandFrac: z.number().min(0.2).max(2),
      })
      .partial(),
    pathFill: z.number().min(0.2).max(1.5),
    pathTol: z.number().min(0).max(10),
    readRule: z.boolean(),
    ruled: z.union([
      z.boolean(),
      z
        .object({
          lines: z.number().int().min(1).max(8),
          anchors: z.boolean(),
          maxGap: z.number().min(0).max(10),
          justify: z.number().min(0).max(50),
          rhythm: z.number().min(0).max(20),
          axis: z.number().min(0).max(20),
        })
        .partial(),
    ]),
    choose: z.number().int().min(1).max(12),
    vary: z.boolean(),
    judge: z.number().int().min(1).max(12),
    mirror: z.union([z.boolean(), z.object({ shareStrokes: z.boolean() }).partial()]),
    fathaRule: z.boolean(),
    longFatha: z.boolean(),
    allSigns: z.boolean(),
    clearance: z.number().min(0).max(3),
    markDensity: z.number().min(0).max(1),
    fathaGap: z.boolean(),
    pockets: z.boolean(),
    // the composer's finer options. Each bound keeps the composer's work within a small multiple of its defaults:
    // none is a loop bound except levels (a set of variants per level) and margin (a square of pixels per ink pixel)
    companion: z.string().max(60),
    companionScale: z.number().min(0.2).max(1),
    kernTouch: z.number().min(0).max(20),
    stackPull: z.number().min(0).max(5),
    // below 0.05 every join of a long word could be stacked, and the variants grow with the square of the joins
    stackMin: z.number().min(0.05).max(1),
    stackBowls: z.boolean(),
    // up to the longest elongation the composer itself draws (13)
    levels: z.array(z.number().min(0).max(13)).min(1).max(6),
    margin: z.number().int().min(1).max(4),
    pathW: z.number().min(0).max(10),
    readW: z.number().min(0).max(10),
    orderFirm: z.number().min(0).max(20),
    orderSlack: z.number().min(0).max(10),
    // (the distance fields it is measured on grow with its square)
    wordGap: z.number().min(0).max(6),
    innerGap: z.number().min(0).max(3),
  })
  .partial();
const abjadOpts = z.object({
  taMarbuta: z.union([z.literal(5), z.literal(400)]),
  system: z.enum(['mashriqi', 'maghribi']),
});
const pen = z.object({
  preset: z.enum(['line', 'band', 'tile', 'roundel']),
  nib: z.number().min(0.3).max(4).optional(),
  angle: z.number().min(0).max(90).optional(),
  body: z.number().min(0.8).max(2).optional(),
  floor: z.number().min(0).max(0.8).optional(),
  loopGap: z.number().min(0).max(4).optional(),
  heh: z.enum(['round', 'almond', 'eye']).optional(),
  pieceGap: z.number().min(0).max(3).optional(),
  wordSpace: z.number().min(0).max(6).optional(),
});
const script = z.enum(['kufi', 'thuluth']);
export const StyleSchema = z.object({
  script,
  pen: pen.optional(),
  letter,
  stroke,
  terminals,
  palette,
  colouring: z.enum(['solid', 'byRing', 'byRepeat', 'radial']),
  abjad: abjadOpts,
});
const StyleOverrideSchema = z
  .object({
    script,
    pen: pen.partial(),
    letter: letter.partial(),
    stroke: stroke.partial(),
    terminals: terminals.partial(),
    palette: palette.partial(),
    colouring: z.enum(['solid', 'byRing', 'byRepeat', 'radial']),
    abjad: abjadOpts.partial(),
  })
  .partial();

const point = z.tuple([z.number(), z.number()]);
/** A polygon's rotation in degrees: ten turns either way (beyond about 1e17 the corners' angles round to one point). */
const MAX_ROTATION = 3600;
export const OutlineSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('circle') }),
  z.object({
    kind: z.literal('polygon'),
    sides: z.number().int().min(3).max(24),
    rotation: z.number().min(-MAX_ROTATION).max(MAX_ROTATION).optional(),
  }),
  z.object({ kind: z.literal('star'), points: z.number().int().min(3).max(24), depth: z.number().min(0.2).max(0.95) }),
  z.object({ kind: z.literal('preset'), name: z.enum(['teardrop', 'heart', 'mihrab']) }),
  z.object({ kind: z.literal('svg'), path: z.string().min(1).max(200_000) }),
  z.object({ kind: z.literal('poly'), points: z.array(point).min(3).max(20_000) }),
]);
const separator = z.object({
  kind: z.enum(['none', 'lines', 'pearls', 'chevron', 'braid']),
  width: z.number().min(0).max(12),
});
const pattern = z.object({
  tiling: z.enum(['square', '488', 'hex', '31212', 'mg8', 'mg10', 'mg12']),
  angle: z.number().min(10).max(85),
  scale: z.number().min(1).max(30),
});
const iznik = z.object({
  fold: z.union([z.literal(8), z.literal(10), z.literal(12)]),
  scale: z.number().min(1).max(30),
  seams: z.boolean().optional(),
});
const ground = z.object({
  kind: z.enum(['plain', 'tint', 'vine', 'pattern', 'iznik']),
  pattern: pattern.optional(),
  iznik: iznik.optional(),
});
const slotName = z.string().min(1).max(64);
const border = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('textBorder'),
    text: slotName,
    scale: z.union([z.literal('auto'), z.number().min(0.2).max(3)]).optional(),
    taper: z.number().min(0).max(2).optional(),
    separator: separator.optional(),
    seam: z.number().min(0).max(60).optional(),
    ground: ground.optional(),
    plait: z.boolean().optional(),
    start: z.enum(['bottom', 'left', 'top', 'right']).optional(),
    repeatMark: z.enum(['diamond', 'star']).optional(),
    openings: z
      .array(z.object({ at: z.tuple([z.number().finite(), z.number().finite()]), width: z.number().min(1).max(400) }))
      .max(24)
      .optional(),
    insideCorners: z.enum(['clear', 'meet']).optional(),
  }),
  z.object({
    type: z.literal('ornamentBorder'),
    ornament: z.enum(['lines', 'pearls', 'chevron', 'braid']),
    width: z.number().min(0.5).max(12),
  }),
]);
const features = z.object({
  tips: z.enum(['finial', 'diamond', 'none']).optional(),
  corners: z.enum(['diamond', 'star', 'none']).optional(),
});
/** A monogram's parameters, each within its range (monogram/params.ts); unknown keys are dropped. */
const monoParam = (l: MonoLimit) =>
  l.kind === 'bool'
    ? z.boolean()
    : l.kind === 'enum'
      ? z.enum(l.values as [string, ...string[]])
      : l.kind === 'seed'
        ? z.number()
        : l.kind === 'int'
          ? z.number().int().min(l.min).max(l.max)
          : z.number().min(l.min).max(l.max);
const monoParams = z.object(
  Object.fromEntries(Object.entries(MONO_LIMITS).map(([k, l]) => [k, monoParam(l).optional()])),
);

export const RegionSchema: z.ZodType<RegionNode> = z.lazy(() =>
  z.object({
    type: z.literal('region'),
    outline: OutlineSchema,
    size: z.union([z.literal('auto'), z.number().positive().max(2000)]).optional(),
    spread: z.number().min(0.5).max(8).optional(),
    borders: z.array(border).max(12),
    fill: FillerSchema.optional(),
    features: features.optional(),
    style: StyleOverrideSchema.optional(),
  }),
) as z.ZodType<RegionNode>;
export const FillerSchema: z.ZodType<FillerNode> = z.lazy(() =>
  z.discriminatedUnion('type', [
    z.object({
      type: z.literal('lines'),
      text: slotName,
      lineGap: z.number().min(0).max(6),
      minWords: z.number().int().min(1).optional(),
      vary: z.number().min(0).max(1).optional(),
      plait: z.boolean().optional(),
    }),
    z.object({
      type: z.literal('flow'),
      text: slotName,
      lineGap: z.number().min(0).max(6),
      strength: z.number().min(0).max(1).optional(),
    }),
    z.object({
      type: z.literal('maze'),
      text: slotName,
      corridors: z.number().min(0).max(1),
      wall: z.boolean(),
      seed: z.number().int().optional(),
      interlace: z.boolean().optional(),
      plait: z.boolean().optional(),
    }),
    z.object({
      type: z.literal('monogram'),
      text: slotName,
      method: z.enum([
        'mirror',
        'below',
        'quad',
        'pair',
        'pinwheel',
        'pinwheelIn',
        'block',
        'spiral',
        'tughra',
        'seal',
      ]),
      params: monoParams,
    }),
    z.object({ type: z.literal('abjad'), text: slotName }),
    z.object({ type: z.literal('strapwork'), text: slotName, tiling: z.enum(['square', '488', 'hex', '31212']) }),
    z.object({ type: z.literal('lattice'), text: slotName }),
    z.object({ type: z.literal('pattern'), pattern, text: z.string().optional() }),
    z.object({ type: z.literal('iznik'), iznik }),
    z.object({ type: z.literal('rings') }),
    z.object({ type: z.literal('vine') }),
    z.object({ type: z.literal('solid') }),
    z.object({
      type: z.literal('region'),
      node: RegionSchema,
      ground: z
        .discriminatedUnion('type', [
          z.object({ type: z.literal('pattern'), pattern, text: z.string().optional() }),
          z.object({ type: z.literal('iznik'), iznik }),
          z.object({ type: z.literal('rings') }),
          z.object({ type: z.literal('vine') }),
          z.object({ type: z.literal('solid') }),
        ])
        .optional(),
      share: z.number().min(0.1).max(1).optional(),
    }),
    z.object({
      type: z.literal('roundel'),
      text: slotName,
      recipe: roundelRecipe.optional(),
      frame: z.boolean().optional(),
      ground: iznik.optional(),
      fieldTiles: iznik.extend({ wash: z.number().min(0).max(1).optional() }).optional(),
      rim: z.enum(['single', 'double']).optional(),
      colours: z
        .object({
          field: colour,
          letters: colour,
          sheen: colour,
          rim: colour,
          line: colour,
          counters: colour,
          pair: z.object({ first: colour, second: colour, accent: colour, eyes: colour.optional() }),
        })
        .partial()
        .optional(),
    }),
  ]),
) as z.ZodType<FillerNode>;
const spandrels = z.union([FillerSchema, z.object({ type: z.literal('stars') })]);
export const CompositionSchema = z
  .object({
    version: z.literal(1),
    seed: z.number().int().min(1).max(2147483646),
    canvas: z.object({ shape: z.enum(['square', 'portrait', 'landscape']), margin: z.number().min(0).max(20) }),
    style: StyleSchema,
    texts: z.record(
      slotName,
      z.object({
        text: z.string().max(20_000),
        repeat: z.enum(['fill', 'once']),
        wordGap: z.number().int().min(1).max(6),
      }),
    ),
    root: z.object({
      type: z.literal('frame'),
      spandrels: spandrels.optional(),
      child: RegionSchema,
      style: StyleOverrideSchema.optional(),
    }),
  })
  .superRefine((c, ctx) => {
    // every text reference must name a slot
    const check = (name: string, path: (string | number)[]) => {
      if (!Object.hasOwn(c.texts, name)) ctx.addIssue({ code: 'custom', message: `unknown text slot "${name}"`, path });
    };
    const region = (r: RegionNode, path: (string | number)[]) => {
      r.borders.forEach((b, i) => b.type === 'textBorder' && check(b.text, [...path, 'borders', i, 'text']));
      if (r.fill) filler(r.fill, [...path, 'fill']);
    };
    const filler = (f: FillerNode, path: (string | number)[]) => {
      if ('text' in f && f.text !== undefined) check(f.text, [...path, 'text']);
      if (f.type === 'region') {
        region(f.node, [...path, 'node']);
        if (f.ground && 'text' in f.ground && f.ground.text !== undefined)
          check(f.ground.text, [...path, 'ground', 'text']);
      }
    };
    region(c.root.child as RegionNode, ['root', 'child']);
    if (c.root.spandrels && c.root.spandrels.type !== 'stars')
      filler(c.root.spandrels as FillerNode, ['root', 'spandrels']);
  });

export class CompositionError extends Error {
  constructor(public issues: { path: string; message: string }[]) {
    super('invalid composition: ' + issues.map(i => `${i.path || '(root)'}: ${i.message}`).join('; '));
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const sameValues = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
function migrateFiller(f: unknown): unknown {
  if (!isObj(f)) return f;
  if (f.type === 'monogram' && isObj(f.params)) {
    // parameters were once free-form: out-of-range numbers are clamped, the rest dropped
    const p = clampMonoParams(f.params) as Record<string, unknown>;
    return sameValues(p, f.params) ? f : { ...f, params: p };
  }
  if (f.type === 'region') {
    const node = migrateRegion(f.node);
    return node === f.node ? f : { ...f, node };
  }
  return f;
}
function migrateRegion(r: unknown): unknown {
  if (!isObj(r)) return r;
  let out = r;
  const o = r.outline;
  // rotation was once unbounded: a whole number of turns is taken off
  if (isObj(o) && o.kind === 'polygon' && typeof o.rotation === 'number' && Math.abs(o.rotation) > MAX_ROTATION)
    out = { ...out, outline: { ...o, rotation: o.rotation % 360 } };
  const fill = migrateFiller(r.fill);
  if (fill !== r.fill) out = { ...out, fill };
  return out;
}
/**
 * Bring a saved composition (a link, a favourite, a file) up to the current model, before it is validated. Every
 * reader of stored JSON goes through here (parseComposition, readComposition), so this is the one place a change to
 * the model is bridged:
 *  - version 1 is the only version so far; a version 2 gets its upgrade from 1 here;
 *  - ranges tightened within version 1 (a monogram's parameters, a polygon's rotation) are met by bringing old values
 *    into range instead of rejecting what used to be valid.
 * The input is not changed; it is returned as it is when nothing needs doing. Anything it cannot make sense of is
 * left for the schema to reject.
 */
export function migrate(json: unknown): unknown {
  if (!isObj(json) || !isObj(json.root)) return json;
  const root = json.root,
    child = migrateRegion(root.child),
    spandrels = migrateFiller(root.spandrels);
  if (child === root.child && spandrels === root.spandrels) return json;
  const out: Record<string, unknown> = { ...root, child };
  if (spandrels !== root.spandrels) out.spandrels = spandrels;
  return { ...json, root: out };
}

/** Validate untrusted JSON as a composition, migrated first; throws a CompositionError naming what is wrong. */
export function parseComposition(json: unknown): Composition {
  const r = CompositionSchema.safeParse(migrate(json));
  if (!r.success) throw new CompositionError(r.error.issues.map(i => ({ path: i.path.join('.'), message: i.message })));
  return r.data as Composition;
}
/** The same for stored data that may simply be stale or broken: null instead of an error. */
export function readComposition(json: unknown): Composition | null {
  const r = CompositionSchema.safeParse(migrate(json));
  return r.success ? (r.data as Composition) : null;
}
/** Is this a composition as the current model has it (strict: nothing is migrated)? */
export const isValidComposition = (json: unknown) => CompositionSchema.safeParse(json).success;
