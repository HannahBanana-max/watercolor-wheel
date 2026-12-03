import { nearestColorName } from "./colorNames";

export type HSL = { h: number; s: number; l: number };

export function hslToHex({ h, s, l }: HSL): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

// Approximate mapping from a traditional painter's RYB hue angle to the
// RGB/HSL hue that renders it, so primaries (red/yellow/blue) and
// secondaries (orange/green/violet) land at the positions artists expect
// on a traditional color wheel, while keeping fully saturated, vivid
// swatches (rather than the duller tones a literal RYB pigment model gives).
const RYB_TO_RGB_HUE_ANCHORS: [number, number][] = [
  [0, 0],
  [60, 30],
  [120, 60],
  [180, 120],
  [240, 240],
  [300, 280],
  [360, 360],
];

function rybHueToRgbHue(rybHue: number): number {
  const h = normalizeHue(rybHue);
  for (let i = 0; i < RYB_TO_RGB_HUE_ANCHORS.length - 1; i++) {
    const [a0, b0] = RYB_TO_RGB_HUE_ANCHORS[i];
    const [a1, b1] = RYB_TO_RGB_HUE_ANCHORS[i + 1];
    if (h >= a0 && h <= a1) {
      const t = (h - a0) / (a1 - a0);
      return b0 + t * (b1 - b0);
    }
  }
  return h;
}

// Converts a hue on the traditional painter's (RYB) wheel to a displayable hex color.
export function rybToHex(hue: number, s: number, l: number): string {
  return hslToHex({ h: rybHueToRgbHue(hue), s, l });
}

export type Harmony = { label: string; hue: number };
export type HarmonyType = "complementary" | "analogous" | "triadic";

export function getHarmonyColors(hue: number, type: HarmonyType): Harmony[] {
  switch (type) {
    case "complementary":
      return [
        { label: "Base", hue: normalizeHue(hue) },
        { label: "Complémentaire", hue: normalizeHue(hue + 180) },
      ];
    case "analogous":
      return [
        { label: "Analogue -30°", hue: normalizeHue(hue - 30) },
        { label: "Base", hue: normalizeHue(hue) },
        { label: "Analogue +30°", hue: normalizeHue(hue + 30) },
      ];
    case "triadic":
      return [
        { label: "Base", hue: normalizeHue(hue) },
        { label: "Triadique A", hue: normalizeHue(hue + 120) },
        { label: "Triadique B", hue: normalizeHue(hue + 240) },
      ];
  }
}

// A random color on the painter's (RYB) wheel, in a range that stays
// visually pleasant (avoids near-black/near-white and washed-out grays).
export function randomHex(): string {
  const h = Math.random() * 360;
  const s = 0.45 + Math.random() * 0.4;
  const l = 0.38 + Math.random() * 0.34;
  return rybToHex(h, s, l);
}

// A cohesive 5-color palette: a tonal ramp of one hue (dark to light),
// optionally finished with a contrasting accent swatch — the kind of
// "designed" combination used for the Palettes screen's suggestions.
export function randomRampPalette(): string[] {
  const baseHue = Math.random() * 360;
  const saturation = 0.28 + Math.random() * 0.3;
  const hasAccent = Math.random() < 0.55;
  const rampCount = hasAccent ? 4 : 5;

  const ramp = Array.from({ length: rampCount }, (_, i) => {
    const l = 0.24 + (i * 0.6) / (rampCount - 1);
    return rybToHex(baseHue, saturation, l);
  });

  if (hasAccent) {
    const accentHue = normalizeHue(baseHue + 165 + Math.random() * 30);
    ramp.push(rybToHex(accentHue, 0.45 + Math.random() * 0.25, 0.48 + Math.random() * 0.12));
  }

  return ramp;
}

export type MixEntry = { hue: number; sat: number; light: number };

// Mixes colors the way paint does: hues are averaged circularly in RYB
// space (red+yellow -> orange, not a blended RGB grey), and the length of
// that circular average naturally shrinks toward 0 when the mixed hues
// conflict (e.g. two near-complementary colors) — reused as a desaturation
// factor, since mixing near-opposite pigments is exactly what produces
// muddy, grey-brown paint.
export function mixRYB(entries: MixEntry[], weights: number[]): MixEntry {
  let sumX = 0;
  let sumY = 0;
  let sumS = 0;
  let sumL = 0;
  entries.forEach((e, i) => {
    const rad = (e.hue * Math.PI) / 180;
    sumX += weights[i] * Math.cos(rad);
    sumY += weights[i] * Math.sin(rad);
    sumS += weights[i] * e.sat;
    sumL += weights[i] * e.light;
  });
  // resultHue stays in RYB-hue space (same domain as the inputs), so it must
  // be run back through rybToHex, not hslToHex, to render it.
  const resultHue = normalizeHue((Math.atan2(sumY, sumX) * 180) / Math.PI);
  const resultantLength = Math.min(1, Math.sqrt(sumX * sumX + sumY * sumY));
  const muddiness = 1 - resultantLength;
  const finalSat = sumS * (0.25 + 0.75 * resultantLength);
  const finalLight = sumL * (1 - muddiness * 0.18);
  return { hue: resultHue, sat: finalSat, light: finalLight };
}

// ---- Reverse mixer: given a target color, find two "paint" hues + a
// proportion whose RYB mix comes closest to it. ----

const CANDIDATE_HUES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const MIN_HUE_GAP = 60; // degrees apart, so the two ingredients read as distinct colors
const MIN_GAP_FROM_TARGET = 35; // degrees — forbids picking the target color itself as an ingredient
// Ingredients always mix at a fixed vivid saturation, never a pre-greyed
// one — a muddy/grey/pastel target is reached through hue conflict
// (muddiness), not by naming two already-grey candidates the same thing.
const INGREDIENT_SAT = 0.78;

export type MixRecipe = { hueA: number; hueB: number; weight: number; mixedHex: string; distance: number };

function circularGap(a: number, b: number): number {
  const d = Math.abs(normalizeHue(a) - normalizeHue(b));
  return Math.min(d, 360 - d);
}

function rgbDistance(hexA: string, hexB: string): number {
  const a = [parseInt(hexA.slice(1, 3), 16), parseInt(hexA.slice(3, 5), 16), parseInt(hexA.slice(5, 7), 16)];
  const b = [parseInt(hexB.slice(1, 3), 16), parseInt(hexB.slice(3, 5), 16), parseInt(hexB.slice(5, 7), 16)];
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

function searchRecipe(
  targetHex: string,
  s: number,
  l: number,
  pairAllowed: (hueA: number, hueB: number) => boolean
): MixRecipe | null {
  let best: MixRecipe | null = null;
  for (let i = 0; i < CANDIDATE_HUES.length; i++) {
    for (let j = i + 1; j < CANDIDATE_HUES.length; j++) {
      const hueA = CANDIDATE_HUES[i];
      const hueB = CANDIDATE_HUES[j];
      if (!pairAllowed(hueA, hueB)) continue;
      for (let w = 0.1; w <= 0.9; w += 0.05) {
        const mixed = mixRYB(
          [
            { hue: hueA, sat: s, light: l },
            { hue: hueB, sat: s, light: l },
          ],
          [w, 1 - w]
        );
        const mixedHex = rybToHex(mixed.hue, mixed.sat, mixed.light);
        const distance = rgbDistance(mixedHex, targetHex);
        if (!best || distance < best.distance) {
          best = { hueA, hueB, weight: w, mixedHex, distance };
        }
      }
    }
  }
  return best;
}

// Finds the pair of "paint" hues (from a fixed wheel of 12 candidates) and
// the proportion whose RYB mix comes closest to a target color. Retries
// with progressively looser rules so it never returns two ingredients
// that read as the same color as each other or as the target itself.
export function findMixRecipe(targetHue: number, targetSat: number, targetLight: number): MixRecipe {
  const targetHex = rybToHex(targetHue, targetSat, targetLight);
  const targetName = nearestColorName(targetHex);
  const s = INGREDIENT_SAT;
  const l = targetLight;
  const nameOf = (h: number) => nearestColorName(rybToHex(h, s, l));

  // Tier 1 (strict): far enough from each other, far enough from the
  // target, and distinctly named from the target AND from each other.
  let best = searchRecipe(targetHex, s, l, (hueA, hueB) => {
    if (circularGap(hueA, hueB) < MIN_HUE_GAP) return false;
    if (circularGap(hueA, targetHue) < MIN_GAP_FROM_TARGET) return false;
    if (circularGap(hueB, targetHue) < MIN_GAP_FROM_TARGET) return false;
    const nameA = nameOf(hueA);
    const nameB = nameOf(hueB);
    return nameA !== targetName && nameB !== targetName && nameA !== nameB;
  });

  // Tier 2: drop the "far enough from target" rule.
  if (!best) {
    best = searchRecipe(targetHex, s, l, (hueA, hueB) => {
      if (circularGap(hueA, hueB) < MIN_HUE_GAP) return false;
      const nameA = nameOf(hueA);
      const nameB = nameOf(hueB);
      return nameA !== targetName && nameB !== targetName && nameA !== nameB;
    });
  }

  // Tier 3 (last resort): only require the two ingredients aren't the same hue.
  if (!best) {
    best = searchRecipe(targetHex, s, l, (hueA, hueB) => circularGap(hueA, hueB) > 0);
  }

  // Unreachable with 12 evenly-spaced candidates and MIN_HUE_GAP <= 180,
  // but keeps the return type non-nullable for callers.
  return best as MixRecipe;
}

// Picks black or white text for readable contrast against a given hex
// background, using the standard relative-luminance threshold.
export function readableTextColor(hex: string): "#000000" | "#ffffff" {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 0.6 ? "#000000" : "#ffffff";
}
