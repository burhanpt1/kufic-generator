// Letters drafted by a swarm of designers (20 December 2026), each from its own construction, judged beside the current
// letter at the roundel and line pens (tests/letter-candidate.test.ts) and kept only where it read better. Off unless
// a style names them (ThuluthStyle.alts.drafts), but for the final mim and the tah, which the owner made the default on
// 20 December (DEFAULT_DRAFTS); the rest are judged on LETTERS=drafts sheets.
//   mim-fin       final mim (the isolated one is left as it is): a closed round head (a circle about two dots across, its eye open in every word at the
//                 roundel pen) and a long straight tail leaving it on a tangent, tapering to a hairline. The current
//                 head is lumpy and its tail ends in a curled foot.
//   tah           initial and medial tah: a loop of tangent-continuous Bezier curves lying on the line, its eye open,
//                 the stem rising from the loop's left at the alif's height (the current stem stands a quarter taller
//                 than the alif, out of a small knotted loop).
//   ya-returning  final ya as the returning ya of thuluth: an S down from the join, a round turn, and a long flat return
//                 running back under the word, thinning to a hairline, the dots under it. A change of style, not a fix.
//   heh-med-eyes  medial heh with its two eyes, one above the line and one below (the classical form); held: it reads
//                 as a heavy ball in some words, but it is the only medial heh that moves away from mim (0.248 to
//                 0.272).
//   waw-fin-neck  final waw with one curvature-continuous neck from head to tail and an open eye; held: its tail is
//                 short, and it comes nearer final fa and ya (0.33, was 0.67).
//   The second wave (the same day), each edited from today's drawing, so that the loop heads that closed into dark knots
//   at the roundel pen show a white eye and the three medial letters part by where the loop sits: fa and qaf above
//   the line on a neck, mim below it, heh across it. Together they take the pairs under the confusion threshold from
//   nine (over the roundel, line and tile pens) to one, medial mim and heh at 0.283 (was 0.248).
//   fa-ini        initial fa and qaf: the head lifted on a short neck, its eye open.
//   heh-ini       initial heh: its two eyes parted by a thinner dividing stroke.
//   fa-med        medial fa and qaf: the head raised 0.3 on a visible neck, its walls lighter, the eye open.
//   mim-med       medial mim: the hanging loop larger, its lower walls lighter, the eye open below the line.
import { LETTERS } from './letters.data';
import type { Family, Form, LetterDraft, LetterForm } from './types';

type Forms = Partial<Record<Family, Partial<Record<Form, LetterForm>>>>;

/** The drafts, by name: the forms each lays over the table. */
export const DRAFTS: Record<LetterDraft, Forms> = {
  // the isolated mim has no drawing of its own (it is drawn as the final one): it keeps today's, since this head
  // on its own comes within 0.22 of the isolated heh at the line pen
  'mim-fin': { mim: { fin: { src: 'hand', exit: null, s: [{ pts: [[0.0, 0.0, 0.7], [-0.069, -0.493, 1.0], [-0.757, -1.181, 1.0], [-1.725, -1.096, 1.0], [-2.283, -0.3, 0.85], [-2.031, 0.639, 0.85], [-1.15, 1.05, 0.85], [-0.269, 0.639, 1.0], [0.0, -0.1, 1.0], [-0.269, -0.839, 1.0], [-1.15, -1.25, 1.0], [-2.031, -0.839, 0.8, 1], [-2.151, -2.489, 0.5], [-2.381, -4.139, 0.14]] }] }, iso: LETTERS.mim.fin! } }, // prettier-ignore
  tah: {
    ta: {
      ini: { src: 'hand', exit: -4.45, s: [{ pts: [[-0.25, 1.4, 0.6], [-0.465, 1.457], [-0.655, 1.531], [-0.828, 1.617], [-0.99, 1.707], [-1.15, 1.795], [-1.313, 1.875], [-1.488, 1.94], [-1.681, 1.984], [-1.9, 2.0], [-2.23, 1.998], [-2.567, 1.985], [-2.9, 1.956], [-3.215, 1.901], [-3.501, 1.815], [-3.744, 1.689], [-3.934, 1.516], [-4.056, 1.289], [-4.1, 1.0], [-4.1, 0.926], [-4.1, 0.85], [-4.096, 0.775], [-4.088, 0.703], [-4.072, 0.638], [-4.048, 0.582], [-4.012, 0.538], [-3.964, 0.51], [-3.9, 0.5], [-3.432, 0.469], [-2.958, 0.393], [-2.491, 0.3], [-2.041, 0.215], [-1.621, 0.165], [-1.24, 0.177], [-0.91, 0.278], [-0.643, 0.493], [-0.45, 0.85, 0.8]] }, { pts: [[-3.95, 0.45], [-4.05, 0.2], [-4.45, 0.0, 0.5]] }, { ang: 38, pts: [[-1.75, 6.6, 0.3], [-2.15, 6.4, 0.8], [-2.238, 4.0], [-2.7, 2.0], [-2.7, 1.2, 0.9]] }] }, // prettier-ignore
      med: { src: 'hand', exit: -4.65, s: [{ pts: [[0, 0, 0.25], [-0.052, 0.186], [-0.073, 0.379], [-0.074, 0.572], [-0.07, 0.76], [-0.072, 0.936], [-0.093, 1.094], [-0.147, 1.229], [-0.245, 1.333], [-0.4, 1.4], [-0.595, 1.462], [-0.768, 1.539], [-0.924, 1.625], [-1.071, 1.715], [-1.215, 1.801], [-1.363, 1.879], [-1.522, 1.942], [-1.699, 1.985], [-1.9, 2.0], [-2.23, 1.998], [-2.567, 1.985], [-2.9, 1.956], [-3.215, 1.901], [-3.501, 1.815], [-3.744, 1.689], [-3.934, 1.516], [-4.056, 1.289], [-4.1, 1.0], [-4.1, 0.926], [-4.1, 0.85], [-4.096, 0.775], [-4.088, 0.703], [-4.072, 0.638], [-4.048, 0.582], [-4.012, 0.538], [-3.964, 0.51], [-3.9, 0.5], [-3.432, 0.469], [-2.958, 0.393], [-2.491, 0.3], [-2.041, 0.215], [-1.621, 0.165], [-1.24, 0.177], [-0.91, 0.278], [-0.643, 0.493], [-0.45, 0.85, 0.8]] }, { pts: [[-3.95, 0.45], [-4.25, 0.2], [-4.65, 0.0, 0.5]] }, { ang: 38, pts: [[-1.75, 6.6, 0.3], [-2.15, 6.4, 0.8], [-2.238, 4.0], [-2.7, 2.0], [-2.7, 1.2, 0.9]] }] }, // prettier-ignore
    },
  },
  'ya-returning': { ya: { fin: { src: 'hand', exit: null, dotX: -0.6, s: [{ pts: [[0.0, 0.0, 0.55], [-0.188, -0.048, 1.0], [-0.338, -0.053, 1.0], [-0.458, -0.034, 1.0], [-0.561, -0.012, 1.0], [-0.656, -0.007, 1.0], [-0.754, -0.04, 1.0], [-0.865, -0.131, 1.0], [-1.0, -0.3, 1.0], [-1.153, -0.468, 1.0], [-1.308, -0.56, 1.0], [-1.463, -0.608, 1.0], [-1.613, -0.639, 1.0], [-1.756, -0.684, 1.0], [-1.886, -0.773, 1.0], [-2.002, -0.935, 1.0], [-2.1, -1.2, 1.0], [-2.186, -1.514, 0.988], [-2.257, -1.8, 0.975], [-2.296, -2.053, 0.963], [-2.286, -2.267, 0.95], [-2.209, -2.437, 0.938], [-2.047, -2.556, 0.925], [-1.783, -2.619, 0.912], [-1.4, -2.62, 0.9], [-0.972, -2.594, 0.863], [-0.581, -2.578, 0.825], [-0.217, -2.566, 0.787], [0.128, -2.556, 0.75], [0.463, -2.543, 0.713], [0.797, -2.523, 0.675], [1.14, -2.494, 0.637], [1.5, -2.45, 0.6], [1.847, -2.399, 0.569], [2.152, -2.349, 0.537], [2.429, -2.299, 0.506], [2.688, -2.251, 0.475], [2.943, -2.202, 0.444], [3.205, -2.152, 0.412], [3.487, -2.102, 0.381], [3.8, -2.05, 0.35], [4.065, -2.005, 0.331], [4.214, -1.975, 0.312], [4.28, -1.956, 0.294], [4.296, -1.947, 0.275], [4.293, -1.944, 0.256], [4.305, -1.946, 0.237], [4.363, -1.948, 0.219], [4.5, -1.95, 0.2]] }] } } }, // prettier-ignore
  'heh-med-eyes': { ha: { med: { src: 'hand', exit: -2.4, s: [{ pts: [[0, 0], [0.14, 0.198], [0.328, 0.731], [0.211, 1.285], [-0.175, 1.698], [-0.72, 1.85], [-1.265, 1.698], [-1.651, 1.285], [-1.768, 0.731], [-1.58, 0.198], [-1.805, -0.189], [-1.307, 0.337], [-0.584, 0.333], [-0.092, -0.198], [-0.143, -0.92], [-0.705, -1.376], [-1.422, -1.278], [-1.841, -0.687], [-1.695, 0.022], [-2.0, -0.05], [-2.4, 0]] }] } } }, // prettier-ignore
  'waw-fin-neck': { waw: { fin: { src: 'hand', exit: null, s: [{ pts: [[0.0, 0.0, 1.0], [-0.11, 0.0, 1.0], [-0.22, 0.001, 1.0], [-0.33, 0.004, 1.0], [-0.44, 0.012, 1.0], [-0.549, 0.028, 1.0], [-0.656, 0.053, 1.0], [-0.759, 0.09, 1.0], [-0.857, 0.141, 1.0], [-0.947, 0.204, 1.0], [-1.028, 0.279, 1.0], [-1.097, 0.365, 1.0], [-1.154, 0.459, 1.0], [-1.197, 0.56, 1.0], [-1.227, 0.666, 1.0], [-1.241, 0.775, 1.0], [-1.241, 0.885, 1.0], [-1.225, 0.994, 0.8], [-1.194, 1.099, 0.8], [-1.15, 1.2, 0.8], [-1.092, 1.293, 0.8], [-1.021, 1.378, 0.8], [-0.94, 1.452, 0.8], [-0.849, 1.514, 0.8], [-0.751, 1.563, 0.8], [-0.647, 1.599, 0.8], [-0.539, 1.619, 0.8], [-0.429, 1.625, 0.8], [-0.319, 1.616, 0.8], [-0.212, 1.591, 0.8], [-0.109, 1.552, 0.8], [-0.013, 1.5, 0.8], [0.076, 1.434, 0.8], [0.155, 1.357, 0.8], [0.222, 1.27, 0.8], [0.277, 1.175, 0.8], [0.318, 1.073, 0.8], [0.345, 0.966, 0.8], [0.357, 0.857, 1.0], [0.353, 0.747, 1.0], [0.336, 0.639, 1.0], [0.307, 0.532, 1.0], [0.271, 0.428, 1.0], [0.23, 0.326, 1.0], [0.184, 0.226, 1.0], [0.135, 0.128, 1.0], [0.08, 0.032, 1.0], [0.022, -0.061, 1.0], [-0.04, -0.152, 1.0], [-0.106, -0.24, 1.0], [-0.176, -0.325, 1.0], [-0.25, -0.407, 1.0], [-0.327, -0.485, 1.0], [-0.408, -0.56, 1.0], [-0.492, -0.631, 1.0], [-0.579, -0.699, 1.0], [-0.669, -0.762, 1.0], [-0.761, -0.822, 1.0], [-0.856, -0.878, 1.0], [-0.954, -0.929, 1.0], [-1.053, -0.976, 1.0], [-1.155, -1.018, 1.0], [-1.258, -1.056, 1.0], [-1.363, -1.09, 1.0], [-1.469, -1.118, 1.0], [-1.577, -1.142, 1.0], [-1.685, -1.162, 1.0], [-1.794, -1.176, 1.0], [-1.904, -1.186, 1.0], [-2.014, -1.191, 1.0], [-2.124, -1.191, 1.0], [-2.234, -1.186, 1.0], [-2.343, -1.176, 1.0], [-2.452, -1.162, 1.0], [-2.561, -1.143, 1.0], [-2.668, -1.119, 1.0], [-2.774, -1.09, 1.0], [-2.879, -1.056, 1.0], [-2.983, -1.018, 1.0], [-3.084, -0.976, 0.986], [-3.184, -0.929, 0.947], [-3.281, -0.878, 0.888], [-3.376, -0.822, 0.814], [-3.469, -0.763, 0.731], [-3.559, -0.699, 0.642], [-3.646, -0.632, 0.554], [-3.729, -0.56, 0.472], [-3.81, -0.485, 0.401], [-3.887, -0.407, 0.345], [-3.961, -0.325, 0.3]] }] } } }, // prettier-ignore
  // fa and qaf share one drawing (initial and medial), so each fa draft is laid over both
  'fa-ini': { fa: { ini: { src: 'hand', exit: -1.8, dotX: -0.55, s: [{ pts: [[0.27, 0.35, 0.7], [0.229, 1.936], [-0.96, 2.543, 0.7], [-1.851, 1.666], [-1.108, 0.856], [-0.143, 0.653, 0.8, 1], [-0.4, 0.22], [-0.66, 0.0], [-1.8, 0]] }] } }, qaf: { ini: { src: 'hand', exit: -1.8, dotX: -0.55, s: [{ pts: [[0.27, 0.35, 0.7], [0.229, 1.936], [-0.96, 2.543, 0.7], [-1.851, 1.666], [-1.108, 0.856], [-0.143, 0.653, 0.8, 1], [-0.4, 0.22], [-0.66, 0.0], [-1.8, 0]] }] } } }, // prettier-ignore
  'heh-ini': { ha: { ini: { src: 'hand', exit: -3.62, s: [{ ang: 40, pts: [[-1.94, 2.32, 0.46], [-2.09, 1.91, 0.59], [-2.33, 1.41, 0.6], [-2.41, 0.96, 0.6], [-2.33, 0.53, 0.6], [-1.89, 0.36, 0.6], [-1.83, 0.48, 0.59], [-1.53, 0.91, 0.53], [-1.52, 1.4, 0.53], [-1.76, 1.77, 0.53], [-1.57, 2.05, 0.46]] }, { ang: 40, pts: [[-1.96, 2.44, 0.33], [-1.18, 2.04, 0.4, 1], [-0.64, 1.73, 0.59], [-0.26, 1.29, 0.66], [-0.07, 0.73, 0.66], [-0.15, 0.22, 0.66], [-0.46, -0.02, 0.66], [-1.12, -0.01, 0.66], [-1.98, 0, 0.66], [-2.8, 0, 0.66], [-3.62, 0, 0.66]] }] } } }, // prettier-ignore
  'fa-med': { fa: { med: { src: 'hand', exit: -1.9, dotX: -0.8, s: [{ pts: [[0, 0, 1], [-0.099, 0.032, 1], [-0.166, 2.284, 0.55], [-1.179, 2.959, 0.55], [-1.989, 2.149, 0.55], [-1.314, 1.339, 0.55], [-0.504, 1.137, 0.65, 1], [-0.75, 0.08, 1], [-1.9, 0, 1]] }] } }, qaf: { med: { src: 'hand', exit: -1.9, dotX: -0.8, s: [{ pts: [[0, 0, 1], [-0.099, 0.032, 1], [-0.166, 2.284, 0.55], [-1.179, 2.959, 0.55], [-1.989, 2.149, 0.55], [-1.314, 1.339, 0.55], [-0.504, 1.137, 0.65, 1], [-0.75, 0.08, 1], [-1.9, 0, 1]] }] } } }, // prettier-ignore
  'mim-med': { mim: { med: { src: 'hand', exit: -3.03, s: [{ pts: [[0, 0, 1], [-0.71, 0.612, 1], [-1.5, 0.68, 1], [-2.456, -0.532, 1], [-1.835, -1.654, 0.8], [-0.927, -1.374, 0.8], [-0.86, -0.43, 1], [-2.18, -0.29, 1], [-3.03, 0, 1]] }] } } }, // prettier-ignore
};

/** The drafts drawn when a style names none (owner, 20 December 2026). */
export const DEFAULT_DRAFTS: readonly LetterDraft[] = ['mim-fin', 'tah'];

/** Drafts held for the owner's eye rather than proposed: the two-eyed medial heh also comes within 0.254 of the
 *  second wave's medial fa at the tile pen, so the two do not go together. */
export const HELD_DRAFTS: readonly LetterDraft[] = ['heh-med-eyes', 'waw-fin-neck'];

/** The names of the drafts, in the order above. */
export const LETTER_DRAFTS = Object.keys(DRAFTS) as LetterDraft[];

/** The forms of the named drafts, merged (a later name wins where two draw the same form). */
export function draftForms(names: readonly LetterDraft[]): Forms {
  const out: Forms = {};
  for (const n of names)
    for (const [fam, fs] of Object.entries(DRAFTS[n] ?? {}) as [Family, Partial<Record<Form, LetterForm>>][])
      out[fam] = { ...out[fam], ...fs };
  return out;
}
