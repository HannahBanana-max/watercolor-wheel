import { useState } from "react";
import { randomHex, readableTextColor } from "../lib/color";
import { nearestColorName } from "../lib/colorNames";

type Swatch = { hex: string; locked: boolean };

function makeInitialPalette(): Swatch[] {
  return Array.from({ length: 5 }, () => ({ hex: randomHex(), locked: false }));
}

function LockIcon({ locked }: { locked: boolean }) {
  return locked ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" opacity="0.35" />
      <path d="M8 11V7a4 4 0 0 1 7.46-2" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function PalettesScreen() {
  const [swatches, setSwatches] = useState<Swatch[]>(makeInitialPalette);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generate = () => {
    setSwatches((prev) => prev.map((s) => (s.locked ? s : { ...s, hex: randomHex() })));
  };

  const toggleLock = (index: number) => {
    setSwatches((prev) => prev.map((s, i) => (i === index ? { ...s, locked: !s.locked } : s)));
  };

  const copyName = async (index: number, name: string) => {
    try {
      await navigator.clipboard.writeText(name);
    } catch {
      // Clipboard API unavailable (e.g. insecure context); the name is still visible to copy by hand.
    }
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 1200);
  };

  return (
    <div className="screen">
      <header className="header">
        <h1>Palettes</h1>
        <p className="subtitle">Génère des palettes de couleurs, verrouille tes coups de cœur</p>
      </header>

      <button type="button" className="generate-button" onClick={generate}>
        Générer
      </button>

      <div className="palette-strip">
        {swatches.map((swatch, index) => {
          const textColor = readableTextColor(swatch.hex);
          const name = nearestColorName(swatch.hex);
          return (
            <div key={index} className="palette-column" style={{ background: swatch.hex }}>
              <button
                type="button"
                className="lock-button"
                style={{ color: textColor }}
                onClick={() => toggleLock(index)}
                aria-label={swatch.locked ? "Déverrouiller" : "Verrouiller"}
              >
                <LockIcon locked={swatch.locked} />
              </button>
              <button
                type="button"
                className="hex-button"
                style={{ color: textColor }}
                onClick={() => copyName(index, name)}
              >
                {copiedIndex === index ? "Copié !" : name}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
