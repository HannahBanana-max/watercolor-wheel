// A curated set of evocative, paint-friendly color names with reference hex
// values. Any color is matched to the closest one by RGB distance, so this
// never calls an external naming service.
const NAMED_COLORS: { name: string; hex: string }[] = [
  { name: "Blanc", hex: "#ffffff" },
  { name: "Ivoire", hex: "#f2ead8" },
  { name: "Nude", hex: "#e6c9a8" },
  { name: "Sable", hex: "#d9c398" },
  { name: "Beige", hex: "#d8c3a5" },
  { name: "Taupe", hex: "#8b7d6b" },
  { name: "Chair", hex: "#f0c8a0" },
  { name: "Blush", hex: "#f2b8c6" },
  { name: "Gris perle", hex: "#c7c9cc" },
  { name: "Gris souris", hex: "#9a9a9a" },
  { name: "Gris ardoise", hex: "#6e7681" },
  { name: "Anthracite", hex: "#36393f" },
  { name: "Noir", hex: "#1a1a1a" },

  { name: "Rouge coquelicot", hex: "#e8381a" },
  { name: "Rouge tomate", hex: "#d6372b" },
  { name: "Vermillon", hex: "#e34234" },
  { name: "Carmin", hex: "#960018" },
  { name: "Grenat", hex: "#7b1127" },
  { name: "Bordeaux", hex: "#5e1a26" },
  { name: "Cerise", hex: "#d1294e" },
  { name: "Framboise", hex: "#c72c5b" },
  { name: "Rose bonbon", hex: "#f06fa0" },
  { name: "Rose poudré", hex: "#e8b4c0" },
  { name: "Saumon", hex: "#f28f7d" },
  { name: "Corail", hex: "#ef6f5e" },
  { name: "Corail foncé", hex: "#cc5847" },
  { name: "Grenadine", hex: "#e8445f" },
  { name: "Fuchsia", hex: "#d6269a" },
  { name: "Magenta", hex: "#c81fa0" },

  { name: "Pêche", hex: "#f3b48c" },
  { name: "Abricot", hex: "#f2994a" },
  { name: "Orange brûlé", hex: "#c9631f" },
  { name: "Terracotta", hex: "#c0623a" },
  { name: "Brique", hex: "#9c4a30" },
  { name: "Cuivre", hex: "#b36a3c" },
  { name: "Bronze", hex: "#8a5a2e" },
  { name: "Caramel", hex: "#b07a3a" },
  { name: "Miel", hex: "#d79b3a" },
  { name: "Doré", hex: "#d4af37" },
  { name: "Moutarde", hex: "#c9a638" },
  { name: "Ocre", hex: "#c8902e" },
  { name: "Terre de sienne", hex: "#a0622d" },
  { name: "Sienne brûlée", hex: "#8a4a2a" },
  { name: "Chocolat", hex: "#5a3a24" },
  { name: "Marron", hex: "#6b3f2a" },
  { name: "Café", hex: "#4a3222" },
  { name: "Kaki", hex: "#8a8450" },

  { name: "Jaune citron", hex: "#f2e23c" },
  { name: "Jaune paille", hex: "#ecdf8a" },
  { name: "Jaune soleil", hex: "#f5c518" },

  { name: "Citron vert", hex: "#b7d343" },
  { name: "Vert anis", hex: "#9fc93c" },
  { name: "Vert pomme", hex: "#7cbd4c" },
  { name: "Vert menthe", hex: "#6fd3a1" },
  { name: "Menthe", hex: "#8de0bd" },
  { name: "Vert céladon", hex: "#8fbf9f" },
  { name: "Olive", hex: "#6f7a2c" },
  { name: "Vert sapin", hex: "#2f5d3a" },
  { name: "Vert forêt", hex: "#27452e" },
  { name: "Vert bouteille", hex: "#1f4a33" },
  { name: "Émeraude", hex: "#1d9a6c" },
  { name: "Vert émeraude foncé", hex: "#147a56" },
  { name: "Sarcelle", hex: "#1c8c7d" },
  { name: "Turquoise", hex: "#2cc4b8" },
  { name: "Turquoise foncé", hex: "#1a8f8a" },

  { name: "Cyan", hex: "#3bc6e0" },
  { name: "Ciel", hex: "#7ec8e3" },
  { name: "Bleu glacier", hex: "#bfe0ec" },
  { name: "Azur", hex: "#2f8fd6" },
  { name: "Bleu pétrole", hex: "#1f5c6e" },
  { name: "Bleu roi", hex: "#1a4fb0" },
  { name: "Bleu marine", hex: "#1b2e55" },
  { name: "Bleu nuit", hex: "#141b3a" },
  { name: "Indigo", hex: "#3b3a8c" },
  { name: "Pervenche", hex: "#8c93e8" },

  { name: "Violet", hex: "#6f3bb0" },
  { name: "Violet foncé", hex: "#4a2170" },
  { name: "Mauve", hex: "#a789c9" },
  { name: "Lavande", hex: "#b9a7e0" },
  { name: "Lilas", hex: "#c9a8d6" },
  { name: "Prune", hex: "#6e2d55" },
  { name: "Aubergine", hex: "#3d1f33" },
];

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function nearestColorName(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  let best = NAMED_COLORS[0];
  let bestDistance = Infinity;
  for (const candidate of NAMED_COLORS) {
    const [cr, cg, cb] = hexToRgb(candidate.hex);
    const distance = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best.name;
}
