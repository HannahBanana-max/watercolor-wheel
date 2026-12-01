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

export type WheelType = "ryb" | "rgb";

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

// Converts a hue on the selected wheel (RYB painter's wheel, or plain
// RGB/light wheel) to a displayable hex color.
export function wheelHueToHex(hue: number, s: number, l: number, wheelType: WheelType): string {
  const rgbHue = wheelType === "ryb" ? rybHueToRgbHue(hue) : normalizeHue(hue);
  return hslToHex({ h: rgbHue, s, l });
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

// Traditional (subtractive, artist's) primary/secondary wheel, used for
// watercolor pigment mixing suggestions rather than RGB/light mixing.
export const PIGMENT_WHEEL = [
  { hue: 0, name: "Rouge" },
  { hue: 30, name: "Rouge-Orangé" },
  { hue: 60, name: "Orange" },
  { hue: 90, name: "Jaune-Orangé" },
  { hue: 120, name: "Jaune" },
  { hue: 150, name: "Jaune-Vert" },
  { hue: 180, name: "Vert" },
  { hue: 210, name: "Bleu-Vert" },
  { hue: 240, name: "Bleu" },
  { hue: 270, name: "Bleu-Violet" },
  { hue: 300, name: "Violet" },
  { hue: 330, name: "Rouge-Violet" },
];

export type MixSuggestion = {
  from: { name: string; hue: number };
  to: { name: string; hue: number };
  ratio: number; // 0 = pure "from", 1 = pure "to"
};

export function getMixSuggestion(hue: number): MixSuggestion {
  const h = normalizeHue(hue);
  const step = 30;
  const lowerIndex = Math.floor(h / step) % PIGMENT_WHEEL.length;
  const upperIndex = (lowerIndex + 1) % PIGMENT_WHEEL.length;
  const from = PIGMENT_WHEEL[lowerIndex];
  const to = PIGMENT_WHEEL[upperIndex];
  const ratio = (h - lowerIndex * step) / step;
  return { from, to, ratio };
}

export function mixRatioLabel(ratio: number): string {
  const toPct = Math.round(ratio * 100);
  const fromPct = 100 - toPct;
  if (fromPct >= 95) return "quasiment pur";
  if (toPct >= 95) return "quasiment pur";
  return `${fromPct}% / ${toPct}%`;
}

// A fully random, independent color in a range that stays visually pleasant
// (avoids near-black/near-white and washed-out gray tones).
export function randomHex(): string {
  const h = Math.random() * 360;
  const s = 0.45 + Math.random() * 0.4;
  const l = 0.38 + Math.random() * 0.34;
  return hslToHex({ h, s, l });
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
