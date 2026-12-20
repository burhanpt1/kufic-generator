// Thuluth: a pen-stroke engine (prototypes/thuluth-lab, HANDOVER.md). Letters are skeletons, short lists of control
// points, drawn with a broad nib held at a fixed angle; thick and thin come from the angle alone. Units are pen units
// (the alif is 10 tall at BODY 1), y up, baseline y = 0.

/** A control point: x, y, relative width (default 1) and corner (1 breaks the curve there). */
export type SkelPt = readonly [x: number, y: number, w?: number, corner?: number];
export interface StrokeDef {
  pts: readonly SkelPt[];
  /** Nib angle for this stroke (tall stems use 38°); the line's pen angle otherwise. */
  ang?: number;
  /** Slants with the writing (style.slant). */
  lean?: boolean;
}
export interface GlyphDef {
  s: readonly StrokeDef[];
  /** Where the connection leaves on the left (x), or null if the letter does not join onwards. */
  exit: number | null;
  /** Centre of the letter's dots (x), when it differs from the default. */
  dotX?: number | null;
}
export type Source = 'hand' | 'learned' | 'master';
export interface LetterForm extends GlyphDef {
  src: Source;
}
export type Form = 'ini' | 'med' | 'fin' | 'iso';
/** The families of the lab's letter table. */
export type LabFamily =
  | 'alif' | 'lam' | 'tooth' | 'sin' | 'mim' | 'ha' | 'ra' | 'hah' | 'nun' | 'dal' | 'waw' | 'kaf' | 'ain' | 'fa' | 'qaf'
  | 'sad' | 'ta' | 'ya' | 'lamalif'; // prettier-ignore
/** And the hamza written on the line (ء), which the lab had no letter for (fixes.ts). */
export type Family = LabFamily | 'hamza';
export type LetterTable = Record<LabFamily, Partial<Record<Form, LetterForm>>>;

/** Everything the lab kept in globals, as one explicit style. */
export interface ThuluthStyle {
  /** Body scale of the non-stem letters (lab BODY): 1.25 lines, 1.35 bands, 1.45 roundels. */
  body: number;
  /** Nib width in pen units, and its angle in degrees (69° measured from the Topkapı tile bands). */
  nib: number;
  ang: number;
  /** Minimum stroke thickness as a fraction of the nib (lab NIB_FLOOR): 0.43 tile, 0.3 roundel, 0 none. */
  floor: number;
  /** Baseline between two joined loop letters, in body units (lab LOOP_GAP). */
  loopGap: number;
  /** Curve tension (lab CR_T): 0.5 is Catmull-Rom. */
  tension: number;
  /** Final heh design. */
  heh: 'round' | 'almond' | 'eye';
  /** Slant of leaning stems: a factor, or left (−0.06), right (0.14), none. */
  slant: number | 'left' | 'right' | 'none';
  /** The lab's letters exactly, without the later legibility fixes (fixes.ts), to compare with the lab. */
  labLetters?: boolean;
  /** The name of God as one ligature (unset: its letters as anywhere else): the lams shortened and joined in bowls, the
   *  heh a tall arch, the shadda on the second lam level with the alif's top; `alif` adds the small alif on the heh. */
  allah?: { alif: boolean };
  /** Great roundel gestures (lab useGreat): the Husayn bowl as final nun or a returning ya, the long-headed hah. */
  great?: { nun?: boolean; hah?: boolean; ya?: boolean; yaWide?: number; yaDeep?: number };
  /** Drafted alternative letterforms (alts.ts), for the owner to judge, and the audit's corrections, which are on
   *  unless `fixes: false`. */
  alts?: ThuluthAlts;
  /** Ink spacing on a straight line (spacing.ts). Unset, a piece of a word that follows a non-joining letter (ا د ر و
   *  and their kin) stands a fixed gap from the box of the piece before it, however far apart their inks are (a ra's
   *  tail tip is low and far left, the next letter's head high). Set, it slides along the baseline until this much
   *  clear space, in nibs, is left between its ink and the ink of every earlier piece of its word (over a tail, under
   *  a head), dots counted as ink; two tall stems facing each other (ال) keep twice as much. About 0.45. */
  pieceGap?: number;
  /** The same between words: the clear space, in nibs, between a word's ink and the ink of the words before it.
   *  Unset, words stand apart by their boxes as before. About 1.5. */
  wordSpace?: number;
}
/** Alternative drawings (alts.ts says what each one is): the stems and the name are off unless named, and with
 *  either on the pen also draws its stroke ends clean (pen.ts nibPolys). */
export interface ThuluthAlts {
  /** The head and foot of the tall stems (alif, lam, kaf, ta, lam-alif, the name of God). */
  stems?: 'a' | 'b' | 'c';
  /** How the name محمد is written, and with it initial and medial mim, medial hah and final dal. */
  muhammad?: 'a' | 'b' | 'c';
  /** Corrected drawings from the audit: all of them (true, and when unset: the owner turned them on, 14 November
   *  2026), none (false), or those named. */
  fixes?: boolean | readonly AltFix[];
  /** The letters redrawn at the roundel pen on 31 October 2026 (fixes.ts REDRAWN_FIXES): the heads of initial and
   *  medial hah drawn smaller, the mims as small loops on the line, the seen's three pointed teeth, the medial heh a
   *  quarter larger, the final heh lower, and the name of God as two straight lams with a small round heh. */
  redrawn?: boolean;
  /** Letters drafted by the swarm of 20 December 2026 (drafts.ts), by name. Unset: those the owner made the default
   *  (drafts.ts DEFAULT_DRAFTS); [] for none, the letters of before. */
  drafts?: readonly LetterDraft[];
}
/** The drafted letters (drafts.ts DRAFTS). */
export type LetterDraft =
  | 'mim-fin'
  | 'tah'
  | 'ya-returning'
  | 'heh-med-eyes'
  | 'waw-fin-neck'
  | 'fa-ini'
  | 'heh-ini'
  | 'fa-med'
  | 'mim-med'
  | 'tah-end'
  | 'hah-narrow'
  | 'fa-qaf-eye';
/** The audit's corrections, by letter and form (alts.ts ALT_FIXES). */
export type AltFix = 'kaf-med' | 'kaf-iso' | 'dal-fin' | 'qaf-end' | 'fa-qaf-room';

/** A point on a sampled stroke; rot turns the nib (a pen following a curve). */
export interface Sample {
  x: number;
  y: number;
  w: number;
  rot?: number;
}
/** A sampled stroke, ready for the nib. */
export interface Stroke {
  ang: number;
  /** Nib width override (marks and the Allah sign use a finer pen). */
  nib?: number;
  s: Sample[];
  raw?: [number, number][];
  tint?: string;
  mark?: boolean;
  /** An ornament set in a gap (not a vowel or a sign): it fills what space is left, and does not size the field. */
  orn?: boolean;
  /** Which letter drew each sample: its index in the word (-1 for a join, a kashida or a stacked join's descent), so
   *  checks and crossings can tell letters apart within one continuous stroke. Absent on marks. */
  own?: number[];
  /** The word the stroke belongs to (its index in the line). */
  wi?: number;
}
/** A polygon, as a flat list of points. */
export type Poly = [number, number][];
