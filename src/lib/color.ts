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

export type Harmony = { label: string; hue: number };

export function getHarmonies(hue: number): Harmony[] {
  return [
    { label: "Complémentaire", hue: normalizeHue(hue + 180) },
    { label: "Analogue -30°", hue: normalizeHue(hue - 30) },
    { label: "Analogue +30°", hue: normalizeHue(hue + 30) },
    { label: "Triadique A", hue: normalizeHue(hue + 120) },
    { label: "Triadique B", hue: normalizeHue(hue + 240) },
    { label: "Split-comp. A", hue: normalizeHue(hue + 150) },
    { label: "Split-comp. B", hue: normalizeHue(hue + 210) },
  ];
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
